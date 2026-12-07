import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Vec3 } from './CameraRig'
import { getBrushedMetalTextures, getEpoxyTextures, getPcbTextures } from './pbrTextures'
import { METALS, type SceneTheme } from './tokens'

/* -------------------------------------------------------------------------- */
/* Silkscreen label (100% offline high-DPI CanvasTexture in JetBrains Mono)   */
/* -------------------------------------------------------------------------- */

export interface SilkLabelProps {
  children: string
  position?: Vec3
  rotation?: Vec3
  fontSize?: number
  color?: string
  anchorX?: 'left' | 'center' | 'right'
  anchorY?: 'top' | 'middle' | 'bottom'
  maxWidth?: number
  letterSpacing?: number
}

export function SilkLabel({
  children,
  position = [0, 0, 0],
  rotation = [-Math.PI / 2, 0, 0],
  fontSize = 0.16,
  color = METALS.solder,
  anchorX = 'center',
  anchorY = 'middle',
  maxWidth,
}: SilkLabelProps) {
  const { texture, width, height } = useMemo(() => {
    const text = String(children ?? '')
    const fontPx = 72
    const padX = 24
    const padY = 18
    const fontSpec = `600 ${fontPx}px "JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace`

    if (typeof document === 'undefined') {
      return { texture: null as THREE.CanvasTexture | null, width: fontSize * 2, height: fontSize }
    }

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return { texture: null as THREE.CanvasTexture | null, width: fontSize * 2, height: fontSize }
    }

    ctx.font = fontSpec
    const measured = Math.max(24, Math.ceil(ctx.measureText(text).width))
    canvas.width = Math.min(2048, measured + padX * 2)
    canvas.height = fontPx + padY * 2

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.font = fontSpec
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, canvas.width / 2, canvas.height / 2)

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    tex.needsUpdate = true

    const worldH = fontSize * ((fontPx + padY * 2) / fontPx)
    let worldW = worldH * (canvas.width / canvas.height)
    let finalH = worldH
    if (maxWidth && worldW > maxWidth) {
      const ratio = maxWidth / worldW
      worldW = maxWidth
      finalH = worldH * ratio
    }
    return { texture: tex, width: worldW, height: finalH }
  }, [children, color, fontSize, maxWidth])

  useEffect(() => {
    return () => {
      texture?.dispose()
    }
  }, [texture])

  if (!texture) return null

  const offsetX = anchorX === 'left' ? width / 2 : anchorX === 'right' ? -width / 2 : 0
  const offsetY = anchorY === 'top' ? -height / 2 : anchorY === 'bottom' ? height / 2 : 0

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
    >
      <mesh position={[offsetX, offsetY, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          transparent
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Copper through-hole via                                                    */
/* -------------------------------------------------------------------------- */

export function ViaPad({
  position,
  radius = 0.065,
  color = METALS.gold,
  holeColor,
}: {
  position: Vec3
  radius?: number
  color?: string
  holeColor: string
}) {
  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 0.45, radius, 16]} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]}>
        <circleGeometry args={[radius * 0.45, 14]} />
        <meshStandardMaterial color={holeColor} roughness={0.9} />
      </mesh>
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Blue soldermask PCB substrate with FR-4 core edge & mounting holes         */
/* -------------------------------------------------------------------------- */

export interface PcbBoardProps {
  width: number
  depth: number
  thickness?: number
  position?: Vec3
  theme: SceneTheme
  designator?: string
  showMountingHoles?: boolean
}

