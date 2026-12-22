import { time } from 'three/tsl'

/** Low on purpose: stepped motion looks hand-drawn. */
export const CARTOON_FPS = 12

/** Shader time in seconds that jumps from one cartoon frame to the next. */
export const cartoonTime = time.mul(CARTOON_FPS).floor().div(CARTOON_FPS)
