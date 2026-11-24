import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneProps } from '../SceneSlot'
import {
  ChipPackage,
  DimmModule,
  METALS,
  PcbBoard,
  SceneShell,
  SilkLabel,
  SmdArray,
  TraceBus,
  type SceneStep,
  type SceneTheme,
  type SmdSpec,
} from './kit'
import { DieTile, StatusLed } from './kit/verticalLink'

const BOARD_W = 10.6
const BOARD_D = 6.4
const BOARD_T = 0.16
const TOP_Y = BOARD_T / 2

const STEPS: readonly SceneStep[] = [
  {
    id: 'prep-ring',
    title: 'Driver prepares a DMA descriptor in RAM',
    caption:
      'The CPU allocates a receive buffer in system RAM and writes a 16-byte descriptor (IOVA address, byte count, ownership bit) into the shared ring buffer before handing it off.',
    camera: [-3.8, 4.4, 5.4],
    target: [-2.6, 0.45, 0.35],
    metric: '16 B descriptor · IOVA mapped',
    durationMs: 5400,
  },
  {
    id: 'bar-doorbell',
    title: 'CPU writes one BAR0 MMIO doorbell TLP',
    caption:
      'Instead of copying payload data itself, the CPU sends a single 4-byte posted Memory Write TLP down the PCIe TX lanes to the device BAR0 doorbell register to signal queued work.',
    camera: [1.4, 4.1, 5.8],
    target: [1.35, 0.45, -0.3],
    metric: '4 B MMIO write · posted TLP',
    durationMs: 5400,
  },
  {
    id: 'fetch-desc',
    title: 'Device reads descriptor through the IOMMU',
    caption:
      'The endpoint DMA engine issues a Memory Read TLP upstream over PCIe RX lanes. The Root Complex IOMMU checks device permissions, translates the IOVA, and returns a Completion TLP.',
    camera: [0.0, 5.2, 6.9],
    target: [0.1, 0.45, 0.0],
    metric: 'Read TLP → IOMMU → Completion',
    durationMs: 5600,
  },
  {
    id: 'dma-burst',
    title: 'DMA streams bulk payload directly into DRAM',
    caption:
      'Bypassing the CPU cores completely, the device pipelines Memory Write TLPs across all PCIe lanes through the Root Complex straight into the RAM receive buffer at multi-GB/s speed.',
    camera: [-0.8, 4.8, 6.8],
    target: [-0.3, 0.5, 0.65],
    metric: 'PCIe Gen4 x4 · ~7.88 GB/s raw',
    durationMs: 5800,
  },
  {
    id: 'completion-entry',
    title: 'DMA publishes a completion record in RAM',
    caption:
      'Once the final payload TLP is ordered in memory, the device writes a completion entry (received length and status flags) to the completion ring so software knows how much arrived.',
    camera: [-3.2, 3.8, 5.1],
    target: [-2.1, 0.35, 1.35],
    metric: 'Completion ring · ordered write',
    durationMs: 5400,
  },
  {
    id: 'msix-irq',
    title: 'MSI-X write interrupts the target CPU core',
    caption:
      'Rather than asserting a shared legacy IRQ wire, the device issues an MSI-X Memory Write TLP to the platform Local APIC address, vectoring directly to Core 2 to wake the driver.',
    camera: [-2.6, 4.2, 5.6],
    target: [-2.1, 0.45, -1.15],
    metric: 'MSI-X vector · per-queue core',
    durationMs: 5800,
  },
] as const

const BUFFER_CELLS = 16 // 4 × 4 DMA payload chunks in DRAM

