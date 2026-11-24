import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { METALS, SilkLabel, type SceneTheme, type Vec3 } from './index'

/* -------------------------------------------------------------------------- */
/* 3D Signal Conduit — supports vertical drops, angled hops & cable paths     */
/* -------------------------------------------------------------------------- */

export interface SignalConduitProps {
  points: readonly Vec3[]
  radius?: number
  active?: boolean
  packets?: number
  speed?: number
  reverse?: boolean
  color?: string
  packetColor?: string
  reducedMotion?: boolean
  playing?: boolean
}

interface Segment3D {
  mid: [number, number, number]
  length: number
  quat: THREE.Quaternion
  start: THREE.Vector3
  end: THREE.Vector3
  cumStart: number
}

const UP_AXIS = new THREE.Vector3(0, 1, 0)

function build3DPath(points: readonly Vec3[]) {
  const segs: Segment3D[] = []
  let total = 0
  for (let i = 0; i < points.length - 1; i++) {
    const a = new THREE.Vector3(points[i][0], points[i][1], points[i][2])
    const b = new THREE.Vector3(points[i + 1][0], points[i + 1][1], points[i + 1][2])
    const diff = new THREE.Vector3().subVectors(b, a)
    const length = diff.length()
    if (length < 1e-4) continue
    const dir = diff.clone().divideScalar(length)
    const quat = new THREE.Quaternion()
    if (dir.y < -0.999) {
      quat.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI)
    } else {
      quat.setFromUnitVectors(UP_AXIS, dir)
    }
    segs.push({
      mid: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2],
      length,
      quat,
      start: a,
      end: b,
      cumStart: total,
    })
    total += length
  }
  return { segs, total }
}

function sample3DPath(
  segs: readonly Segment3D[],
  total: number,
  t: number,
  outPos: THREE.Vector3,
  outQuat: THREE.Quaternion,
) {
  if (segs.length === 0 || total <= 0) return
  const dist = THREE.MathUtils.clamp(t, 0, 1) * total
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i]
    if (dist <= s.cumStart + s.length || i === segs.length - 1) {
      const localT = s.length > 0 ? (dist - s.cumStart) / s.length : 0
      outPos.lerpVectors(s.start, s.end, THREE.MathUtils.clamp(localT, 0, 1))
      outQuat.copy(s.quat)
      return
    }
  }
}

/**
 * General 3D copper/cable conduit that works across arbitrary Y elevation changes
 * (for layer-to-layer jumps, interposer risers, and USB / DisplayPort cables).
 */
