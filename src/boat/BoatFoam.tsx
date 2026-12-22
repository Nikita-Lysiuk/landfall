import { color, max, mx_noise_float, positionLocal, positionWorld, vec2 } from 'three/tsl'
import { MeshBasicNodeMaterial, type Node } from 'three/webgpu'

const material = createFoamMaterial()

export function BoatFoam() {
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.03} renderOrder={2} material={material}>
      <planeGeometry args={[6, 9]} />
    </mesh>
  )
}

/** Two broken rings around the hull. */
function createFoamMaterial() {
  const wobble = mx_noise_float(positionWorld.xz.mul(1.3))
  const width = mx_noise_float(positionWorld.xz.mul(2.6).add(17)).add(0.25)
  const distance = positionLocal.xy.mul(vec2(1.75, 0.95)).length().add(wobble.mul(0.22))
  const ring = (radius: number, thickness: number): Node<'float'> =>
    distance.sub(radius).abs().smoothstep(width.mul(thickness), width.mul(thickness).add(0.02)).oneMinus()

  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false })
  material.colorNode = color('#f3fffb')
  material.opacityNode = max(ring(2.15, 0.2), ring(2.9, 0.08)).mul(width.greaterThan(0).toFloat()).mul(0.9)
  return material
}
