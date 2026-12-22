import {
  Fn,
  cameraFar,
  cameraNear,
  cameraPosition,
  color,
  mix,
  normalize,
  perspectiveDepthToViewZ,
  positionView,
  positionWorld,
  screenUV,
  uniform,
  vec2,
  vec3,
  viewportDepthTexture,
  viewportSharedTexture,
} from 'three/tsl'
import { MeshBasicNodeMaterial, type Node } from 'three/webgpu'
import { SUN_DIRECTION } from '../shared/sun'
import { foamLines } from './foamTile'

const SHALLOW = color('#16d3d6')
const DEEP = color('#0b55b0')
const SKY = color('#c4f4ff')
const FOAM = color('#effffb')
const FOAM_OPACITY = 0.7

/** Direction in radians, waves per metre, slope. */
const RIPPLES = [
  [0.4, 0.9, 0.05],
  [1.9, 1.3, 0.05],
  [2.9, 2.1, 0.04],
  [0.9, 3.1, 0.035],
  [4.4, 4.3, 0.03],
  [5.5, 6.1, 0.02],
]

const surfaceNormal = Fn(([position]: [Node<'vec2'>]) => {
  const bend = vec2(position.y.mul(0.37).sin(), position.x.mul(0.31).sin()).mul(1.4)
  const warped = position.add(bend)
  const slope = vec2(0).toVar()
  for (const [angle, frequency, steepness] of RIPPLES) {
    const direction = vec2(Math.cos(angle), Math.sin(angle))
    slope.addAssign(direction.mul(warped.dot(direction).mul(frequency).cos()).mul(steepness))
  }
  return normalize(vec3(slope.x.negate(), 1, slope.y.negate()))
})

/** Metres of water behind this pixel, measured along the view axis. */
const waterBehind = (uv: Node<'vec2'>) =>
  positionView.z.sub(perspectiveDepthToViewZ(viewportDepthTexture(uv).r, cameraNear, cameraFar))

export function createWaterMaterial() {
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false })
  const sun = uniform(SUN_DIRECTION)

  material.colorNode = Fn(() => {
    const normal = surfaceNormal(positionWorld.xz).toVar()
    const toCamera = normalize(cameraPosition.sub(positionWorld)).toVar()

    const bentUV = screenUV.add(normal.xz.mul(0.09))
    const bentIsUnderwater = waterBehind(bentUV).greaterThan(0)
    const uv = bentIsUnderwater.select(bentUV, screenUV).toVar()
    const depth = waterBehind(uv).max(0).div(positionView.z.negate()).mul(cameraPosition.y).toVar()

    const seen = viewportSharedTexture(uv).rgb
    const tinted = mix(seen.mul(vec3(0.5, 0.98, 1)), SHALLOW, depth.mul(-0.36).exp().oneMinus())
    const body = mix(tinted, DEEP, depth.smoothstep(2.2, 9.5))

    const fresnel = normal.dot(toCamera).clamp(0, 1).oneMinus().pow(3)
    const glint = normal.dot(normalize(toCamera.add(sun))).smoothstep(0.995, 0.9985)
    const surface = mix(body, SKY, fresnel.mul(0.55)).add(glint.mul(0.45))
    return mix(surface, FOAM, foamLines(positionWorld.xz, 0).mul(FOAM_OPACITY))
  })()

  return material
}
