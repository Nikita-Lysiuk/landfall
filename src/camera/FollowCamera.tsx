import { useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useEffect, useRef } from 'react'
import { type Object3D, type PerspectiveCamera, Vector3 } from 'three'

const OFFSET = new Vector3(12, 16.5, 15)
const LOOK_HEIGHT = 1.2
const FOLLOW_RATE = 3.5

/** Fixed angle, like an isometric game; only the position follows. */
export function FollowCamera({ target }: { target: RefObject<Object3D | null> }) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const focus = useRef(new Vector3())

  useEffect(() => {
    camera.fov = 32
    camera.near = 1
    camera.far = 200
    camera.updateProjectionMatrix()
  }, [camera])

  useFrame((_, delta) => {
    if (target.current) focus.current.lerp(target.current.position, 1 - Math.exp(-FOLLOW_RATE * delta))
    camera.position.copy(focus.current).add(OFFSET)
    camera.lookAt(focus.current.x, LOOK_HEIGHT, focus.current.z)
  })

  return null
}
