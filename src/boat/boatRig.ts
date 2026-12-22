import { DoubleSide, type Mesh, type Object3D } from 'three'
import { vertexColor } from 'three/tsl'
import { MeshBasicNodeMaterial } from 'three/webgpu'
import { createToonMaterial } from '../shared/toonMaterial'
import { type BoatState, MAX_SPEED } from './stepBoat'

const BOOM_REST_ANGLE = -0.26

export type BoatRig = { model: Object3D; boom: Object3D; rudder: Object3D; flag: Object3D }

/** Swaps the exported materials for toon ones and finds the moving parts by name. */
export function createBoatRig(model: Object3D): BoatRig {
  const color = vertexColor().rgb
  const glow = new MeshBasicNodeMaterial()
  glow.colorNode = color
  const materials: Record<string, Mesh['material']> = {
    Boat: createToonMaterial({ color }),
    Sail: createToonMaterial({ color, shadowTint: [0.55, 0.36, 0.78], side: DoubleSide }),
    Glow: glow,
  }

  model.traverse((object) => {
    const mesh = object as Mesh
    if (!mesh.isMesh || Array.isArray(mesh.material)) return
    mesh.material = materials[mesh.material.name] ?? mesh.material
    mesh.castShadow = true
    mesh.receiveShadow = true
  })

  return { model, boom: part(model, 'Boom'), rudder: part(model, 'Rudder'), flag: part(model, 'Flag') }
}

export function animateBoatRig(rig: BoatRig, state: BoatState, time: number) {
  const pace = state.speed / MAX_SPEED
  rig.boom.rotation.y = BOOM_REST_ANGLE - state.turnRate * 0.2 + Math.sin(time * 0.9) * 0.02
  rig.rudder.rotation.y = -state.turnRate * 0.5
  rig.flag.rotation.y = Math.sin(time * 3.1) * 0.18
  rig.model.rotation.z = state.turnRate * pace * 0.16 + Math.sin(time * 0.8) * 0.015
  rig.model.rotation.x = -pace * 0.04 + Math.sin(time * 1.1) * 0.012
}

function part(model: Object3D, name: string) {
  const object = model.getObjectByName(name)
  if (!object) throw new Error(`boat.glb has no object named "${name}"`)
  return object
}
