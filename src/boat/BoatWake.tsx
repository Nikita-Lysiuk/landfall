import { useFrame } from '@react-three/fiber'
import { type RefObject, useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, type Mesh } from 'three'
import { abs, attribute, max, mx_noise_float, positionWorld, vec3 } from 'three/tsl'
import type { Node } from 'three/webgpu'
import { cartoonTime } from '../shared/cartoonTime'
import { createFoamMaterial } from './foamMaterial'
import type { BoatState } from './stepBoat'
import { MAX_WAKE_POINTS, WAKE_LIFETIME, type WakePoint, stepWakeTrail } from './wakeTrail'

const START_WIDTH = 0.75
const SPREAD_PER_SECOND = 0.55
/** Room at the sides for wobbly edges. */
const MARGIN = 0.8

const material = createFoamMaterial(wakeFoam)

/** A ribbon along the boat's path; the foam shape is drawn in the shader. */
export function BoatWake({ state }: { state: RefObject<BoatState> }) {
  const geometry = useMemo(createRibbon, [])
  const mesh = useRef<Mesh>(null)
  const trail = useRef<WakePoint[]>([])

  useFrame((_, delta) => {
    stepWakeTrail(trail.current, state.current, Math.min(delta, 0.1))
    writeRibbon(geometry, trail.current)
    if (mesh.current) mesh.current.visible = trail.current.length > 1
  })

  return <mesh ref={mesh} visible={false} geometry={geometry} material={material} position-y={0.03} renderOrder={2} frustumCulled={false} />
}

/** Two foam arms that drift apart, with churned patches between them. Everything thins out with age. */
function wakeFoam(offset: Node<'vec2'>) {
  const wake = attribute<'vec4'>('wake', 'vec4')
  const side = attribute<'vec2'>('side', 'vec2')
  const world = positionWorld.xz.add(offset)
  const across = abs(wake.x.add(offset.dot(side)))
  const width = wake.y
  const life = wake.z.oneMinus().mul(wake.w)
  const drift = cartoonTime.mul(0.4)
  const wobble = mx_noise_float(vec3(world.mul(0.9), drift))
  const breaks = mx_noise_float(vec3(world.mul(1.6).add(17), drift))

  const arms = life.mul(0.22).add(breaks.mul(0.2)).sub(0.05).sub(abs(across.sub(width).add(wobble.mul(0.25))))
  const churn = life.pow(2).mul(0.8).add(breaks.mul(0.8)).sub(0.6).sub(across.div(width).mul(0.4)).mul(0.5)
  return max(arms, churn)
}

function createRibbon() {
  const geometry = new BufferGeometry()
  const vertices = MAX_WAKE_POINTS * 2
  for (const [name, size] of [['position', 3], ['wake', 4], ['side', 2]] as const) {
    geometry.setAttribute(name, new BufferAttribute(new Float32Array(vertices * size), size).setUsage(DynamicDrawUsage))
  }
  const index: number[] = []
  for (let i = 0; i < MAX_WAKE_POINTS - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  geometry.setIndex(index)
  geometry.setDrawRange(0, 0)
  return geometry
}

function writeRibbon(geometry: BufferGeometry, trail: WakePoint[]) {
  const { position, wake, side } = geometry.attributes
  trail.forEach((point, i) => {
    const sideX = Math.cos(point.heading)
    const sideZ = -Math.sin(point.heading)
    const width = START_WIDTH + point.age * SPREAD_PER_SECOND
    for (const sign of [-1, 1]) {
      const vertex = i * 2 + (sign + 1) / 2
      const across = sign * (width + MARGIN)
      position.setXYZ(vertex, point.x + sideX * across, 0, point.z + sideZ * across)
      wake.setXYZW(vertex, across, width, point.age / WAKE_LIFETIME, point.strength)
      side.setXY(vertex, sideX, sideZ)
    }
  })
  for (const attribute of [position, wake, side]) attribute.needsUpdate = true
  geometry.setDrawRange(0, Math.max(0, trail.length - 1) * 6)
}
