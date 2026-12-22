import { Fn, color, mix, modelWorldMatrix, mx_noise_float, positionLocal, positionWorld, vec2, vec3, vec4 } from 'three/tsl'
import type { Node } from 'three/webgpu'
import { createToonMaterial } from '../shared/toonMaterial'
import { SUN_DIRECTION } from '../shared/sun'
import { shadowLines } from './foamTile'

const SHALLOWEST = 1.3
const DEEPEST = 11
const WEB_SHADOW = color('#5f9fd0')
const SUN_SLANT = vec2(SUN_DIRECTION.x, SUN_DIRECTION.z).div(SUN_DIRECTION.y)

/** Water depth in metres at a world XZ position. */
const depthAt = Fn(([position]: [Node<'vec2'>]) => {
  const hills = mx_noise_float(position.mul(0.022).add(3.7))
  const dunes = mx_noise_float(position.mul(0.11)).mul(0.35)
  return mix(SHALLOWEST, DEEPEST, hills.smoothstep(-0.15, 0.6)).add(dunes)
})

export function createSeabedMaterial() {
  const ground = positionWorld.xz
  const depth = positionWorld.y.negate()
  const patches = mx_noise_float(ground.mul(0.01)).smoothstep(-0.5, 0.6)
  const sand = mix(color('#f0dcb4'), color('#fff6e2'), patches)
  const shadow = shadowLines(ground.add(SUN_SLANT.mul(depth)), 0.015).mul(depth.smoothstep(3, 9).oneMinus())

  const material = createToonMaterial({
    color: mix(sand, sand.mul(WEB_SHADOW), shadow),
    shadowTint: [0.32, 0.4, 0.62],
    shadeByNormal: false,
  })
  const world = modelWorldMatrix.mul(vec4(positionLocal, 1)).xz
  material.positionNode = vec3(positionLocal.x, depthAt(world).negate(), positionLocal.z)
  return material
}
