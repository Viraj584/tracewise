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
  TraceBus,
  type SceneStep,
  type SceneTheme,
} from './kit'
import { DieTile, SignalConduit, StatusLed } from './kit/verticalLink'

const BOARD_W = 10.2
const BOARD_D = 5.6
const BOARD_T = 0.16
const TOP_Y = BOARD_T / 2
const KERNEL_Y = 1.65
const GATE_Y = 2.45
const USER_Y = 3.15

const STEPS: readonly SceneStep[] = [
  {
    id: 'user-prep',
    title: 'App loads registers and executes syscall',
    caption:
      'In unprivileged Ring 3, PID 412 calls read(fd, buf, 4096). The C library puts syscall number 0 in RAX and arguments in RDI, RSI, and RDX before invoking the SYSCALL instruction.',
    camera: [-3.4, 5.4, 5.8],
    target: [-1.4, 3.1, 0.0],
    metric: 'Ring 3 · RAX = 0 (SYS_read)',
    durationMs: 5400,
  },
  {
    id: 'ring-cross',
    title: 'Hardware elevates CPL 3 → CPL 0 at MSR_LSTAR',
    caption:
      'SYSCALL saves the user return RIP in RCX and flags in R11, switches privilege level to Ring 0, and jumps directly to the kernel entry point configured in MSR_LSTAR—no interrupt controller required.',
    camera: [-4.6, 3.6, 5.2],
    target: [-2.6, 2.35, -0.4],
    metric: 'CPL 3 → 0 · ~100 ns entry',
    durationMs: 5400,
  },
  {
    id: 'vfs-miss',
    title: 'VFS checks page cache and builds block I/O',
    caption:
      'Inside Ring 0, the kernel switches to the kernel stack, checks the open file descriptor, and looks up the requested 4 KiB page in the RAM page cache. On a miss, VFS submits a bio request to the NVMe driver.',
    camera: [0.4, 4.1, 5.6],
    target: [0.2, 1.75, -0.55],
    metric: 'Ring 0 · page cache miss',
    durationMs: 5600,
  },
  {
    id: 'driver-sleep',
    title: 'Driver queues NVMe work and sleeps PID 412',
    caption:
      'The NVMe driver writes a Submission Queue command, rings the SSD doorbell, and marks PID 412 sleeping (uninterruptible). The scheduler immediately puts another runnable thread (PID 508) on the CPU.',
    camera: [2.8, 3.6, 6.2],
    target: [0.9, 1.25, 0.25],
    metric: 'PID 412 sleeps · CPU runs PID 508',
    durationMs: 5800,
  },
  {
    id: 'hw-dma',
    title: 'NVMe SSD DMAs 4 KiB directly into RAM',
    caption:
      'Down on the hardware board, the SSD reads the 4 KiB flash page and DMAs it straight into the kernel page cache in DDR5 RAM over PCIe while the CPU keeps executing other threads.',
    camera: [1.8, 2.2, 5.5],
    target: [1.35, 0.35, 0.0],
    metric: 'NVMe DMA · ~40–100 µs',
    durationMs: 5600,
  },
  {
    id: 'irq-wake',
    title: 'MSI-X interrupt wakes the blocked process',
    caption:
      'The SSD fires an MSI-X interrupt. The kernel IRQ handler reads the Completion Queue, marks the page valid, and places PID 412 back onto the scheduler runqueue as RUNNABLE.',
    camera: [3.2, 3.8, 5.9],
    target: [1.1, 1.55, 0.55],
    metric: 'MSI-X IRQ · PID 412 RUNNABLE',
    durationMs: 5600,
  },
  {
    id: 'sysret',
    title: 'Kernel copies to user buffer and runs sysret',
    caption:
      'Once scheduled back onto the CPU, the kernel copies the 4 KiB safely into the user buffer, writes 4096 into RAX, and executes SYSRET—dropping privilege cleanly back to Ring 3.',
    camera: [-3.8, 5.2, 7.6],
    target: [-0.6, 2.1, 0.0],
    metric: 'copy_to_user · RAX = 4096 · CPL 3',
    durationMs: 5800,
  },
] as const

