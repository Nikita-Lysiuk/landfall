import { HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RGFormat, RepeatWrapping } from 'three'
import { Fn, If, Loop, float, hash, int, texture, uniform, uv, vec2, vec4 } from 'three/tsl'
import { MeshBasicNodeMaterial, type Node, QuadMesh, RenderTarget, type WebGPURenderer } from 'three/webgpu'

const CELL_SIZE = 5.5
const BEND = 0.09
const LINE_WIDTH = 0.02
/** How much the line swells in places. */
const BLOBS = 0.05
/** Low on purpose: stepped motion looks hand-drawn, and the tile is redrawn less often. */
const FRAMES_PER_SECOND = 12
const SPEED = 0.7

const CELLS = 12
const PIXELS = 1024
const TILE_SIZE = CELLS * CELL_SIZE

/** Whole waves per tile (x, y) and phase; whole numbers keep the tile seamless. */
const BEND_WAVES = [
  [11, 7, 0.3],
  [-8, 13, 2.1],
  [17, -10, 4.4],
  [5, 21, 5.2],
]

const time = uniform(0)
const target = createTarget()
const quad = new QuadMesh(createTileMaterial())
let drawnStep = -1

/** Redraws the tile when the next cartoon frame is due. */
export function updateFoamTile(renderer: WebGPURenderer, seconds: number) {
  const step = Math.floor(seconds * FRAMES_PER_SECOND)
  if (step === drawnStep) return
  drawnStep = step
  time.value = (step / FRAMES_PER_SECOND) * SPEED
  renderer.setRenderTarget(target)
  quad.render(renderer)
  renderer.setRenderTarget(null)
}

/** White lines on the surface. Takes metres, returns 0..1; softness blurs the edge. */
export const foamLines = (position: Node<'vec2'>, softness: number) =>
  hardEdge(texture(target.texture, position.div(TILE_SIZE)).r, softness)

/** A second, different web for the dark lines on the seabed. */
export const shadowLines = (position: Node<'vec2'>, softness: number) =>
  hardEdge(texture(target.texture, position.div(TILE_SIZE)).g, softness)

function hardEdge(distance: Node<'float'>, softness: number) {
  const edge = distance.fwidth().max(softness)
  return distance.smoothstep(edge.negate(), edge).oneMinus()
}

function createTarget() {
  const target = new RenderTarget(PIXELS, PIXELS, {
    type: HalfFloatType,
    format: RGFormat,
    wrapS: RepeatWrapping,
    wrapT: RepeatWrapping,
    magFilter: LinearFilter,
    minFilter: LinearMipmapLinearFilter,
    generateMipmaps: true,
    anisotropy: 8,
    depthBuffer: false,
  })
  return target
}

function createTileMaterial() {
  const material = new MeshBasicNodeMaterial()
  material.outputNode = Fn(() => vec4(lineDistance(0), lineDistance(500), 0, 1))()
  return material
}

/** Distance to the nearest line in cells; negative inside the line. */
function lineDistance(seed: number) {
  const wave = (offset: number) =>
    BEND_WAVES.reduce<Node<'float'>>((sum, [x, y, phase]) => {
      const angle = uv().dot(vec2(x, y)).mul(Math.PI * 2)
      return sum.add(angle.add(time).add(phase * (offset + 1) + seed).sin())
    }, float(0))
  const position = uv().mul(CELLS).add(vec2(wave(0), wave(1)).mul(BEND / 2))
  const swelling = wave(2).smoothstep(1.2, 3.2).mul(BLOBS)
  return borderDistance(position, float(seed)).sub(swelling).sub(LINE_WIDTH)
}

/** Voronoi "distance to edge" over points that circle inside their cells. */
const borderDistance = Fn(([position, seed]: [Node<'vec2'>, Node<'float'>]) => {
  const cell = position.floor().toVar()
  const inside = position.fract().toVar()
  const toPoint = (offset: Node<'vec2'>) => offset.add(cellPoint(cell.add(offset), seed)).sub(inside)

  const nearestCell = vec2(0).toVar()
  const nearest = vec2(9).toVar()
  Loop({ start: int(-1), end: int(1), condition: '<=' }, { start: int(-1), end: int(1), condition: '<=' }, ({ i, j }) => {
    const offset = vec2(float(i), float(j)).toVar()
    const candidate = toPoint(offset).toVar()
    If(candidate.dot(candidate).lessThan(nearest.dot(nearest)), () => {
      nearest.assign(candidate)
      nearestCell.assign(offset)
    })
  })

  const distance = float(9).toVar()
  Loop({ start: int(-2), end: int(2), condition: '<=' }, { start: int(-2), end: int(2), condition: '<=' }, ({ i, j }) => {
    const candidate = toPoint(nearestCell.add(vec2(float(i), float(j)))).toVar()
    const between = candidate.sub(nearest).toVar()
    If(between.dot(between).greaterThan(0.00001), () => {
      distance.assign(distance.min(nearest.add(candidate).mul(0.5).dot(between.normalize())))
    })
  })
  return distance
})

const cellPoint = Fn(([cell, seed]: [Node<'vec2'>, Node<'float'>]) => {
  const wrapped = cell.mod(CELLS)
  const index = wrapped.x.add(wrapped.y.mul(CELLS)).add(seed).toVar()
  const phase = vec2(hash(index), hash(index.add(7919))).mul(Math.PI * 2)
  return phase.add(time).sin().mul(0.42).add(0.5)
})
