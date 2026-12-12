import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { WAFER_RADII, WAFER_TOPS } from './processorFraming'
import { worldMotion } from './world-store'

const CONTACTS = [32, 24, 24, 16, 20]
const BANK_SIZE = 4
const copper = new THREE.Color(1, 1, 1)
const live = new THREE.Color(4, 4, 4)

interface ContactProps {
  layer: number
  metal: THREE.MeshStandardMaterial
}

/** One draw per layer for flat plated fingers, edge wraps and alignment rails. */
export function ProcessorContacts({ layer, metal }: ContactProps) {
  const radius = WAFER_RADII[layer]
  const top = WAFER_TOPS[layer]
  const mesh = useRef<THREE.InstancedMesh>(null)
  const previous = useRef(-1)
  const perSide = CONTACTS[layer]
  const count = perSide * 4
  useLayoutEffect(() => {
    const pins = mesh.current!
    const stamp = new THREE.Object3D()
    const pitch = (radius * 2 - 0.42) / perSide
    for (let side = 0; side < 4; side++) {
      const angle = side * Math.PI / 2
      const cosine = Math.cos(angle)
      const sine = Math.sin(angle)
      stamp.rotation.y = angle
      for (let i = 0; i < perSide; i++) {
        const index = side * perSide + i
        const offset = (i + 0.5 - perSide / 2) * pitch
        const reach = i % BANK_SIZE === 0 ? 0.135 : 0.082
        const edge = radius - reach * 0.5 + 0.004
        stamp.position.set(offset * cosine + edge * sine, top * 0.38, edge * cosine - offset * sine)
        stamp.scale.set(pitch * 0.45, top * 1.28 + 0.009, reach)
        stamp.updateMatrix()
        pins.setMatrixAt(index, stamp.matrix)
        pins.setColorAt(index, copper)
      }
      // A double seam below the contact bank gives the package a laminated edge.
      for (let seam = 0; seam < 2; seam++) {
        const edge = radius - 0.012
        stamp.position.set(edge * sine, -top * (0.49 + seam * 0.27), edge * cosine)
        stamp.scale.set(radius * 2 - 0.26, 0.006, 0.032)
        stamp.updateMatrix()
        const index = count + side * 2 + seam
        pins.setMatrixAt(index, stamp.matrix)
        pins.setColorAt(index, copper)
      }
    }
    pins.instanceMatrix.needsUpdate = true
    pins.instanceColor!.needsUpdate = true
    pins.computeBoundingSphere()
  }, [count, perSide, radius, top])

  useFrame(() => {
    const pins = mesh.current
    const subject = worldMotion.activeLayer === layer ? worldMotion.hoveredSubjectIdx : -1
    if (!pins || subject === previous.current) return
    for (let i = 0; i < count; i++) {
      const bank = Math.floor((i % perSide) / BANK_SIZE)
      pins.setColorAt(i, bank === subject ? live : copper)
    }
    pins.instanceColor!.needsUpdate = true
    previous.current = subject
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, metal, count + 8]} raycast={() => null}>
      <boxGeometry />
    </instancedMesh>
  )
}
