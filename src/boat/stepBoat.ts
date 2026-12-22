import type { SteeringInput } from '../input/useKeyboardInput'

export type BoatState = {
  x: number
  z: number
  /** Radians around Y; 0 looks along +Z. */
  heading: number
  /** Metres per second along the heading. */
  speed: number
  /** Radians per second. */
  turnRate: number
}

export const MAX_SPEED = 7
const MAX_REVERSE_SPEED = 2
const SPEED_RESPONSE = 0.9
const MAX_TURN_RATE = 1.1
const TURN_RESPONSE = 2.5

export function createBoatState(): BoatState {
  return { x: 0, z: 0, heading: 2.4, speed: 0, turnRate: 0 }
}

/** Moves the boat by dt seconds. No Three.js here, so physics can replace it later. */
export function stepBoat(state: BoatState, input: SteeringInput, dt: number) {
  const targetSpeed = input.throttle * (input.throttle < 0 ? MAX_REVERSE_SPEED : MAX_SPEED)
  const grip = Math.min(1, 0.25 + Math.abs(state.speed) / 3)

  state.speed += (targetSpeed - state.speed) * approach(SPEED_RESPONSE, dt)
  state.turnRate += (input.steer * MAX_TURN_RATE * grip - state.turnRate) * approach(TURN_RESPONSE, dt)
  state.heading += state.turnRate * dt
  state.x += Math.sin(state.heading) * state.speed * dt
  state.z += Math.cos(state.heading) * state.speed * dt
}

function approach(rate: number, dt: number) {
  return 1 - Math.exp(-rate * dt)
}
