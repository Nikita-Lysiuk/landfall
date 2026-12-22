import { useFrame, useLoader } from '@react-three/fiber'
import { type RefObject, useMemo, useRef } from 'react'
import type { Group } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { useKeyboardInput } from '../input/useKeyboardInput'
import { BoatFoam } from './BoatFoam'
import { BoatWake } from './BoatWake'
import { animateBoatRig, createBoatRig } from './boatRig'
import { createBoatState, stepBoat } from './stepBoat'

const MAX_FRAME_TIME = 0.1

export function Boat({ ref }: { ref: RefObject<Group | null> }) {
  const { scene } = useLoader(GLTFLoader, '/models/boat.glb')
  const rig = useMemo(() => createBoatRig(scene), [scene])
  const state = useRef(createBoatState())
  const input = useKeyboardInput()

  useFrame(({ clock }, delta) => {
    if (!ref.current) return
    stepBoat(state.current, input.current, Math.min(delta, MAX_FRAME_TIME))
    animateBoatRig(rig, state.current, clock.elapsedTime)
    ref.current.position.set(state.current.x, 0, state.current.z)
    ref.current.rotation.y = state.current.heading
  })

  return (
    <>
      <group ref={ref}>
        <primitive object={rig.model} />
        <BoatFoam state={state} />
      </group>
      <BoatWake state={state} />
    </>
  )
}
