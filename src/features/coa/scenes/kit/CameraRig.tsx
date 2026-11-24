import { useEffect, useRef, type ComponentRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export type Vec3 = readonly [number, number, number]

export interface CameraRigProps {
  cameraPos: Vec3
  target: Vec3
  reducedMotion: boolean
  minDistance?: number
  maxDistance?: number
  minPolarAngle?: number
  maxPolarAngle?: number
  enablePan?: boolean
  /** Increment to force a fly-to even when coordinates match the previous step. */
  resetNonce?: number
}

interface FlightState {
  active: boolean
  elapsed: number
  duration: number
  fromPos: THREE.Vector3
  toPos: THREE.Vector3
  fromTarget: THREE.Vector3
  toTarget: THREE.Vector3
}

/**
 * Clamped OrbitControls with smooth eased fly-to transitions between steps
 * or inspected components. Cancels flight gracefully if the user drags.
 * Cuts immediately without motion when prefers-reduced-motion is active.
 */
export function CameraRig({
  cameraPos,
  target,
  reducedMotion,
  minDistance = 2.6,
  maxDistance = 22,
  minPolarAngle = 0.2,
  maxPolarAngle = Math.PI / 2 - 0.06,
  enablePan = false,
  resetNonce = 0,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls> | null>(null)
  const initializedRef = useRef(false)
  const { camera, invalidate } = useThree()

  const flightRef = useRef<FlightState>({
    active: false,
    elapsed: 0,
    duration: 0.85,
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
  })

  const [cx, cy, cz] = cameraPos
  const [tx, ty, tz] = target

  useEffect(() => {
    const controls = controlsRef.current
    const flight = flightRef.current

    if (!initializedRef.current || reducedMotion) {
      initializedRef.current = true
      flight.active = false
      camera.position.set(cx, cy, cz)
      if (controls) {
        controls.target.set(tx, ty, tz)
        controls.update()
      } else {
        camera.lookAt(tx, ty, tz)
      }
      invalidate()
      return
    }

    flight.fromPos.copy(camera.position)
    flight.toPos.set(cx, cy, cz)
    if (controls) {
      flight.fromTarget.copy(controls.target)
    } else {
      flight.fromTarget.set(tx, ty, tz)
    }
    flight.toTarget.set(tx, ty, tz)
    flight.elapsed = 0
    flight.duration = 0.85
    flight.active = true
    invalidate()
  }, [camera, cx, cy, cz, tx, ty, tz, reducedMotion, resetNonce, invalidate])

  useFrame((_, delta) => {
    const flight = flightRef.current
    const controls = controlsRef.current
    if (!flight.active) return

    flight.elapsed += Math.min(delta, 0.06)
    const rawT = Math.min(1, flight.elapsed / flight.duration)
    // Cubic ease-out
    const eased = 1 - Math.pow(1 - rawT, 3)

    camera.position.lerpVectors(flight.fromPos, flight.toPos, eased)
    if (controls) {
      controls.target.lerpVectors(flight.fromTarget, flight.toTarget, eased)
      controls.update()
    } else {
      camera.lookAt(flight.toTarget)
    }

    invalidate()
    if (rawT >= 1) {
      flight.active = false
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!reducedMotion}
      dampingFactor={0.075}
      enablePan={enablePan}
      minDistance={minDistance}
      maxDistance={maxDistance}
      minPolarAngle={minPolarAngle}
      maxPolarAngle={maxPolarAngle}
      onStart={() => {
        flightRef.current.active = false
      }}
      onChange={() => {
        invalidate()
      }}
    />
  )
}
