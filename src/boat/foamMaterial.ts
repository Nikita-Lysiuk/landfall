import { color, max, mix, vec2 } from 'three/tsl'
import { DoubleSide, MeshBasicNodeMaterial, type Node } from 'three/webgpu'
import { SUN_DIRECTION } from '../shared/sun'

const LIT = color('#f7fffc')
const SHADED = color('#b4e3ea')
const SHADOW = color('#0f7f9c')
const SHADOW_OPACITY = 0.3
/** Metres; small, so the shadow never leaves the foam. */
const SHADOW_LENGTH = 0.07
/** Metres from the edge over which the foam looks rounded. */
const ROUNDING = 0.12

/** Foam shape: distance in metres, positive inside, at a world-space offset from this pixel. */
export type FoamShape = (offset: Node<'vec2'>) => Node<'float'>

/** One foam shape with a soft shaded edge away from the sun, so it looks slightly puffy. */
export function createFoamMaterial(shape: FoamShape) {
  const offset = vec2(SUN_DIRECTION.x, SUN_DIRECTION.z).normalize().mul(SHADOW_LENGTH)

  const inside = shape(vec2(0)).toVar()
  const sunward = shape(offset).toVar()
  const foam = hardEdge(inside)
  const facingAway = sunward.sub(inside).div(SHADOW_LENGTH).smoothstep(-0.1, 0.9)
  const nearEdge = inside.smoothstep(0, ROUNDING).oneMinus()
  const shadow = sunward.smoothstep(-0.03, 0.03).mul(SHADOW_OPACITY)

  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: DoubleSide })
  material.colorNode = mix(SHADOW, mix(LIT, SHADED, facingAway.mul(nearEdge)), foam)
  material.opacityNode = max(foam.mul(0.95), shadow)
  return material
}

function hardEdge(distance: Node<'float'>) {
  const edge = distance.fwidth().max(0.001)
  return distance.smoothstep(edge.negate(), edge)
}
