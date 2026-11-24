import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  ChipPackage,
  DimmModule,
  Heatsink,
  PcbBoard,
  SilkLabel,
  SmdArray,
  TraceBus,
  type SmdSpec,
} from './hardware'
import { METALS, type SceneTheme } from './tokens'
import type { Vec3 } from './CameraRig'

export type BoardComponentId =
  | 'cpu'
  | 'vrm'
  | 'ram'
  | 'gpu'
  | 'ssd'
  | 'chipset'
  | 'io'

export type BoardBusId =
  | 'vrm-cpu'
  | 'cpu-ram'
  | 'cpu-gpu'
  | 'cpu-ssd'
  | 'cpu-chipset'
  | 'chipset-io'

export interface MotherboardAssemblyProps {
  theme: SceneTheme
  /** 0 = seated on PCB, 1 = exploded upward to show sockets & pins. */
  explode?: number
  activeComponents?: readonly BoardComponentId[]
  activeBuses?: readonly BoardBusId[]
  reverseBuses?: readonly BoardBusId[]
  hoveredComponent?: BoardComponentId | null
  selectedComponent?: BoardComponentId | null
  reducedMotion?: boolean
  playing?: boolean
  onHover?: (id: BoardComponentId | null) => void
  onSelect?: (id: BoardComponentId) => void
}

const BOARD_W = 10.6
const BOARD_D = 8.4
const BOARD_T = 0.16
const TOP_Y = BOARD_T / 2

// 45-degree routed copper bus polylines on motherboard surface
const BUS_PATHS: Record<BoardBusId, readonly Vec3[]> = {
  'vrm-cpu': [
    [-2.85, TOP_Y, -1.6],
    [-2.05, TOP_Y, -1.6],
    [-1.4, TOP_Y, -1.3],
  ],
  'cpu-ram': [
    [0.05, TOP_Y, -1.2],
    [1.15, TOP_Y, -1.2],
    [1.65, TOP_Y, -1.6],
    [2.35, TOP_Y, -1.6],
  ],
  'cpu-gpu': [
    [-0.75, TOP_Y, -0.35],
    [-0.75, TOP_Y, 0.35],
    [-1.25, TOP_Y, 0.85],
    [-1.25, TOP_Y, 1.4],
  ],
  'cpu-ssd': [
    [-0.1, TOP_Y, -0.35],
    [-0.1, TOP_Y, 0.25],
    [0.25, TOP_Y, 0.58],
    [1.15, TOP_Y, 0.58],
  ],
  'cpu-chipset': [
    [0.45, TOP_Y, -0.55],
    [1.35, TOP_Y, 0.35],
    [1.35, TOP_Y, 2.05],
    [2.05, TOP_Y, 2.55],
    [2.85, TOP_Y, 2.55],
  ],
  'chipset-io': [
    [2.55, TOP_Y, 2.95],
    [1.3, TOP_Y, 3.35],
    [-3.15, TOP_Y, 3.35],
    [-4.35, TOP_Y, 2.15],
    [-4.35, TOP_Y, -0.2],
  ],
}

/**
 * Full-detail procedural ATX motherboard shared by the stepped `motherboard` scene
 * and the interactive `/coa/explore` page.
 */