function SyscallJourneyWorld({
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
  const gateRingRef = useRef<THREE.Mesh | null>(null)
  const bufGridRef = useRef<THREE.InstancedMesh | null>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const cEmpty = useMemo(() => new THREE.Color(), [])
  const cFilled = useMemo(() => new THREE.Color(), [])
  const cActive = useMemo(() => new THREE.Color(), [])
  const tempColor = useMemo(() => new THREE.Color(), [])

  const standoffs: readonly [number, number][] = [
    [-4.6, -2.35],
    [4.6, -2.35],
    [-4.6, 2.35],
    [4.6, 2.35],
  ]

  useFrame((state) => {
    const t = reducedMotion || !playing ? 0.5 : state.clock.elapsedTime
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.2)

    // Pulse the privilege boundary ring on SYSCALL (step 1) and SYSRET (step 6)
    if (gateRingRef.current) {
      const crossing = stepIndex === 1 || stepIndex === 6
      const s = crossing ? 1.0 + 0.14 * pulse : 0.92
      gateRingRef.current.scale.set(s, 1, s)
    }

    // 8 user-space buffer chunks filling up on step 6 (copy_to_user)
    const mesh = bufGridRef.current
    if (mesh) {
      cEmpty.set(theme.chipEdge)
      cFilled.set(theme.tin)
      cActive.set(theme.copperBright)
      for (let i = 0; i < 8; i++) {
        const col = i % 4
        const row = Math.floor(i / 4)
        const bx = 0.1 + (col - 1.5) * 0.28
        const bz = (row - 0.5) * 0.28
        const copied = stepIndex === 6
        tempColor.copy(copied ? cActive : cEmpty)
        if (copied) tempColor.lerpColors(cFilled, cActive, 0.35 + 0.65 * pulse)
        dummy.position.set(bx, USER_Y + 0.13, bz)
        dummy.scale.set(1, copied ? 1.35 : 0.75, 1)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        mesh.setColorAt(i, tempColor)
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  })

  const crossingDown = stepIndex === 1
  const crossingUp = stepIndex === 6
  const pid412State =
    stepIndex === 3 || stepIndex === 4
      ? 'SLEEPING'
      : stepIndex === 5
        ? 'RUNNABLE'
        : stepIndex === 0 || stepIndex === 6
          ? 'RING 3'
          : 'RING 0'

  return (
    <group>
      {/* ==================== LAYER 0: HARDWARE PCB (y = 0) ==================== */}
      <PcbBoard
        width={BOARD_W}
        depth={BOARD_D}
        thickness={BOARD_T}
        theme={theme}
        designator="HARDWARE LAYER · CPU + DDR5 + NVME"
      />

      {/* Brass architectural standoffs supporting Kernel & User layers */}
      {standoffs.map(([sx, sz], idx) => (
        <mesh key={idx} position={[sx, KERNEL_Y / 2 + 0.04, sz]}>
          <cylinderGeometry args={[0.075, 0.075, KERNEL_Y, 8]} />
          <meshStandardMaterial color={METALS.goldDim} metalness={0.86} roughness={0.28} />
        </mesh>
      ))}
      {standoffs.slice(0, 2).map(([sx, sz], idx) => (
        <mesh key={`hi-${idx}`} position={[sx, (KERNEL_Y + USER_Y) / 2, sz * 0.55]}>
          <cylinderGeometry args={[0.055, 0.055, USER_Y - KERNEL_Y, 8]} />
          <meshStandardMaterial color={METALS.aluminum} metalness={0.84} roughness={0.28} />
        </mesh>
      ))}

      {/* CPU Package on Hardware PCB */}
      <ChipPackage
        width={2.05}
        height={0.22}
        depth={1.85}
        position={[-2.9, TOP_Y + 0.11, 0]}
        theme={theme}
        ihs
        pins="bga"
        label={stepIndex >= 1 && stepIndex <= 5 ? 'CPU CPL=0' : 'CPU CPL=3'}
        designator="U1 CORE"
        active={stepIndex !== 4}
      />

      {/* DDR5 RAM / Kernel Page Cache */}
      <DimmModule
        position={[0.1, TOP_Y + 0.1, 0]}
        length={2.75}
        height={0.74}
        theme={theme}
        label="RAM PAGE CACHE"
        active={stepIndex === 2 || stepIndex === 4 || stepIndex === 6}
      />

      {/* NVMe SSD Package */}
      <ChipPackage
        width={1.95}
        height={0.18}
        depth={1.55}
        position={[3.05, TOP_Y + 0.09, 0]}
        theme={theme}
        pins="qfp"
        label="NVME SSD"
        designator="J1 BLOCK"
        active={stepIndex === 3 || stepIndex === 4 || stepIndex === 5}
      />

      {/* Hardware PCIe DMA bus (NVMe SSD -> RAM) */}
      <TraceBus
        points={[
          [2.05, TOP_Y, 0.35],
          [1.2, TOP_Y, 0.35],
          [0.35, TOP_Y, 0.35],
        ]}
        lanes={4}
        laneSpacing={0.1}
        width={0.038}
        active={stepIndex === 4}
        packets={3}
        speed={0.75}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* Hardware MSI-X IRQ trace (SSD -> CPU) */}
      <TraceBus
        points={[
          [2.05, TOP_Y, -0.55],
          [0.0, TOP_Y, -1.65],
          [-2.9, TOP_Y, -1.65],
          [-2.9, TOP_Y, -0.95],
        ]}
        lanes={2}
        laneSpacing={0.1}
        width={0.032}
        active={stepIndex === 5}
        packets={3}
        speed={0.7}
        color={theme.copper}
        packetColor={theme.led}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* ==================== LAYER 1: RING 0 KERNEL SPACE ==================== */}
      <group>
        {/* Translucent kernel deck */}
        <mesh position={[0, KERNEL_Y, 0]}>
          <boxGeometry args={[9.45, 0.07, 4.85]} />
          <meshPhysicalMaterial
            color={theme.maskRaised}
            roughness={0.28}
            metalness={0.16}
            transparent
            opacity={0.76}
          />
        </mesh>
        <SilkLabel position={[-4.45, KERNEL_Y + 0.045, 2.15]} fontSize={0.14} color={theme.copperBright} anchorX="left">
          RING 0 · KERNEL SPACE
        </SilkLabel>

        <DieTile
          width={1.75}
          height={0.14}
          depth={1.05}
          position={[-2.9, KERNEL_Y + 0.11, -0.75]}
          theme={theme}
          label="MSR_LSTAR"
          sublabel="SYSCALL ENTRY"
          active={stepIndex === 1 || stepIndex === 6}
        />
        <DieTile
          width={2.05}
          height={0.14}
          depth={1.05}
          position={[-0.2, KERNEL_Y + 0.11, -0.75]}
          theme={theme}
          label="VFS / CACHE"
          sublabel={stepIndex === 2 ? 'CACHE MISS' : 'PAGE LOOKUP'}
          active={stepIndex === 2 || stepIndex === 6}
        />
        <DieTile
          width={2.05}
          height={0.14}
          depth={1.05}
          position={[2.75, KERNEL_Y + 0.11, -0.75]}
          theme={theme}
          label="NVME DRIVER"
          sublabel="SQ DOORBELL"
          active={stepIndex === 3}
        />

        {/* Scheduler Runqueue showing PID 412 & PID 508 */}
        <DieTile
          width={2.35}
          height={0.14}
          depth={1.15}
          position={[-0.2, KERNEL_Y + 0.11, 1.05]}
          theme={theme}
          label={`SCHED: ${pid412State}`}
          sublabel={stepIndex === 3 || stepIndex === 4 ? 'RUNNING PID 508' : 'ACTIVE PID 412'}
          active={stepIndex === 3 || stepIndex === 5}
          accentColor={stepIndex === 3 || stepIndex === 4 ? theme.tin : theme.copperBright}
        />

        {/* IRQ / APIC Handler */}
        <DieTile
          width={2.05}
          height={0.14}
          depth={1.15}
          position={[2.75, KERNEL_Y + 0.11, 1.05]}
          theme={theme}
          label="IRQ HANDLER"
          sublabel="MSI-X WAKEUP"
          active={stepIndex === 5}
          accentColor={stepIndex === 5 ? theme.led : theme.copperBright}
        />

        {/* Kernel horizontal flow conduits */}
        <SignalConduit
          points={[
            [-2.0, KERNEL_Y + 0.12, -0.75],
            [-1.25, KERNEL_Y + 0.12, -0.75],
          ]}
          active={stepIndex === 2}
          packets={2}
          color={theme.copper}
          packetColor={theme.copperBright}
          reducedMotion={reducedMotion}
          playing={playing}
        />
        <SignalConduit
          points={[
            [0.85, KERNEL_Y + 0.12, -0.75],
            [1.7, KERNEL_Y + 0.12, -0.75],
          ]}
          active={stepIndex === 2 || stepIndex === 3}
          packets={2}
          color={theme.copper}
          packetColor={theme.copperBright}
          reducedMotion={reducedMotion}
          playing={playing}
        />
        <SignalConduit
          points={[
            [1.7, KERNEL_Y + 0.12, 1.05],
            [1.0, KERNEL_Y + 0.12, 1.05],
          ]}
          active={stepIndex === 5}
          packets={2}
          color={theme.copper}
          packetColor={theme.led}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      </group>

      {/* ==================== PRIVILEGE BOUNDARY GATE ==================== */}
      <group position={[0, GATE_Y, 0]}>
        <mesh position={[0, 0, -1.15]}>
          <boxGeometry args={[8.6, 0.035, 0.06]} />
          <meshStandardMaterial
            color={crossingDown || crossingUp ? theme.copperBright : theme.tin}
            emissive={theme.copper}
            emissiveIntensity={crossingDown || crossingUp ? 0.85 : 0.15}
            metalness={0.82}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[0, 0, 1.15]}>
          <boxGeometry args={[8.6, 0.035, 0.06]} />
          <meshStandardMaterial
            color={crossingDown || crossingUp ? theme.copperBright : theme.tin}
            emissive={theme.copper}
            emissiveIntensity={crossingDown || crossingUp ? 0.85 : 0.15}
            metalness={0.82}
            roughness={0.24}
          />
        </mesh>
        {/* Syscall Gate Aperture Ring around x = -2.9 */}
        <mesh ref={gateRingRef} position={[-2.9, 0, -0.55]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.045, 10, 28]} />
          <meshStandardMaterial
            color={theme.copperBright}
            emissive={theme.copperBright}
            emissiveIntensity={crossingDown || crossingUp ? 1.5 : 0.25}
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>
        <SilkLabel position={[-1.4, 0.06, 1.15]} rotation={[0, 0, 0]} fontSize={0.125} color={theme.copperBright}>
          HARDWARE PRIVILEGE BOUNDARY (CPL 3 / CPL 0)
        </SilkLabel>
      </group>

      {/* ==================== LAYER 2: RING 3 USER SPACE ==================== */}
      <group>
        <mesh position={[-1.3, USER_Y, 0]}>
          <boxGeometry args={[5.6, 0.07, 2.55]} />
          <meshPhysicalMaterial
            color={theme.mask}
            roughness={0.24}
            metalness={0.14}
            transparent
            opacity={0.82}
          />
        </mesh>
        <SilkLabel position={[-3.85, USER_Y + 0.045, 1.02]} fontSize={0.135} color={theme.silk} anchorX="left">
          RING 3 · USER SPACE (PID 412)
        </SilkLabel>

        <DieTile
          width={2.05}
          height={0.14}
          depth={1.25}
          position={[-2.85, USER_Y + 0.11, -0.1]}
          theme={theme}
          label="read(fd, buf, 4K)"
          sublabel={stepIndex === 6 ? 'RAX = 4096' : 'RAX=0 · SYSCALL'}
          active={stepIndex === 0 || stepIndex === 1 || stepIndex === 6}
        />

        {/* User Buffer Slab + Instanced 4 KiB blocks */}
        <mesh position={[0.1, USER_Y + 0.06, 0]}>
          <boxGeometry args={[1.55, 0.06, 1.15]} />
          <meshStandardMaterial color={theme.chip} roughness={0.44} metalness={0.2} />
        </mesh>
        <SilkLabel position={[0.1, USER_Y + 0.1, 0.44]} fontSize={0.1} color={theme.silkDim}>
          USER BUF[4096]
        </SilkLabel>
        <instancedMesh ref={bufGridRef} args={[undefined, undefined, 8]}>
          <boxGeometry args={[0.21, 0.11, 0.21]} />
          <meshStandardMaterial roughness={0.28} metalness={0.45} />
        </instancedMesh>

        <StatusLed
          position={[-3.85, USER_Y + 0.04, -0.85]}
          color={stepIndex === 3 || stepIndex === 4 ? theme.led : theme.copperBright}
          offColor={theme.chipEdge}
          active
          pulse={stepIndex === 0 || stepIndex === 6}
          playing={playing}
          reducedMotion={reducedMotion}
          label="CPL3"
          labelColor={theme.silkDim}
        />
      </group>

      {/* ==================== VERTICAL LAYER-TO-LAYER CONDUITS ==================== */}
      {/* Ring 3 <-> Ring 0 SYSCALL / SYSRET vertical channel */}
      <SignalConduit
        points={[
          [-2.9, USER_Y - 0.04, -0.55],
          [-2.9, GATE_Y, -0.55],
          [-2.9, KERNEL_Y + 0.18, -0.55],
        ]}
        radius={0.032}
        active={crossingDown || crossingUp}
        reverse={crossingUp}
        packets={3}
        speed={0.68}
        color={theme.copper}
        packetColor={theme.copperBright}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* Kernel NVMe Driver -> Hardware NVMe SSD doorbell drop */}
      <SignalConduit
        points={[
          [2.95, KERNEL_Y - 0.04, -0.65],
          [2.95, TOP_Y + 0.24, -0.35],
        ]}
        radius={0.03}
        active={stepIndex === 3}
        packets={3}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* Hardware NVMe SSD -> Kernel IRQ Handler upward MSI-X interrupt */}
      <SignalConduit
        points={[
          [3.15, TOP_Y + 0.24, 0.55],
          [2.95, KERNEL_Y - 0.04, 0.95],
        ]}
        radius={0.03}
        active={stepIndex === 5}
        packets={3}
        speed={0.7}
        color={theme.copper}
        packetColor={theme.led}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* Hardware RAM Page Cache -> User Buffer copy_to_user riser */}
      <SignalConduit
        points={[
          [0.1, TOP_Y + 0.86, 0.0],
          [0.1, KERNEL_Y, 0.0],
          [0.1, USER_Y - 0.04, 0.0],
        ]}
        radius={0.032}
        active={stepIndex === 6}
        packets={4}
        speed={0.62}
        color={theme.copper}
        packetColor={theme.copperBright}
        reducedMotion={reducedMotion}
        playing={playing}
      />
    </group>
  )
}

export default function SyscallJourneyScene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="The journey of a read() system call"
      ariaLabel="Interactive 3D three-layer architectural cutaway showing Ring 3 user space, the hardware privilege boundary, Ring 0 kernel subsystems, and the bottom CPU, DDR5 RAM, and NVMe SSD PCB executing a blocking read() syscall"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={40}
      minDistance={3.8}
      maxDistance={19}
      shadowScale={14}
      renderScene={({ stepIndex, theme, playing, reducedMotion }) => (
        <SyscallJourneyWorld
          stepIndex={stepIndex}
          theme={theme}
          playing={playing}
          reducedMotion={reducedMotion}
        />
      )}
    />
  )
}
