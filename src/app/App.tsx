import { Canvas } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import type { Group } from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { Boat } from '../boat/Boat'
import { FollowCamera } from '../camera/FollowCamera'
import { Ocean } from '../ocean/Ocean'
import { SunLight } from './SunLight'

type RendererOptions = ConstructorParameters<typeof WebGPURenderer>[0]

async function createRenderer(options: unknown) {
  const renderer = new WebGPURenderer(options as RendererOptions)
  await renderer.init()
  return renderer
}

export function App() {
  const boat = useRef<Group>(null)

  return (
    <Canvas flat shadows="percentage" dpr={[1, 1.5]} gl={createRenderer}>
      <Suspense fallback={null}>
        <Boat ref={boat} />
      </Suspense>
      <Ocean />
      <FollowCamera target={boat} />
      <SunLight target={boat} />
    </Canvas>
  )
}