export function MotherboardAssembly({
  theme,
  explode = 0,
  activeComponents = [],
  activeBuses = [],
  reverseBuses = [],
  hoveredComponent = null,
  selectedComponent = null,
  reducedMotion = false,
  playing = true,
  onHover,
  onSelect,
}: MotherboardAssemblyProps) {
  const liftRef = useRef(explode)
  const cpuGroupRef = useRef<THREE.Group | null>(null)
  const ramGroupRef = useRef<THREE.Group | null>(null)
  const gpuGroupRef = useRef<THREE.Group | null>(null)
  const ssdGroupRef = useRef<THREE.Group | null>(null)
  const pchSinkRef = useRef<THREE.Group | null>(null)

  const isHighlighted = (id: BoardComponentId) =>
    activeComponents.includes(id) || hoveredComponent === id || selectedComponent === id

  const isBusActive = (id: BoardBusId) => activeBuses.includes(id)
  const isBusReversed = (id: BoardBusId) => reverseBuses.includes(id)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    if (reducedMotion) {
      liftRef.current = explode
    } else {
      liftRef.current += (explode - liftRef.current) * (1 - Math.exp(-6.5 * dt))
    }
    const e = liftRef.current
    if (cpuGroupRef.current) cpuGroupRef.current.position.y = e * 0.95
    if (ramGroupRef.current) ramGroupRef.current.position.y = e * 0.72
    if (gpuGroupRef.current) gpuGroupRef.current.position.y = e * 0.85
    if (ssdGroupRef.current) ssdGroupRef.current.position.y = e * 0.55
    if (pchSinkRef.current) pchSinkRef.current.position.y = e * 0.45
  })

  // Instanced gold LGA contact pins inside CPU socket
  const lgaRef = useRef<THREE.InstancedMesh | null>(null)
  const lgaCount = 64
  useEffect(() => {
    const mesh = lgaRef.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    let idx = 0
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        dummy.position.set(-0.78 + c * 0.22, TOP_Y + 0.085, -2.02 + r * 0.22)
        dummy.scale.set(0.08, 0.02, 0.08)
        dummy.updateMatrix()
        mesh.setMatrixAt(idx++, dummy.matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [])

  // Populated SMD capacitors around VRM, RAM, and PCIe traces
  const smds = useMemo<SmdSpec[]>(() => {
    const list: SmdSpec[] = []
    for (let i = 0; i < 8; i++) {
      list.push({ position: [-2.2, TOP_Y, -2.55 + i * 0.32], rotationY: 0, scale: 1.1 })
      list.push({ position: [1.6, TOP_Y, -2.75 + i * 0.34], rotationY: Math.PI / 2, scale: 0.95 })
    }
    for (let i = 0; i < 10; i++) {
      list.push({ position: [-2.9 + i * 0.36, TOP_Y, 2.25], rotationY: 0, scale: 0.95 })
    }
    for (let i = 0; i < 6; i++) {
      list.push({ position: [1.9 + i * 0.32, TOP_Y, 1.35], rotationY: Math.PI / 2, scale: 0.9 })
    }
    return list
  }, [])

  const bindHover = (id: BoardComponentId) => ({
    onPointerOver: () => onHover?.(id),
    onPointerOut: () => onHover?.(null),
    onClick: () => onSelect?.(id),
  })

  return (
    <group>
      {/* Main ATX blue soldermask PCB */}
      <PcbBoard
        width={BOARD_W}
        depth={BOARD_D}
        thickness={BOARD_T}
        theme={theme}
        designator="TRACEWISE ATX-REV4  10-LAYER FR4"
      />

      {/* Brass mounting standoffs beneath corners */}
      {[
        [-BOARD_W / 2 + 0.34, -0.22, -BOARD_D / 2 + 0.34],
        [BOARD_W / 2 - 0.34, -0.22, -BOARD_D / 2 + 0.34],
        [-BOARD_W / 2 + 0.34, -0.22, BOARD_D / 2 - 0.34],
        [BOARD_W / 2 - 0.34, -0.22, BOARD_D / 2 - 0.34],
      ].map((pos, i) => (
        <mesh key={i} position={[pos[0], pos[1], pos[2]]}>
          <cylinderGeometry args={[0.12, 0.12, 0.28, 6]} />
          <meshStandardMaterial color={METALS.goldDim} metalness={0.85} roughness={0.32} />
        </mesh>
      ))}

      {/* Populated SMD MLCCs */}
      <SmdArray items={smds} />

      {/* ---------------- Copper Buses with travelling packets ---------------- */}
      <TraceBus
        points={BUS_PATHS['vrm-cpu']}
        lanes={4}
        laneSpacing={0.14}
        width={0.075}
        active={isBusActive('vrm-cpu')}
        reverse={isBusReversed('vrm-cpu')}
        packets={2}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_PATHS['cpu-ram']}
        lanes={6}
        laneSpacing={0.095}
        width={0.036}
        active={isBusActive('cpu-ram')}
        reverse={isBusReversed('cpu-ram')}
        packets={3}
        speed={0.58}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_PATHS['cpu-gpu']}
        lanes={6}
        laneSpacing={0.09}
        width={0.038}
        active={isBusActive('cpu-gpu')}
        reverse={isBusReversed('cpu-gpu')}
        packets={3}
        speed={0.62}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_PATHS['cpu-ssd']}
        lanes={4}
        laneSpacing={0.08}
        width={0.032}
        active={isBusActive('cpu-ssd')}
        reverse={isBusReversed('cpu-ssd')}
        packets={3}
        speed={0.55}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_PATHS['cpu-chipset']}
        lanes={4}
        laneSpacing={0.085}
        width={0.034}
        active={isBusActive('cpu-chipset')}
        reverse={isBusReversed('cpu-chipset')}
        packets={3}
        speed={0.48}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_PATHS['chipset-io']}
        lanes={3}
        laneSpacing={0.095}
        width={0.03}
        active={isBusActive('chipset-io')}
        reverse={isBusReversed('chipset-io')}
        packets={3}
        speed={0.44}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* ---------------- 1. LGA CPU Socket & Processor ---------------- */}
      <group>
        {/* Fixed socket bed & metal retention frame */}
        <mesh position={[-0.45, TOP_Y + 0.04, -1.25]}>
          <boxGeometry args={[2.1, 0.08, 2.1]} />
          <meshStandardMaterial color={theme.chip} roughness={0.5} metalness={0.2} />
        </mesh>
        <mesh position={[-0.45, TOP_Y + 0.085, -1.25]}>
          <boxGeometry args={[2.22, 0.025, 2.22]} />
          <meshStandardMaterial color={METALS.aluminum} metalness={0.85} roughness={0.3} />
        </mesh>
        {/* Instanced gold LGA pad array visible when exploded */}
        <instancedMesh ref={lgaRef} args={[undefined, undefined, lgaCount]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={METALS.gold} metalness={0.92} roughness={0.2} />
        </instancedMesh>

        {/* Explodable CPU package */}
        <group ref={cpuGroupRef}>
          {/* Organic substrate */}
          <mesh position={[-0.45, TOP_Y + 0.14, -1.25]}>
            <boxGeometry args={[1.86, 0.06, 1.86]} />
            <meshStandardMaterial color={METALS.substrate} roughness={0.36} metalness={0.2} />
          </mesh>
          <ChipPackage
            width={1.74}
            height={0.14}
            depth={1.74}
            position={[-0.45, TOP_Y + 0.24, -1.25]}
            theme={theme}
            ihs
            label="CPU"
            designator="U1 LGA"
            active={isHighlighted('cpu')}
            {...bindHover('cpu')}
          />
        </group>
      </group>

      {/* ---------------- 2. VRM Power Delivery ---------------- */}
      <group
        onClick={(e) => {
          if (!onSelect) return
          e.stopPropagation()
          onSelect('vrm')
        }}
        onPointerOver={(e) => {
          if (!onHover) return
          e.stopPropagation()
          onHover('vrm')
        }}
        onPointerOut={(e) => {
          if (!onHover) return
          e.stopPropagation()
          onHover(null)
        }}
      >
        {/* Aluminum VRM heatsink */}
        <Heatsink
          width={0.62}
          height={0.78}
          depth={3.1}
          fins={12}
          position={[-3.38, TOP_Y, -1.55]}
          active={isHighlighted('vrm')}
          copperColor={theme.copper}
        />
        {/* 7 Ferrite chokes */}
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={`choke-${i}`} position={[-2.62, TOP_Y + 0.16, -2.75 + i * 0.42]}>
            <boxGeometry args={[0.32, 0.3, 0.32]} />
            <meshStandardMaterial
              color={theme.chip}
              roughness={0.55}
              metalness={0.28}
              emissive={theme.copper}
              emissiveIntensity={isHighlighted('vrm') ? 0.35 : 0}
            />
          </mesh>
        ))}
        {/* Solid polymer capacitors */}
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={`cap-${i}`} position={[-2.18, TOP_Y + 0.17, -2.55 + i * 0.42]}>
            <cylinderGeometry args={[0.11, 0.11, 0.32, 16]} />
            <meshStandardMaterial color={METALS.aluminum} metalness={0.85} roughness={0.22} />
          </mesh>
        ))}
        {/* 8-pin EPS 12V power header */}
        <mesh position={[-3.45, TOP_Y + 0.24, -3.55]}>
          <boxGeometry args={[0.88, 0.46, 0.42]} />
          <meshStandardMaterial color={theme.chip} roughness={0.48} />
        </mesh>
        <SilkLabel position={[-2.95, TOP_Y + 0.008, -3.55]} fontSize={0.13} color={theme.silkDim}>
          VRM 12V
        </SilkLabel>
      </group>

      {/* ---------------- 3. DDR5 DIMM Slots & Modules ---------------- */}
      <group>
        {/* 4 DIMM slots on board */}
        {[2.2, 2.55, 2.9, 3.25].map((x, idx) => (
          <mesh key={`slot-${idx}`} position={[x, TOP_Y + 0.08, -1.45]}>
            <boxGeometry args={[0.14, 0.16, 3.2]} />
            <meshStandardMaterial color={idx % 2 === 1 ? theme.chipEdge : theme.chip} roughness={0.5} />
          </mesh>
        ))}
        {/* 2 populated dual-channel sticks (A2 & B2) */}
        <group ref={ramGroupRef}>
          <DimmModule
            position={[2.55, TOP_Y + 0.12, -1.45]}
            length={3.05}
            height={0.82}
            theme={theme}
            label="DDR5 CH-A"
            active={isHighlighted('ram')}
            {...bindHover('ram')}
          />
          <DimmModule
            position={[3.25, TOP_Y + 0.12, -1.45]}
            length={3.05}
            height={0.82}
            theme={theme}
            label="DDR5 CH-B"
            active={isHighlighted('ram')}
            {...bindHover('ram')}
          />
        </group>
        <SilkLabel position={[2.75, TOP_Y + 0.008, -3.35]} fontSize={0.13} color={theme.silkDim}>
          DIMM A1-B2
        </SilkLabel>
      </group>

      {/* ---------------- 4. M.2 NVMe SSD ---------------- */}
      <group>
        {/* M-key connector block */}
        <mesh position={[0.92, TOP_Y + 0.09, 0.58]}>
          <boxGeometry args={[0.24, 0.18, 0.68]} />
          <meshStandardMaterial color={theme.chip} roughness={0.48} />
        </mesh>
        {/* Standoff screw */}
        <mesh position={[3.35, TOP_Y + 0.08, 0.58]}>
          <cylinderGeometry args={[0.07, 0.07, 0.16, 12]} />
          <meshStandardMaterial color={METALS.aluminum} metalness={0.88} roughness={0.22} />
        </mesh>
        <group ref={ssdGroupRef}>
          <group
            position={[2.12, TOP_Y + 0.16, 0.58]}
            onClick={(e) => {
              if (!onSelect) return
              e.stopPropagation()
              onSelect('ssd')
            }}
            onPointerOver={(e) => {
              if (!onHover) return
              e.stopPropagation()
              onHover('ssd')
            }}
            onPointerOut={(e) => {
              if (!onHover) return
              e.stopPropagation()
              onHover(null)
            }}
          >
            {/* M.2 2280 PCB */}
            <mesh>
              <boxGeometry args={[2.35, 0.05, 0.64]} />
              <meshStandardMaterial
                color={theme.chip}
                roughness={0.4}
                emissive={theme.copper}
                emissiveIntensity={isHighlighted('ssd') ? 0.35 : 0}
              />
            </mesh>
            {/* Gold M-key fingers */}
            <mesh position={[-1.14, 0, 0]}>
              <boxGeometry args={[0.1, 0.054, 0.56]} />
              <meshStandardMaterial color={METALS.gold} metalness={0.9} roughness={0.2} />
            </mesh>
            {/* NVMe controller & 2 NAND packages */}
            <ChipPackage
              width={0.44}
              height={0.08}
              depth={0.44}
              position={[-0.72, 0.065, 0]}
              theme={theme}
              ihs
              label="CTRL"
              active={isHighlighted('ssd')}
            />
            <ChipPackage
              width={0.62}
              height={0.07}
              depth={0.48}
              position={[0.02, 0.06, 0]}
              theme={theme}
              label="NAND0"
              active={isHighlighted('ssd')}
            />
            <ChipPackage
              width={0.62}
              height={0.07}
              depth={0.48}
              position={[0.74, 0.06, 0]}
              theme={theme}
              label="NAND1"
              active={isHighlighted('ssd')}
            />
          </group>
        </group>
        <SilkLabel position={[2.1, TOP_Y + 0.008, 1.08]} fontSize={0.12} color={theme.silkDim}>
          M.2 NVME X4
        </SilkLabel>
      </group>

      {/* ---------------- 5. PCIe x16 Slot & Discrete GPU ---------------- */}
      <group>
        {/* Steel-reinforced PCIe x16 slot */}
        <mesh position={[-1.35, TOP_Y + 0.14, 1.65]}>
          <boxGeometry args={[3.2, 0.28, 0.28]} />
          <meshStandardMaterial color={METALS.aluminum} metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[-1.35, TOP_Y + 0.26, 1.65]}>
          <boxGeometry args={[3.06, 0.06, 0.12]} />
          <meshStandardMaterial color={theme.maskSunken} roughness={0.85} />
        </mesh>

        {/* Explodable GPU card */}
        <group ref={gpuGroupRef}>
          <group
            position={[-1.25, TOP_Y + 0.72, 1.65]}
            onClick={(e) => {
              if (!onSelect) return
              e.stopPropagation()
              onSelect('gpu')
            }}
            onPointerOver={(e) => {
              if (!onHover) return
              e.stopPropagation()
              onHover('gpu')
            }}
            onPointerOut={(e) => {
              if (!onHover) return
              e.stopPropagation()
              onHover(null)
            }}
          >
            {/* PCIe gold edge connector */}
            <mesh position={[-0.1, -0.5, 0]}>
              <boxGeometry args={[2.95, 0.18, 0.08]} />
              <meshStandardMaterial color={METALS.gold} metalness={0.92} roughness={0.2} />
            </mesh>
            {/* Shroud & aluminum cooler assembly */}
            <mesh position={[0, 0.16, 0]}>
              <boxGeometry args={[4.4, 1.15, 0.68]} />
              <meshStandardMaterial
                color={theme.chip}
                roughness={0.38}
                metalness={0.26}
                emissive={theme.copper}
                emissiveIntensity={isHighlighted('gpu') ? 0.35 : 0}
              />
            </mesh>
            {/* Top metallic backplate & copper accent strip */}
            <mesh position={[0, 0.76, 0]}>
              <boxGeometry args={[4.42, 0.05, 0.7]} />
              <meshStandardMaterial
                color={METALS.aluminumDark}
                metalness={0.78}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 0.79, 0.26]}>
              <boxGeometry args={[4.1, 0.025, 0.07]} />
              <meshStandardMaterial
                color={theme.copperBright}
                metalness={0.82}
                roughness={0.22}
                emissive={theme.copper}
                emissiveIntensity={isHighlighted('gpu') ? 0.9 : 0.25}
              />
            </mesh>
            {/* Dual cooling fan hubs on front face */}
            {[-1.1, 0.95].map((x, idx) => (
              <group key={idx} position={[x, 0.14, 0.35]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.44, 0.44, 0.05, 24]} />
                  <meshStandardMaterial color={theme.chipEdge} metalness={0.3} roughness={0.5} />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]}>
                  <cylinderGeometry args={[0.14, 0.14, 0.04, 16]} />
                  <meshStandardMaterial color={METALS.aluminum} metalness={0.85} roughness={0.25} />
                </mesh>
              </group>
            ))}
            {/* Copper heatpipe loop peeking out top */}
            <mesh position={[1.45, 0.62, -0.35]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.045, 0.045, 1.3, 12]} />
              <meshStandardMaterial color={METALS.copper} metalness={0.9} roughness={0.22} />
            </mesh>
            <SilkLabel position={[0, 0.8, -0.05]} fontSize={0.22} color={theme.chipInk}>
              GPU PCIE X16
            </SilkLabel>
          </group>
        </group>
      </group>

      {/* ---------------- 6. Platform Controller Hub (Chipset) ---------------- */}
      <group>
        <ChipPackage
          width={1.15}
          height={0.14}
          depth={1.15}
          position={[3.1, TOP_Y + 0.09, 2.5]}
          theme={theme}
          label="PCH"
          designator="U2"
          active={isHighlighted('chipset')}
          {...bindHover('chipset')}
        />
        <group ref={pchSinkRef}>
          <Heatsink
            width={1.5}
            height={0.32}
            depth={1.45}
            fins={7}
            position={[3.1, TOP_Y + 0.17, 2.5]}
            active={isHighlighted('chipset')}
            copperColor={theme.copper}
          />
          <SilkLabel position={[3.1, TOP_Y + 0.51, 2.5]} fontSize={0.16} color={theme.chipInk}>
            CHIPSET
          </SilkLabel>
        </group>
      </group>

      {/* ---------------- 7. Rear I/O Shield & Peripheral Ports ---------------- */}
      <group
        position={[-4.68, TOP_Y + 0.44, -0.85]}
        onClick={(e) => {
          if (!onSelect) return
          e.stopPropagation()
          onSelect('io')
        }}
        onPointerOver={(e) => {
          if (!onHover) return
          e.stopPropagation()
          onHover('io')
        }}
        onPointerOut={(e) => {
          if (!onHover) return
          e.stopPropagation()
          onHover(null)
        }}
      >
        <mesh>
          <boxGeometry args={[0.88, 0.88, 3.85]} />
          <meshStandardMaterial
            color={METALS.aluminum}
            metalness={0.82}
            roughness={0.28}
            emissive={theme.copper}
            emissiveIntensity={isHighlighted('io') ? 0.35 : 0}
          />
        </mesh>
        {/* USB / RJ45 port recesses on outer edge */}
        {[-1.35, -0.65, 0.05, 0.8, 1.4].map((z, idx) => (
          <mesh key={idx} position={[-0.445, 0, z]}>
            <boxGeometry args={[0.03, 0.36, 0.38]} />
            <meshStandardMaterial color={theme.chip} roughness={0.5} />
          </mesh>
        ))}
        <SilkLabel
          position={[0, 0.455, 0]}
          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          fontSize={0.16}
          color={theme.chip}
        >
          REAR I/O USB / NIC
        </SilkLabel>
      </group>
    </group>
  )
}
