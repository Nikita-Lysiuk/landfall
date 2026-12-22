import { useFrame } from '@react-three/fiber'
import type { RefObject } from 'react'
import { abs, color, float, max, mix, mx_noise_float, positionLocal, positionWorld, uniform, vec2, vec3 } from 'three/tsl'
import { MeshBasicNodeMaterial, type Node } from 'three/webgpu'
import { cartoonTime } from '../shared/cartoonTime'
import { rippleFoam } from '../shared/rippleFoam'
import { type BoatState, MAX_SPEED } from './stepBoat'

const FOAM = color('#f7fffc')
const OPACITY = 0.85
/** Metres the bow wave reaches at full speed. */
const BOW_WAVE = 0.3
/** Share of the ripples lost at full speed, where the bow wave and the wake take over. */
const RIPPLE_LOSS = 0.7
/** Corner radius in metres. */
const STERN_ROUNDNESS = 0.5
const BOW_ROUNDNESS = 0.1

/** Waterline of boat.glb in metres: widest point and both ends along the keel. */
const HALF_WIDTH = 0.89
const WIDEST_AT = -0.6
const BOW_AT = 1.7
const STERN_AT = -2
/** Metres from the widest point over which the sides would meet. */
const TAPER_LENGTH = 2.3

/** 0 at rest, 1 at full speed. */
const pace = uniform(0)
const material = createBoatFoamMaterial()

/** Ripples that spread from the hull at rest, and a bow wave at speed. */
export function BoatFoam({ state }: { state: RefObject<BoatState> }) {
  useFrame(() => {
    pace.value = Math.abs(state.current.speed) / MAX_SPEED
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.04} renderOrder={3} material={material}>
      <planeGeometry args={[10, 12.5]} />
    </mesh>
  )
}

function createBoatFoamMaterial() {
  const hull = hullDistance(vec2(positionLocal.x, positionLocal.y.negate())).toVar()
  const ripples = rippleFoam(hull, positionWorld.xz).mul(pace.mul(RIPPLE_LOSS).oneMinus())

  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false })
  material.colorNode = FOAM
  material.opacityNode = max(ripples, bowWave(hull)).mul(OPACITY)
  return material
}

function bowWave(hull: Node<'float'>) {
  const bow = positionLocal.y.negate().smoothstep(-1.5, 1.8)
  const wobble = mx_noise_float(vec3(positionWorld.xz.mul(1.1), cartoonTime.mul(0.35)))
  const inside = pace.mul(bow).mul(BOW_WAVE).add(wobble.mul(0.08)).sub(0.03).sub(hull)
  const edge = inside.fwidth().max(0.001)
  return inside.smoothstep(edge.negate(), edge)
}

/** Rough metres from the waterline; x across, y towards the bow. */
function hullDistance(point: Node<'vec2'>) {
  const taper = point.y.clamp(STERN_AT, BOW_AT).sub(WIDEST_AT).div(TAPER_LENGTH).pow2().oneMinus()
  const radius = mix(STERN_ROUNDNESS, BOW_ROUNDNESS, point.y.smoothstep(-1, 0.5))
  const across = abs(point.x).sub(taper.mul(HALF_WIDTH).sub(radius).max(0))
  const along = max(point.y.sub(BOW_AT), float(STERN_AT).sub(point.y)).add(radius)
  return max(vec2(across, along), vec2(0)).length().sub(radius).max(0)
}
