import { mx_noise_float, vec3 } from 'three/tsl'
import type { Node } from 'three/webgpu'
import { cartoonTime } from './cartoonTime'

/** Metres from the object where the last ripple fades out. */
const REACH = 2
/** Ripples per metre, roughly. */
const DENSITY = 4
/** How often ripples break along the shore; 0 gives perfect closed rings. */
const BREAKS = 0.4
const SPEED = 0.8
/** Noise level where foam starts; higher gives thinner lines. */
const THINNESS = 0.4
const SOFTNESS = 0.1

/** Broken rings that travel away from an object. Takes metres to it and a world XZ position, returns 0..1. */
export function rippleFoam(distance: Node<'float'>, position: Node<'vec2'>) {
  const near = distance.div(REACH).oneMinus().clamp(0, 1)
  const travel = distance.mul(DENSITY).sub(cartoonTime.mul(SPEED))
  const rings = mx_noise_float(vec3(position.mul(BREAKS), travel)).mul(0.5).add(0.5)
  return rings.mul(near.sqrt()).smoothstep(THINNESS, THINNESS + SOFTNESS)
}