export function PcbBoard({
  width,
  depth,
  thickness = 0.14,
  position = [0, 0, 0],
  theme,
  designator,
  showMountingHoles = true,
}: PcbBoardProps) {
  const boardColor = theme.isLight ? theme.maskRaised : theme.mask
  const pcbTex = useMemo(() => getPcbTextures(), [])
  const topY = thickness / 2
  const insetX = width / 2 - 0.34
  const insetZ = depth / 2 - 0.34
  const corners: Vec3[] = [
    [-insetX, topY + 0.004, -insetZ],
    [insetX, topY + 0.004, -insetZ],
    [-insetX, topY + 0.004, insetZ],
    [insetX, topY + 0.004, insetZ],
  ]

  return (
    <group position={[position[0], position[1], position[2]]}>
      {/* FR-4 fiberglass core edge */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[width, thickness * 0.65, depth]} />
        <meshStandardMaterial color={METALS.pcbCore} roughness={0.72} metalness={0.14} />
      </mesh>

      {/* Top & bottom soldermask coat with realistic FR-4 fiberglass weave + satin sheen */}
      <mesh position={[0, thickness * 0.25, 0]}>
        <boxGeometry args={[width - 0.02, thickness * 0.5, depth - 0.02]} />
        <meshPhysicalMaterial
          color={boardColor}
          map={pcbTex?.map}
          bumpMap={pcbTex?.bumpMap}
          bumpScale={0.012}
          roughnessMap={pcbTex?.roughnessMap}
          roughness={0.64}
          metalness={0.08}
          clearcoat={0.18}
          clearcoatRoughness={0.58}
        />
      </mesh>
      <mesh position={[0, -thickness * 0.25, 0]}>
        <boxGeometry args={[width - 0.02, thickness * 0.5, depth - 0.02]} />
        <meshStandardMaterial color={boardColor} roughness={0.45} metalness={0.12} />
      </mesh>

      {/* Perimeter gold/copper ground guard rail on all 4 board edges */}
      <mesh position={[0, topY + 0.002, -depth / 2 + 0.12]}>
        <boxGeometry args={[width - 0.36, 0.005, 0.022]} />
        <meshStandardMaterial color={theme.copperBright} metalness={0.85} roughness={0.24} transparent opacity={0.58} />
      </mesh>
      <mesh position={[0, topY + 0.002, depth / 2 - 0.12]}>
        <boxGeometry args={[width - 0.36, 0.005, 0.022]} />
        <meshStandardMaterial color={theme.copperBright} metalness={0.85} roughness={0.24} transparent opacity={0.58} />
      </mesh>
      <mesh position={[-width / 2 + 0.12, topY + 0.002, 0]}>
        <boxGeometry args={[0.022, 0.005, depth - 0.36]} />
        <meshStandardMaterial color={theme.copperBright} metalness={0.85} roughness={0.24} transparent opacity={0.45} />
      </mesh>
      <mesh position={[width / 2 - 0.12, topY + 0.002, 0]}>
        <boxGeometry args={[0.022, 0.005, depth - 0.36]} />
        <meshStandardMaterial color={theme.copperBright} metalness={0.85} roughness={0.24} transparent opacity={0.45} />
      </mesh>

      {/* Corner mounting holes */}
      {showMountingHoles &&
        corners.map((c, idx) => (
          <ViaPad key={idx} position={c} radius={0.14} color={METALS.gold} holeColor={theme.maskSunken} />
        ))}

      {designator && (
        <SilkLabel
          position={[-width / 2 + 0.62, topY + 0.006, depth / 2 - 0.26]}
          fontSize={0.14}
          color={theme.silkDim}
          anchorX="left"
        >
          {designator}
        </SilkLabel>
      )}
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Epoxy IC package with optional IHS, pins/BGA balls, and silkscreen         */
/* -------------------------------------------------------------------------- */

export interface ChipPackageProps {
  width: number
  height?: number
  depth: number
  position?: Vec3
  theme: SceneTheme
  label?: string
  designator?: string
  ihs?: boolean
  pins?: 'qfp' | 'bga' | 'none'
  active?: boolean
  emissiveColor?: string
  emissiveIntensity?: number
  onClick?: () => void
  onPointerOver?: () => void
  onPointerOut?: () => void
}

export function ChipPackage({
  width,
  height = 0.22,
  depth,
  position = [0, 0, 0],
  theme,
  label,
  designator,
  ihs = false,
  pins = 'none',
  active = false,
  emissiveColor,
  emissiveIntensity,
  onClick,
  onPointerOver,
  onPointerOut,
}: ChipPackageProps) {
  const glowColor = emissiveColor ?? theme.copperBright
  const glow = emissiveIntensity ?? (active ? 0.55 : 0)
  const epoxyTex = useMemo(() => getEpoxyTextures(), [])
  const metalTex = useMemo(() => getBrushedMetalTextures(), [])
  const rimMatRef = useRef<THREE.MeshStandardMaterial | null>(null)

  useFrame((state) => {
    if (!rimMatRef.current) return
    if (active || glow > 0) {
      const pulse = 0.78 + 0.35 * Math.sin(state.clock.elapsedTime * 3.4)
      rimMatRef.current.emissiveIntensity = Math.max(0.25, glow) * pulse
    } else {
      rimMatRef.current.emissiveIntensity = 0
    }
  })

  const pinMatrices = useMemo(() => {
    const list: { x: number; y: number; z: number; sx: number; sy: number; sz: number }[] = []
    if (pins === 'qfp') {
      const countX = Math.max(3, Math.floor(width / 0.22))
      const countZ = Math.max(3, Math.floor(depth / 0.22))
      for (let i = 0; i < countX; i++) {
        const x = -width / 2 + 0.14 + (i / Math.max(1, countX - 1)) * (width - 0.28)
        list.push({ x, y: -height * 0.36, z: depth / 2 + 0.045, sx: 0.045, sy: 0.04, sz: 0.09 })
        list.push({ x, y: -height * 0.36, z: -depth / 2 - 0.045, sx: 0.045, sy: 0.04, sz: 0.09 })
      }
      for (let i = 0; i < countZ; i++) {
        const z = -depth / 2 + 0.14 + (i / Math.max(1, countZ - 1)) * (depth - 0.28)
        list.push({ x: width / 2 + 0.045, y: -height * 0.36, z, sx: 0.09, sy: 0.04, sz: 0.045 })
        list.push({ x: -width / 2 - 0.045, y: -height * 0.36, z, sx: 0.09, sy: 0.04, sz: 0.045 })
      }
    } else if (pins === 'bga') {
      const cols = Math.max(3, Math.min(8, Math.floor(width / 0.22)))
      const rows = Math.max(3, Math.min(8, Math.floor(depth / 0.22)))
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = -width * 0.42 + (c / Math.max(1, cols - 1)) * width * 0.84
          const z = -depth * 0.42 + (r / Math.max(1, rows - 1)) * depth * 0.84
          list.push({ x, y: -height / 2 - 0.03, z, sx: 0.055, sy: 0.045, sz: 0.055 })
        }
      }
    }
    return list
  }, [pins, width, depth, height])

  const pinMeshRef = useRef<THREE.InstancedMesh | null>(null)
  useEffect(() => {
    const mesh = pinMeshRef.current
    if (!mesh || pinMatrices.length === 0) return
    const dummy = new THREE.Object3D()
    pinMatrices.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z)
      dummy.scale.set(p.sx, p.sy, p.sz)
      dummy.updateMatrix()
      mesh.setMatrixAt(idx, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [pinMatrices])

  const topY = ihs ? height / 2 + 0.065 : height / 2 + 0.016

  return (
    <group
      position={[position[0], position[1], position[2]]}
      onClick={(e) => {
        if (!onClick) return
        e.stopPropagation()
        onClick()
      }}
      onPointerOver={(e) => {
        if (!onPointerOver) return
        e.stopPropagation()
        onPointerOver()
      }}
      onPointerOut={(e) => {
        if (!onPointerOut) return
        e.stopPropagation()
        onPointerOut()
      }}
    >
      {/* Main sandblasted matte epoxy package */}
      <mesh>
        <boxGeometry args={[width, height, depth]} />
        <meshPhysicalMaterial
          color={theme.chip}
          bumpMap={epoxyTex?.bumpMap}
          bumpScale={0.009}
          roughnessMap={epoxyTex?.roughnessMap}
          roughness={0.58}
          metalness={0.18}
          clearcoat={0.22}
          clearcoatRoughness={0.45}
          emissive={glowColor}
          emissiveIntensity={glow * 0.28}
        />
      </mesh>

      {/* Beveled copper/metallic top rim with live active breathing pulse */}
      <mesh position={[0, height / 2 + 0.006, 0]}>
        <boxGeometry args={[width * 0.95, 0.014, depth * 0.95]} />
        <meshStandardMaterial
          ref={rimMatRef}
          color={active ? theme.copperBright : theme.chipEdge}
          roughness={0.26}
          metalness={active ? 0.85 : 0.48}
          emissive={glowColor}
          emissiveIntensity={glow}
        />
      </mesh>

      {/* Optional CNC brushed-nickel IHS heatspreader with chamfered lip */}
      {ihs && (
        <group position={[0, height / 2 + 0.036, 0]}>
          <mesh position={[0, -0.014, 0]}>
            <boxGeometry args={[width * 0.84, 0.024, depth * 0.84]} />
            <meshStandardMaterial
              color={METALS.aluminum}
              metalness={0.9}
              roughness={0.32}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[width * 0.78, 0.056, depth * 0.78]} />
            <meshPhysicalMaterial
              color={METALS.aluminum}
              bumpMap={metalTex?.bumpMap}
              bumpScale={0.008}
              roughnessMap={metalTex?.roughnessMap}
              metalness={0.92}
              roughness={0.22}
              clearcoat={0.35}
              clearcoatRoughness={0.18}
              emissive={glowColor}
              emissiveIntensity={glow * 0.24}
            />
          </mesh>
        </group>
      )}

      {/* Pin-1 orientation marker */}
      <mesh position={[-width * 0.36, topY - 0.002, -depth * 0.36]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[Math.min(width, depth) * 0.055, 14]} />
        <meshStandardMaterial color={theme.copperBright} metalness={0.6} roughness={0.35} />
      </mesh>

      {designator && (
        <SilkLabel
          position={[-width * 0.36, topY + 0.004, depth * 0.32]}
          fontSize={Math.min(0.14, Math.min(width, depth) * 0.14)}
          color={ihs ? theme.chip : theme.silkDim}
          anchorX="left"
        >
          {designator}
        </SilkLabel>
      )}

      {label && (
        <SilkLabel
          position={[0, topY + 0.004, 0]}
          fontSize={Math.min(0.22, Math.min(width, depth) * 0.19)}
          color={ihs ? theme.chip : theme.chipInk}
          maxWidth={width * 0.85}
        >
          {label}
        </SilkLabel>
      )}

      {/* Instanced QFP leads or BGA solder balls */}
      {pinMatrices.length > 0 && (
        <instancedMesh ref={pinMeshRef} args={[undefined, undefined, pinMatrices.length]}>
          {pins === 'bga' ? <sphereGeometry args={[0.5, 10, 10]} /> : <boxGeometry args={[1, 1, 1]} />}
          <meshStandardMaterial color={METALS.solder} metalness={0.88} roughness={0.22} />
        </instancedMesh>
      )}
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Copper trace bus with 45° bends and animated travelling data packets       */
/* -------------------------------------------------------------------------- */

export interface TraceBusProps {
  points: readonly Vec3[]
  lanes?: number
  laneSpacing?: number
  width?: number
  active?: boolean
  packets?: number
  speed?: number
  reverse?: boolean
  color?: string
  packetColor?: string
  viaColor?: string
  holeColor?: string
  reducedMotion?: boolean
  playing?: boolean
}

interface PathSegment {
  mid: [number, number, number]
  length: number
  rotY: number
  start: THREE.Vector3
  end: THREE.Vector3
  cumStart: number
}

function buildPolyline(points: readonly Vec3[]) {
  const segs: PathSegment[] = []
  let total = 0
  for (let i = 0; i < points.length - 1; i++) {
    const a = new THREE.Vector3(points[i][0], points[i][1], points[i][2])
    const b = new THREE.Vector3(points[i + 1][0], points[i + 1][1], points[i + 1][2])
    const diff = new THREE.Vector3().subVectors(b, a)
    const length = diff.length()
    if (length < 1e-4) continue
    const rotY = Math.atan2(diff.x, diff.z)
    segs.push({
      mid: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2],
      length,
      rotY,
      start: a,
      end: b,
      cumStart: total,
    })
    total += length
  }
  return { segs, total }
}

function samplePolyline(segs: PathSegment[], total: number, t: number, outPos: THREE.Vector3): number {
  if (segs.length === 0 || total <= 0) return 0
  const dist = THREE.MathUtils.clamp(t, 0, 1) * total
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i]
    if (dist <= s.cumStart + s.length || i === segs.length - 1) {
      const localT = s.length > 0 ? (dist - s.cumStart) / s.length : 0
      outPos.lerpVectors(s.start, s.end, THREE.MathUtils.clamp(localT, 0, 1))
      return s.rotY
    }
  }
  return 0
}