export function SignalConduit({
  points,
  radius = 0.026,
  active = false,
  packets = 3,
  speed = 0.45,
  reverse = false,
  color = METALS.copper,
  packetColor = METALS.gold,
  reducedMotion = false,
  playing = true,
}: SignalConduitProps) {
  const { segs, total } = useMemo(() => build3DPath(points), [points])
  const packetRef = useRef<THREE.InstancedMesh | null>(null)
  const phaseRef = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const tempPos = useMemo(() => new THREE.Vector3(), [])
  const tempQuat = useMemo(() => new THREE.Quaternion(), [])

  const count = active ? Math.max(1, packets) : 0

  useFrame((_, delta) => {
    const mesh = packetRef.current
    if (!mesh || count === 0 || segs.length === 0) return

    if (!reducedMotion && playing) {
      phaseRef.current = (phaseRef.current + Math.min(delta, 0.05) * speed) % 1
    } else if (reducedMotion) {
      phaseRef.current = 0.32
    }

    for (let i = 0; i < count; i++) {
      const rawT = (phaseRef.current + i / count) % 1
      const t = reverse ? 1 - rawT : rawT
      sample3DPath(segs, total, t, tempPos, tempQuat)
      dummy.position.copy(tempPos)
      dummy.quaternion.copy(tempQuat)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  if (segs.length === 0) return null

  return (
    <group>
      {segs.map((s, idx) => (
        <mesh key={idx} position={s.mid} quaternion={s.quat}>
          <cylinderGeometry args={[radius, radius, s.length, 10]} />
          <meshStandardMaterial
            color={active ? packetColor : color}
            metalness={0.78}
            roughness={0.28}
            emissive={active ? packetColor : color}
            emissiveIntensity={active ? 0.55 : 0.06}
          />
        </mesh>
      ))}
      {points.map((pt, idx) => (
        <mesh key={`joint-${idx}`} position={[pt[0], pt[1], pt[2]]}>
          <sphereGeometry args={[radius * 1.25, 10, 10]} />
          <meshStandardMaterial
            color={active ? packetColor : color}
            metalness={0.82}
            roughness={0.26}
            emissive={active ? packetColor : color}
            emissiveIntensity={active ? 0.45 : 0.05}
          />
        </mesh>
      ))}
      {count > 0 && (
        <instancedMesh ref={packetRef} args={[undefined, undefined, count]}>
          <capsuleGeometry args={[radius * 2.1, 0.14, 6, 10]} />
          <meshStandardMaterial
            color={packetColor}
            emissive={packetColor}
            emissiveIntensity={1.75}
            roughness={0.18}
            metalness={0.3}
          />
        </instancedMesh>
      )}
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* SMD Status LED with optional pulse                                         */
/* -------------------------------------------------------------------------- */

export function StatusLed({
  position,
  color,
  offColor,
  active = false,
  pulse = false,
  playing = true,
  reducedMotion = false,
  label,
  labelColor,
}: {
  position: Vec3
  color: string
  offColor: string
  active?: boolean
  pulse?: boolean
  playing?: boolean
  reducedMotion?: boolean
  label?: string
  labelColor?: string
}) {
  const matRef = useRef<THREE.MeshStandardMaterial | null>(null)

  useFrame((state) => {
    const mat = matRef.current
    if (!mat) return
    if (!active) {
      mat.emissiveIntensity = 0.05
      return
    }
    if (pulse && playing && !reducedMotion) {
      const wave = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 5.2)
      mat.emissiveIntensity = 0.9 + wave * 1.1
    } else {
      mat.emissiveIntensity = 1.45
    }
  })

  return (
    <group position={[position[0], position[1], position[2]]}>
      {/* Solder pads */}
      <mesh position={[-0.085, 0.015, 0]}>
        <boxGeometry args={[0.045, 0.03, 0.08]} />
        <meshStandardMaterial color={METALS.solder} metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.085, 0.015, 0]}>
        <boxGeometry args={[0.045, 0.03, 0.08]} />
        <meshStandardMaterial color={METALS.solder} metalness={0.9} roughness={0.2} />
      </mesh>
      {/* LED lens */}
      <mesh position={[0, 0.045, 0]}>
        <boxGeometry args={[0.13, 0.075, 0.085]} />
        <meshStandardMaterial
          ref={matRef}
          color={active ? color : offColor}
          emissive={active ? color : offColor}
          emissiveIntensity={active ? 1.4 : 0.04}
          roughness={0.22}
          metalness={0.1}
        />
      </mesh>
      {label && (
        <SilkLabel
          position={[0, 0.012, 0.14]}
          fontSize={0.095}
          color={labelColor ?? color}
        >
          {label}
        </SilkLabel>
      )}
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Functional Silicon / Architecture Sub-Block                                */
/* -------------------------------------------------------------------------- */

export function DieTile({
  width,
  height = 0.12,
  depth,
  position,
  theme,
  label,
  sublabel,
  active = false,
  accentColor,
  metalness = 0.35,
}: {
  width: number
  height?: number
  depth: number
  position: Vec3
  theme: SceneTheme
  label?: string
  sublabel?: string
  active?: boolean
  accentColor?: string
  metalness?: number
}) {
  const accent = accentColor ?? theme.copperBright
  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={active ? theme.maskRaised : theme.chip}
          roughness={0.36}
          metalness={metalness}
          emissive={accent}
          emissiveIntensity={active ? 0.42 : 0.03}
        />
      </mesh>
      {/* Copper border rim */}
      <mesh position={[0, height / 2 + 0.006, 0]}>
        <boxGeometry args={[width * 0.94, 0.012, depth * 0.94]} />
        <meshStandardMaterial
          color={active ? accent : theme.chipEdge}
          roughness={0.32}
          metalness={active ? 0.78 : 0.35}
          emissive={accent}
          emissiveIntensity={active ? 0.72 : 0.02}
        />
      </mesh>
      {label && (
        <SilkLabel
          position={[0, height / 2 + 0.016, sublabel ? -depth * 0.14 : 0]}
          fontSize={Math.min(0.15, Math.min(width, depth) * 0.22)}
          color={active ? theme.silk : theme.chipInk}
          maxWidth={width * 0.9}
        >
          {label}
        </SilkLabel>
      )}
      {sublabel && (
        <SilkLabel
          position={[0, height / 2 + 0.016, depth * 0.2]}
          fontSize={Math.min(0.1, Math.min(width, depth) * 0.15)}
          color={active ? accent : theme.silkDim}
          maxWidth={width * 0.9}
        >
          {sublabel}
        </SilkLabel>
      )}
    </group>
  )
}
