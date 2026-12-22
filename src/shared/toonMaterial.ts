import { FrontSide, type Side } from 'three'
import { float, mix, normalView, vec3 } from 'three/tsl'
import { LightingModel, type LightingModelDirectInput, MeshLambertNodeMaterial, type Node } from 'three/webgpu'

type ToonOptions = {
  color: Node<'vec3'>
  /** Multiplied with the colour in shade; violet by default. */
  shadowTint?: [number, number, number]
  /** Shade faces that look away from the sun, not only cast shadows. */
  shadeByNormal?: boolean
  side?: Side
}

/** Two-tone shading: lit colour or tinted shadow, no grey in between. */
export function createToonMaterial({
  color,
  shadowTint = [0.3, 0.16, 0.62],
  shadeByNormal = true,
  side = FrontSide,
}: ToonOptions) {
  const material = new MeshLambertNodeMaterial({ side })
  const shaded = color.mul(vec3(...shadowTint))
  material.setupLightingModel = () => new ToonLighting(color, shaded, shadeByNormal) as never
  return material
}

/** Expects one white light of intensity 1, so its colour is the received shadow. */
class ToonLighting extends LightingModel {
  constructor(
    private lit: Node<'vec3'>,
    private shaded: Node<'vec3'>,
    private shadeByNormal: boolean,
  ) {
    super()
  }

  direct({ lightDirection, lightColor, reflectedLight }: LightingModelDirectInput) {
    const facingSun = this.shadeByNormal ? normalView.dot(lightDirection as unknown as Node<'vec3'>).smoothstep(0, 0.35) : float(1)
    const light = facingSun.min((lightColor as unknown as Node<'vec3'>).r)
    const diffuse = reflectedLight.directDiffuse as unknown as Node<'vec3'>
    diffuse.addAssign(mix(this.shaded, this.lit, light))
  }
}
