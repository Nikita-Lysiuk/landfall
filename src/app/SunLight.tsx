import { useFrame } from '@react-three/fiber'
import { type RefObject, useRef } from 'react'
import type { DirectionalLight, Object3D } from 'three'
import { SUN_DIRECTION } from '../shared/sun'

const DISTANCE = 30
const SHADOW_AREA = 12

/** Keeps the shadow camera centred on the target, so shadows stay sharp. */
export function SunLight({ target }: { target: RefObject<Object3D | null> }) {
  const light = useRef<DirectionalLight>(null)

  useFrame(() => {
    if (!light.current || !target.current) return
    light.current.target.position.copy(target.current.position)
    light.current.target.updateMatrixWorld()
    light.current.position.copy(target.current.position).addScaledVector(SUN_DIRECTION, DISTANCE)
  })

  return (
    <directionalLight ref={light} castShadow shadow-mapSize={[2048, 2048]} shadow-normalBias={0.03}>
      <orthographicCamera
        attach="shadow-camera"
        args={[-SHADOW_AREA, SHADOW_AREA, SHADOW_AREA, -SHADOW_AREA, 1, 70]}
      />
    </directionalLight>
  )
}
