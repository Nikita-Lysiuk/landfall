import { useFrame } from '@react-three/fiber'
import type { RefObject } from 'react'
import { abs, max, modelWorldMatrixInverse, mx_noise_float, positionWorld, uniform, vec2, vec3, vec4 } from 'three/tsl'
import type { Node } from 'three/webgpu'
import { cartoonTime } from '../shared/cartoonTime'
import { createFoamMaterial } from './foamMaterial'
import { type BoatState, MAX_SPEED } from './stepBoat'

/** Radius and thickness, in hull-shaped units; see hullEllipse. */
const RINGS = [
  [1.72, 0.17],
  [2.35, 0.1],
]
const RING_SWAY = 0.07

/** 0 at rest, 1 at full speed. */
const pace = uniform(0)
const material = createFoamMaterial(hullFoam)

/** Two broken rings that sway around the hull at rest, and a bow wave at speed. */
export function BoatFoam({ state }: { state: RefObject<BoatState> }) {
  useFrame(() => {
    pace.value = Math.abs(state.current.speed) / MAX_SPEED
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.04} renderOrder={3} material={material}>
      <planeGeometry args={[6, 8.5]} />
    </mesh>
  )
}

function hullFoam(offset: Node<'vec2'>) {
  const world = positionWorld.xz.add(offset)
  const inverse = modelWorldMatrixInverse.mul(vec4(vec3(world.x, 0, world.y), 1))
  const local = vec2(inverse.x, inverse.y.negate())
  const drift = cartoonTime.mul(0.35)
  const wobble = mx_noise_float(vec3(world.mul(1.1), drift))
  const breaks = mx_noise_float(vec3(world.mul(1.5).add(17), drift)).add(0.28)

  const bow = local.y.smoothstep(-1.5, 1.8)
  let foam: Node<'float'> = pace.mul(bow).mul(0.3).add(wobble.mul(0.08)).sub(0.03).sub(hullDistance(local))
  RINGS.forEach(([radius, thickness], index) => {
    const sway = cartoonTime.mul(1.1).add(index * 1.7).sin().mul(RING_SWAY)
    const distance = hullEllipse(local).add(wobble.mul(0.16)).sub(radius).sub(sway)
    foam = max(foam, breaks.mul(thickness).sub(pace.mul(0.15)).sub(abs(distance)))
  })
  return foam
}

/** Distance from the centre, squeezed so that a circle becomes a ring around the hull. */
function hullEllipse(point: Node<'vec2'>) {
  return point.mul(vec2(1.4, 0.76)).length()
}

/** Rough metres from the waterline; x across, y towards the bow. */
function hullDistance(point: Node<'vec2'>) {
  const taper = point.y.add(0.2).div(2.1).clamp(0, 1).pow(2).oneMinus()
  const across = abs(point.x).sub(taper.mul(0.85))
  const along = abs(point.y.add(0.1)).sub(1.9)
  return max(vec2(across, along), vec2(0)).length()
}