export function TraceBus({
  points,
  lanes = 1,
  laneSpacing = 0.09,
  width = 0.042,
  active = false,
  packets = 3,
  speed = 0.45,
  reverse = false,
  color = METALS.copper,
  packetColor = METALS.gold,
  viaColor = METALS.gold,
  holeColor = METALS.silicon,
  reducedMotion = false,
  playing = true,
}: TraceBusProps) {
  const { segs, total } = useMemo(() => buildPolyline(points), [points])
  const packetMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const phaseRef = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const tempPos = useMemo(() => new THREE.Vector3(), [])

  const laneOffsets = useMemo(() => {
    const arr: number[] = []
    const mid = (lanes - 1) / 2
    for (let i = 0; i < lanes; i++) {
      arr.push((i - mid) * laneSpacing)
    }
    return arr
  }, [lanes, laneSpacing])

  const totalPackets = active ? Math.max(1, packets) * Math.min(lanes, 4) : 0

  useFrame((_, delta) => {
    const mesh = packetMeshRef.current
    if (!mesh || totalPackets === 0 || segs.length === 0) return

    if (!reducedMotion && playing) {
      phaseRef.current = (phaseRef.current + Math.min(delta, 0.05) * speed) % 1
    } else if (reducedMotion) {
      phaseRef.current = 0.35
    }

    const activeLaneCount = Math.min(lanes, 4)
    let idx = 0
    for (let l = 0; l < activeLaneCount; l++) {
      const laneIdx = Math.round((l / Math.max(1, activeLaneCount - 1)) * (lanes - 1))
      const offset = laneOffsets[laneIdx] ?? 0
      for (let p = 0; p < Math.max(1, packets); p++) {
        const rawT = (phaseRef.current + p / Math.max(1, packets) + l * 0.13) % 1
        const t = reverse ? 1 - rawT : rawT
        const rotY = samplePolyline(segs, total, t, tempPos)
        // Offset perpendicular to path direction in XZ plane
        const perpX = Math.cos(rotY) * offset
        const perpZ = -Math.sin(rotY) * offset
        dummy.position.set(tempPos.x + perpX, tempPos.y + 0.026, tempPos.z + perpZ)
        dummy.rotation.set(0, rotY, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        mesh.setMatrixAt(idx++, dummy.matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  if (segs.length === 0) return null
  const firstPt = points[0]
  const lastPt = points[points.length - 1]

  return (
    <group>
      {laneOffsets.map((offset, lIdx) => (
        <group key={lIdx}>
          {segs.map((s, sIdx) => {
            const perpX = Math.cos(s.rotY) * offset
            const perpZ = -Math.sin(s.rotY) * offset
            return (
              <mesh
                key={sIdx}
                position={[s.mid[0] + perpX, s.mid[1] + 0.006, s.mid[2] + perpZ]}
                rotation={[0, s.rotY, 0]}
              >
                <boxGeometry args={[width, 0.012, s.length + width * 0.7]} />
                <meshStandardMaterial
                  color={active ? packetColor : color}
                  metalness={0.82}
                  roughness={0.28}
                  emissive={active ? packetColor : color}
                  emissiveIntensity={active ? 0.55 : 0.06}
                />
              </mesh>
            )
          })}
        </group>
      ))}

      {/* Endpoint vias on center lane */}
      <ViaPad position={[firstPt[0], firstPt[1] + 0.013, firstPt[2]]} radius={0.055} color={viaColor} holeColor={holeColor} />
      <ViaPad position={[lastPt[0], lastPt[1] + 0.013, lastPt[2]]} radius={0.055} color={viaColor} holeColor={holeColor} />

      {/* Travelling luminous copper/gold signal packets */}
      {totalPackets > 0 && (
        <instancedMesh ref={packetMeshRef} args={[undefined, undefined, totalPackets]}>
          <boxGeometry args={[width * 2.1, 0.044, 0.28]} />
          <meshStandardMaterial
            color="#fff6e0"
            emissive={packetColor}
            emissiveIntensity={2.6}
            roughness={0.12}
            metalness={0.2}
            toneMapped={false}
          />
        </instancedMesh>
      )}
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* DDR5 DIMM memory stick                                                     */
/* -------------------------------------------------------------------------- */

export interface DimmModuleProps {
  position?: Vec3
  rotation?: Vec3
  length?: number
  height?: number
  theme: SceneTheme
  label?: string
  active?: boolean
  onClick?: () => void
  onPointerOver?: () => void
  onPointerOut?: () => void
}

export function DimmModule({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  length = 2.9,
  height = 0.78,
  theme,
  label = 'DDR5-5600',
  active = false,
  onClick,
  onPointerOver,
  onPointerOut,
}: DimmModuleProps) {
  const metalTex = useMemo(() => getBrushedMetalTextures(), [])
  const epoxyTex = useMemo(() => getEpoxyTextures(), [])
  const icPositions = useMemo(() => {
    const arr: number[] = []
    for (let i = 0; i < 8; i++) {
      const sideOffset = i < 4 ? -0.14 : 0.14
      const t = (i - 3.5) * (length * 0.105) + sideOffset * 0.55
      arr.push(t)
    }
    return arr
  }, [length])

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      onClick={(e) => {
        if (!onClick) return
        e.stopPropagation()
        onClick()
      }}
      onPointerOver={(e) => {
        if (!onPointerOver) return
        e.stopPropagation()
        onPointerOver()
      }}
      onPointerOut={(e) => {
        if (!onPointerOut) return
        e.stopPropagation()
        onPointerOut()
      }}
    >
      {/* DIMM dark PCB card */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.075, height, length]} />
        <meshPhysicalMaterial
          color={theme.chip}
          roughness={0.34}
          metalness={0.22}
          clearcoat={0.45}
          clearcoatRoughness={0.3}
          emissive={theme.copper}
          emissiveIntensity={active ? 0.3 : 0}
        />
      </mesh>

      {/* Top heatspreader trim bar */}
      <mesh position={[0, height + 0.025, 0]} castShadow>
        <boxGeometry args={[0.11, 0.055, length * 0.99]} />
        <meshStandardMaterial
          color={active ? theme.copper : METALS.aluminumDark}
          metalness={0.84}
          roughness={0.24}
          bumpMap={metalTex?.bumpMap ?? null}
          bumpScale={0.008}
          roughnessMap={metalTex?.roughnessMap ?? null}
          emissive={theme.copper}
          emissiveIntensity={active ? 0.55 : 0}
        />
      </mesh>

      {/* Gold edge connector fingers (two keyed segments) */}
      <mesh position={[0, 0.05, -length * 0.255]}>
        <boxGeometry args={[0.082, 0.1, length * 0.42]} />
        <meshStandardMaterial color={METALS.gold} metalness={0.94} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.05, length * 0.24]}>
        <boxGeometry args={[0.082, 0.1, length * 0.44]} />
        <meshStandardMaterial color={METALS.gold} metalness={0.94} roughness={0.18} />
      </mesh>

      {/* 8 DRAM ICs on both faces */}
      {icPositions.map((z, idx) => (
        <mesh key={idx} position={[0, height * 0.56, z]} castShadow>
          <boxGeometry args={[0.125, height * 0.48, length * 0.078]} />
          <meshStandardMaterial
            color={theme.chipEdge}
            roughness={0.5}
            metalness={0.18}
            bumpMap={epoxyTex?.bumpMap ?? null}
            bumpScale={0.006}
            roughnessMap={epoxyTex?.roughnessMap ?? null}
          />
        </mesh>
      ))}

      {/* Central DDR5 PMIC */}
      <mesh position={[0, height * 0.42, 0]}>
        <boxGeometry args={[0.12, 0.18, 0.18]} />
        <meshStandardMaterial color={METALS.aluminum} roughness={0.3} metalness={0.7} />
      </mesh>

      <SilkLabel
        position={[0, height + 0.058, 0]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        fontSize={0.11}
        color={theme.chipInk}
      >
        {label}
      </SilkLabel>
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Extruded aluminum heatsink                                                 */
/* -------------------------------------------------------------------------- */

export function Heatsink({
  width,
  height,
  depth,
  fins = 9,
  position = [0, 0, 0],
  active = false,
  copperColor = METALS.copper,
}: {
  width: number
  height: number
  depth: number
  fins?: number
  position?: Vec3
  active?: boolean
  copperColor?: string
}) {
  const metalTex = useMemo(() => getBrushedMetalTextures(), [])
  const finOffsets = useMemo(() => {
    const arr: number[] = []
    for (let i = 0; i < fins; i++) {
      arr.push(-depth / 2 + (i / Math.max(1, fins - 1)) * depth)
    }
    return arr
  }, [depth, fins])

  return (
    <group position={[position[0], position[1], position[2]]}>
      {/* Baseplate */}
      <mesh position={[0, height * 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height * 0.28, depth]} />
        <meshStandardMaterial
          color={METALS.aluminumDark}
          metalness={0.86}
          roughness={0.3}
          bumpMap={metalTex?.bumpMap ?? null}
          bumpScale={0.008}
          emissive={copperColor}
          emissiveIntensity={active ? 0.35 : 0}
        />
      </mesh>
      {/* Fins */}
      {finOffsets.map((z, idx) => (
        <mesh key={idx} position={[0, height * 0.56, z]} castShadow receiveShadow>
          <boxGeometry args={[width, height * 0.72, Math.max(0.03, (depth / fins) * 0.44)]} />
          <meshStandardMaterial
            color={METALS.aluminum}
            metalness={0.9}
            roughness={0.22}
            bumpMap={metalTex?.bumpMap ?? null}
            bumpScale={0.008}
            roughnessMap={metalTex?.roughnessMap ?? null}
            emissive={copperColor}
            emissiveIntensity={active ? 0.25 : 0}
          />
        </mesh>
      ))}
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Instanced SMD passive components (MLCC ceramic capacitors)                 */
/* -------------------------------------------------------------------------- */

export interface SmdSpec {
  position: Vec3
  rotationY?: number
  scale?: number
}

export function SmdArray({ items }: { items: readonly SmdSpec[] }) {
  const bodyRef = useRef<THREE.InstancedMesh | null>(null)
  const capARef = useRef<THREE.InstancedMesh | null>(null)
  const capBRef = useRef<THREE.InstancedMesh | null>(null)

  useEffect(() => {
    const body = bodyRef.current
    const capA = capARef.current
    const capB = capBRef.current
    if (!body || !capA || !capB) return
    const dummy = new THREE.Object3D()

    items.forEach((item, idx) => {
      const s = item.scale ?? 1
      const ry = item.rotationY ?? 0
      const dx = Math.cos(ry) * 0.048 * s
      const dz = -Math.sin(ry) * 0.048 * s

      dummy.position.set(item.position[0], item.position[1] + 0.025 * s, item.position[2])
      dummy.rotation.set(0, ry, 0)
      dummy.scale.set(0.075 * s, 0.05 * s, 0.055 * s)
      dummy.updateMatrix()
      body.setMatrixAt(idx, dummy.matrix)

      dummy.position.set(item.position[0] - dx, item.position[1] + 0.025 * s, item.position[2] - dz)
      dummy.scale.set(0.028 * s, 0.052 * s, 0.058 * s)
      dummy.updateMatrix()
      capA.setMatrixAt(idx, dummy.matrix)

      dummy.position.set(item.position[0] + dx, item.position[1] + 0.025 * s, item.position[2] + dz)
      dummy.updateMatrix()
      capB.setMatrixAt(idx, dummy.matrix)
    })

    body.instanceMatrix.needsUpdate = true
    capA.instanceMatrix.needsUpdate = true
    capB.instanceMatrix.needsUpdate = true
  }, [items])

  if (items.length === 0) return null

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, items.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={METALS.ceramic} roughness={0.55} metalness={0.1} />
      </instancedMesh>
      <instancedMesh ref={capARef} args={[undefined, undefined, items.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={METALS.solder} roughness={0.22} metalness={0.9} />
      </instancedMesh>
      <instancedMesh ref={capBRef} args={[undefined, undefined, items.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={METALS.solder} roughness={0.22} metalness={0.9} />
      </instancedMesh>
    </group>
  )
}