function PcieDmaWorld({
  stepIndex,
  theme,
  playing,
  reducedMotion,
}: {
  stepIndex: number
  theme: SceneTheme
  playing: boolean
  reducedMotion: boolean
}) {
  const bufMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const ringMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const cEmpty = useMemo(() => new THREE.Color(), [])
  const cActive = useMemo(() => new THREE.Color(), [])
  const cFilled = useMemo(() => new THREE.Color(), [])
  const cDone = useMemo(() => new THREE.Color(), [])
  const tempColor = useMemo(() => new THREE.Color(), [])

  const smds = useMemo<SmdSpec[]>(() => {
    const arr: SmdSpec[] = []
    for (let i = 0; i < 8; i++) {
      arr.push({ position: [-0.4 + i * 0.34, TOP_Y, -2.55], rotationY: 0, scale: 0.95 })
      arr.push({ position: [-0.4 + i * 0.34, TOP_Y, 2.55], rotationY: 0, scale: 0.95 })
    }
    return arr
  }, [])

  useFrame((state) => {
    const t = reducedMotion || !playing ? 0.65 : state.clock.elapsedTime
    const wave = 0.5 + 0.5 * Math.sin(t * 5.0)
    const fillCursor = reducedMotion ? 12 : Math.floor((t * 7) % (BUFFER_CELLS + 2))

    cEmpty.set(theme.chipEdge)
    cActive.set(theme.copperBright)
    cFilled.set(theme.copper)
    cDone.set(theme.tin)

    // 8-slot Descriptor & Completion Ring in RAM
    const ringMesh = ringMeshRef.current
    if (ringMesh) {
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2
        const rx = -2.45 + Math.cos(angle) * 0.52
        const rz = 1.65 + Math.sin(angle) * 0.52
        let scaleY = 1
        tempColor.copy(cEmpty)

        if (i === 0 && stepIndex >= 0) {
          tempColor.copy(stepIndex === 0 ? cActive : cDone)
          scaleY = stepIndex === 0 ? 1.45 + 0.25 * wave : 1.15
        } else if (i === 1 && stepIndex >= 2) {
          tempColor.copy(stepIndex === 2 ? cActive : cDone)
          scaleY = stepIndex === 2 ? 1.35 : 1.1
        } else if (i === 4 && stepIndex >= 4) {
          // Completion entry written at step 4
          tempColor.lerpColors(cFilled, cActive, stepIndex === 4 ? 0.5 + 0.5 * wave : 0.2)
          scaleY = stepIndex === 4 ? 1.55 : 1.25
        }

        dummy.position.set(rx, TOP_Y + 0.14, rz)
        dummy.rotation.set(0, -angle, 0)
        dummy.scale.set(1, scaleY, 1)
        dummy.updateMatrix()
        ringMesh.setMatrixAt(i, dummy.matrix)
        ringMesh.setColorAt(i, tempColor)
      }
      ringMesh.instanceMatrix.needsUpdate = true
      if (ringMesh.instanceColor) ringMesh.instanceColor.needsUpdate = true
    }

    // 4×4 DMA Payload Buffer blocks filling up during Step 3
    const bufMesh = bufMeshRef.current
    if (bufMesh) {
      for (let i = 0; i < BUFFER_CELLS; i++) {
        const row = Math.floor(i / 4)
        const col = i % 4
        const bx = -1.1 + col * 0.24
        const bz = 1.28 + row * 0.24
        let scaleY = 0.7
        tempColor.copy(cEmpty)

        if (stepIndex === 3) {
          if (i < fillCursor) {
            tempColor.copy(cFilled)
            scaleY = 1.3
          } else if (i === fillCursor) {
            tempColor.copy(cActive)
            scaleY = 1.65
          }
        } else if (stepIndex >= 4) {
          tempColor.copy(cDone)
          scaleY = 1.25
        }

        dummy.position.set(bx, TOP_Y + 0.13, bz)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, scaleY, 1)
        dummy.updateMatrix()
        bufMesh.setMatrixAt(i, dummy.matrix)
        bufMesh.setColorAt(i, tempColor)
      }
      bufMesh.instanceMatrix.needsUpdate = true
      if (bufMesh.instanceColor) bufMesh.instanceColor.needsUpdate = true
    }
  })

  const cpuRamActive = stepIndex === 0 || stepIndex === 2 || stepIndex === 3 || stepIndex === 4
  const pcieTxActive = stepIndex === 1 || stepIndex === 2
  const pcieRxActive = stepIndex === 2 || stepIndex === 3 || stepIndex === 4 || stepIndex === 5
  const iommuActive = stepIndex === 2 || stepIndex === 3 || stepIndex === 4 || stepIndex === 5

  return (
    <group>
      {/* Motherboard PCB Section */}
      <PcbBoard
        width={BOARD_W}
        depth={BOARD_D}
        thickness={BOARD_T}
        theme={theme}
        designator="PCIE GEN4 X4 · IOMMU · DMA PATH"
      />
      <SmdArray items={smds} />

      {/* ---------------- CPU + Root Complex + IOMMU ---------------- */}
      <group position={[-2.95, 0, -1.35]}>
        <ChipPackage
          width={2.45}
          height={0.22}
          depth={2.15}
          position={[0, TOP_Y + 0.11, 0]}
          theme={theme}
          pins="bga"
          designator="U1 CPU"
          active={stepIndex === 0 || stepIndex === 1 || stepIndex === 5}
        />
        {/* CPU Core 2 + LAPIC tile (stays idle during DMA step 3!) */}
        <DieTile
          width={1.0}
          height={0.1}
          depth={0.82}
          position={[-0.55, TOP_Y + 0.27, -0.45]}
          theme={theme}
          label="CORE 2"
          sublabel={stepIndex === 3 ? 'IDLE / OTHER' : stepIndex === 5 ? 'IRQ VEC' : 'DRIVER'}
          active={stepIndex === 0 || stepIndex === 1 || stepIndex === 5}
        />
        {/* LAPIC MSI-X Receiver */}
        <DieTile
          width={1.0}
          height={0.1}
          depth={0.82}
          position={[-0.55, TOP_Y + 0.27, 0.5]}
          theme={theme}
          label="LAPIC"
          sublabel="MSI-X"
          active={stepIndex === 5}
          accentColor={stepIndex === 5 ? theme.led : theme.copperBright}
        />
        {/* Integrated Root Complex + IOMMU */}
        <DieTile
          width={1.05}
          height={0.12}
          depth={1.78}
          position={[0.58, TOP_Y + 0.28, 0.02]}
          theme={theme}
          label="ROOT"
          sublabel="IOMMU"
          active={iommuActive || stepIndex === 1}
        />
        <StatusLed
          position={[-1.45, TOP_Y, -0.85]}
          color={theme.led}
          offColor={theme.chipEdge}
          active={stepIndex === 5}
          pulse
          playing={playing}
          reducedMotion={reducedMotion}
          label="MSI-X"
          labelColor={theme.silkDim}
        />
      </group>

      {/* ---------------- DDR5 Memory & DMA Ring / Buffer ---------------- */}
      <group>
        <DimmModule
          position={[-4.25, TOP_Y + 0.08, 1.35]}
          length={2.55}
          height={0.74}
          theme={theme}
          label="DDR5 RAM"
          active={cpuRamActive}
        />
        <DimmModule
          position={[-3.75, TOP_Y + 0.08, 1.35]}
          length={2.55}
          height={0.74}
          theme={theme}
          label="DMA POOL"
          active={stepIndex === 3 || stepIndex === 4}
        />

        {/* Raised Memory View Slab for Descriptor Ring & Payload Buffer */}
        <mesh position={[-1.7, TOP_Y + 0.04, 1.65]}>
          <boxGeometry args={[3.1, 0.08, 1.65]} />
          <meshStandardMaterial color={theme.chip} roughness={0.44} metalness={0.2} />
        </mesh>
        <SilkLabel position={[-2.45, TOP_Y + 0.09, 2.32]} fontSize={0.11} color={theme.silkDim}>
          DESCRIPTOR RING
        </SilkLabel>
        <SilkLabel position={[-0.75, TOP_Y + 0.09, 2.32]} fontSize={0.11} color={theme.silkDim}>
          DMA BUFFER
        </SilkLabel>

        <instancedMesh ref={ringMeshRef} args={[undefined, undefined, 8]}>
          <boxGeometry args={[0.18, 0.14, 0.14]} />
          <meshStandardMaterial roughness={0.28} metalness={0.48} />
        </instancedMesh>
        <instancedMesh ref={bufMeshRef} args={[undefined, undefined, BUFFER_CELLS]}>
          <boxGeometry args={[0.18, 0.14, 0.18]} />
          <meshStandardMaterial roughness={0.28} metalness={0.48} />
        </instancedMesh>
      </group>

      {/* Root Complex <-> DRAM Memory Channel */}
      <TraceBus
        points={[
          [-2.35, TOP_Y, -0.22],
          [-2.35, TOP_Y, 0.35],
          [-1.75, TOP_Y, 0.85],
        ]}
        lanes={4}
        laneSpacing={0.12}
        width={0.036}
        active={cpuRamActive}
        reverse={stepIndex === 2}
        packets={3}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* ---------------- PCIe Gen4 x4 Differential Lanes ---------------- */}
      {/* Downstream TX Bus (Root Complex -> Endpoint: Doorbell & Completions) */}
      <TraceBus
        points={[
          [-1.7, TOP_Y, -1.75],
          [-0.4, TOP_Y, -1.75],
          [0.35, TOP_Y, -1.1],
          [2.05, TOP_Y, -1.1],
        ]}
        lanes={4}
        laneSpacing={0.11}
        width={0.036}
        active={pcieTxActive}
        packets={stepIndex === 1 ? 2 : 3}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <SilkLabel position={[0.85, TOP_Y + 0.01, -1.48]} fontSize={0.115} color={theme.silkDim}>
        PCIE TX (DOWNSTREAM)
      </SilkLabel>

      {/* Upstream RX Bus (Endpoint -> Root Complex: Read TLP, Bulk DMA, MSI-X) */}
      <TraceBus
        points={[
          [2.05, TOP_Y, 0.35],
          [0.35, TOP_Y, 0.35],
          [-0.4, TOP_Y, -0.85],
          [-1.7, TOP_Y, -0.85],
        ]}
        lanes={4}
        laneSpacing={0.12}
        width={0.04}
        active={pcieRxActive}
        packets={stepIndex === 3 ? 5 : 2}
        speed={stepIndex === 3 ? 0.85 : 0.58}
        color={theme.copper}
        packetColor={stepIndex === 5 ? theme.led : theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <SilkLabel position={[0.95, TOP_Y + 0.01, 0.78]} fontSize={0.115} color={theme.silkDim}>
        PCIE RX (DMA + MSI-X)
      </SilkLabel>

      {/* ---------------- PCIe Slot & Endpoint Card (NVMe / NIC) ---------------- */}
      <group position={[3.35, 0, -0.35]}>
        {/* Steel-reinforced PCIe x4/x16 connector */}
        <mesh position={[-1.22, TOP_Y + 0.14, 0]}>
          <boxGeometry args={[0.26, 0.28, 3.25]} />
          <meshStandardMaterial color={METALS.aluminum} metalness={0.82} roughness={0.28} />
        </mesh>

        {/* Gold edge connector fingers entering slot */}
        <mesh position={[-1.08, TOP_Y + 0.22, 0]}>
          <boxGeometry args={[0.16, 0.14, 2.95]} />
          <meshStandardMaterial color={METALS.gold} metalness={0.92} roughness={0.2} />
        </mesh>

        {/* Raised Endpoint Card PCB */}
        <mesh position={[0.18, TOP_Y + 0.22, 0]}>
          <boxGeometry args={[2.35, 0.1, 3.45]} />
          <meshPhysicalMaterial
            color={theme.chip}
            roughness={0.36}
            metalness={0.22}
            clearcoat={0.35}
          />
        </mesh>

        {/* BAR0 MMIO Doorbell Register Block */}
        <DieTile
          width={1.72}
          height={0.14}
          depth={0.78}
          position={[0.18, TOP_Y + 0.34, -0.95]}
          theme={theme}
          label="BAR0 DOORBELL"
          sublabel="MMIO 0x9000_0024"
          active={stepIndex === 1}
        />

        {/* Endpoint DMA Engine Controller */}
        <ChipPackage
          width={1.55}
          height={0.2}
          depth={1.35}
          position={[0.18, TOP_Y + 0.37, 0.45]}
          theme={theme}
          ihs
          pins="qfp"
          label="DMA ENGINE"
          designator="U3 NIC"
          active={stepIndex >= 2 && stepIndex <= 5}
        />

        {/* Rear metal I/O bracket on right edge of card */}
        <mesh position={[1.38, TOP_Y + 0.42, 0]}>
          <boxGeometry args={[0.08, 0.72, 3.5]} />
          <meshStandardMaterial color={METALS.aluminum} metalness={0.86} roughness={0.25} />
        </mesh>

        <SilkLabel position={[0.18, TOP_Y + 0.28, 1.52]} fontSize={0.12} color={theme.silkDim}>
          PCIE ENDPOINT (03:00.0)
        </SilkLabel>
      </group>
    </group>
  )
}

export default function PcieDmaScene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="PCIe lanes, DMA burst, and MSI-X interrupt"
      ariaLabel="Interactive 3D motherboard showing a PCIe endpoint performing Direct Memory Access into DDR5 RAM via the Root Complex and IOMMU, then signalling a CPU core with an MSI-X interrupt"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={38}
      minDistance={3.2}
      maxDistance={17}
      shadowScale={14}
      renderScene={({ stepIndex, theme, playing, reducedMotion }) => (
        <PcieDmaWorld
          stepIndex={stepIndex}
          theme={theme}
          playing={playing}
          reducedMotion={reducedMotion}
        />
      )}
    />
  )
}
