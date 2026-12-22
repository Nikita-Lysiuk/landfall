import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { type Group, PlaneGeometry } from 'three'
import type { WebGPURenderer } from 'three/webgpu'
import { updateFoamTile } from './foamTile'
import { createSeabedMaterial } from './seabedMaterial'
import { createWaterMaterial } from './waterMaterial'

const SIZE = 160
const CELL = 1

const waterGeometry = new PlaneGeometry(SIZE, SIZE).rotateX(-Math.PI / 2)
const seabedGeometry = new PlaneGeometry(SIZE, SIZE, SIZE / CELL, SIZE / CELL).rotateX(-Math.PI / 2)
const waterMaterial = createWaterMaterial()
const seabedMaterial = createSeabedMaterial()

/** Follows the camera in whole cells; shaders use world positions, so the sea looks endless. */
export function Ocean() {
  const group = useRef<Group>(null)

  useFrame(({ camera, clock, gl }) => {
    updateFoamTile(gl as unknown as WebGPURenderer, clock.elapsedTime)
    group.current?.position.set(snap(camera.position.x), 0, snap(camera.position.z))
  })

  return (
    <group ref={group}>
      <mesh geometry={waterGeometry} material={waterMaterial} renderOrder={1} frustumCulled={false} />
      <mesh geometry={seabedGeometry} material={seabedMaterial} receiveShadow frustumCulled={false} />
    </group>
  )
}

function snap(value: number) {
  return Math.round(value / CELL) * CELL
}
