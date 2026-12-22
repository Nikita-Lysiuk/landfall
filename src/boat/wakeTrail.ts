import { type BoatState, MAX_SPEED } from './stepBoat'

/** One cross-section of the wake, left behind by the stern. */
export type WakePoint = {
  x: number
  z: number
  heading: number
  /** Seconds since the boat was here. */
  age: number
  /** Boat speed at that moment, 0..1. */
  strength: number
}

export const WAKE_LIFETIME = 3.4
export const MAX_WAKE_POINTS = 80
const POINT_SPACING = 0.45
const STERN_OFFSET = 1.3

/** Updates the trail in place; the first point always sits at the stern. */
export function stepWakeTrail(trail: WakePoint[], state: BoatState, dt: number) {
  for (const point of trail) point.age += dt
  while (trail.length && trail[trail.length - 1].age > WAKE_LIFETIME) trail.pop()

  const stern = {
    x: state.x - Math.sin(state.heading) * STERN_OFFSET,
    z: state.z - Math.cos(state.heading) * STERN_OFFSET,
    heading: state.heading,
    age: 0,
    strength: Math.max(0, state.speed) / MAX_SPEED,
  }
  const previous = trail[1]
  const isFarEnough = !previous || Math.hypot(stern.x - previous.x, stern.z - previous.z) > POINT_SPACING
  if (isFarEnough) {
    trail.unshift(stern)
    if (trail.length > MAX_WAKE_POINTS) trail.pop()
  } else trail[0] = stern
}
