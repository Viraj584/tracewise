import { useMemo } from 'react'
import type { SceneProps } from '../SceneSlot'
import {
  ChipPackage,
  DimmModule,
  Heatsink,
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
const BOARD_D = 7.4
const BOARD_T = 0.16
const TOP_Y = BOARD_T / 2

const STEPS: readonly SceneStep[] = [
  {
    id: 'power-good',
    title: 'Power rails ramp and VRM asserts PWR_OK',
    caption:
      'Pressing the power button brings up 12 V, 5 V, and 3.3 V rails. The multiphase VRM converts 12 V down to ~1.0 V for the socket; once voltage and reference clocks lock, PWR_OK goes high.',
    camera: [-4.9, 4.3, 5.4],
    target: [-3.1, 0.35, -0.6],
    metric: '12 V → 1.0 V · PWR_OK',
    durationMs: 5200,
  },
  {
    id: 'reset-vector',
    title: 'Core 0 wakes at the reset vector in SPI flash',
    caption:
      'RESET# releases and bootstrap Core 0 fetches its first instruction at 0xFFFFFFF0. Platform logic maps that address straight to the board SPI NOR flash because DRAM is not working yet.',
    camera: [-0.8, 4.2, 4.9],
    target: [-0.95, 0.35, -1.65],
    metric: '0xFFFFFFF0 · SPI NOR flash',
    durationMs: 5600,
  },
  {
    id: 'dram-training',
    title: 'Early firmware trains DDR5 memory timing',
    caption:
      'Using CPU cache as temporary RAM, early UEFI probes each DIMM SPD chip and runs timing calibration bursts across the memory channel until DRAM can reliably read and write.',
    camera: [2.4, 4.5, 5.8],
    target: [1.45, 0.45, -1.0],
    metric: 'Cache-as-RAM · DDR5 training',
    durationMs: 5600,
  },
  {
    id: 'uefi-enum',
    title: 'UEFI enumerates PCIe and finds the ESP',
    caption:
      'Firmware copies itself into trained DRAM, walks PCIe buses to assign BAR windows, initializes the NVMe controller, and mounts the FAT32 EFI System Partition on the SSD.',
    camera: [2.2, 5.1, 6.7],
    target: [1.3, 0.35, 0.65],
    metric: 'DXE phase · PCIe BAR enum',
    durationMs: 5600,
  },
  {
    id: 'bootloader',
    title: 'Bootloader loads kernel and initramfs from SSD',
    caption:
      'After Secure Boot verifies the EFI signature, the bootloader streams the Linux kernel image (vmlinuz) and initial RAM disk (initramfs) from the M.2 SSD across PCIe into system RAM.',
    camera: [3.4, 4.1, 6.1],
    target: [2.2, 0.4, 0.75],
    metric: 'Secure Boot · vmlinuz → RAM',
    durationMs: 5600,
  },
  {
    id: 'kernel-init',
    title: 'Linux kernel sets up memory and wakes all cores',
    caption:
      'ExitBootServices hands hardware to the kernel. Linux installs its own page tables, IDT/APIC interrupt handlers, and scheduler, then wakes secondary cores C1–C3 for full SMP execution.',
    camera: [-0.4, 4.4, 5.4],
    target: [-0.3, 0.4, -0.75],
    metric: 'Ring 0 · 4 cores online (SMP)',
    durationMs: 5800,
  },
  {
    id: 'pid1-init',
    title: 'Kernel mounts root and spawns PID 1 (init)',
    caption:
      'Early userspace mounts the real root filesystem and transfers control to PID 1 (systemd / init) in Ring 3. Daemons, networking, and your login session start—the machine is up.',
    camera: [0.0, 6.6, 8.6],
    target: [0.0, 0.35, 0.35],
    metric: 'PID 1 · Ring 3 userspace',
    durationMs: 5800,
  },
] as const

const POST_STAGES = ['PWR', 'RST', 'RAM', 'UEFI', 'BOOT', 'KERN', 'PID1'] as const

function BootSequenceWorld({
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
  const smds = useMemo<SmdSpec[]>(() => {
    const arr: SmdSpec[] = []
    for (let i = 0; i < 6; i++) {
      arr.push({ position: [-2.45, TOP_Y, -2.1 + i * 0.42], rotationY: 0, scale: 1.0 })
      arr.push({ position: [1.35, TOP_Y, -2.15 + i * 0.42], rotationY: Math.PI / 2, scale: 0.95 })
    }
    return arr
  }, [])

  const powerOn = stepIndex >= 0
  const resetDone = stepIndex >= 1
  const ramReady = stepIndex >= 2
  const ssdActive = stepIndex === 3 || stepIndex === 4 || stepIndex === 6
  const allCoresAwake = stepIndex >= 5

  return (
    <group>
      {/* Motherboard PCB */}
      <PcbBoard
        width={BOARD_W}
        depth={BOARD_D}
        thickness={BOARD_T}
        theme={theme}
        designator="BOOT SEQUENCE · ATX PWR → UEFI → KERNEL → PID 1"
      />
      <SmdArray items={smds} />

      {/* ---------------- 1. 24-Pin ATX & Multiphase VRM ---------------- */}
      <group>
        {/* 24-pin ATX header */}
        <mesh position={[-4.55, TOP_Y + 0.24, 0.55]}>
          <boxGeometry args={[0.48, 0.48, 2.55]} />
          <meshStandardMaterial color={theme.chip} roughness={0.46} />
        </mesh>
        <SilkLabel position={[-4.55, TOP_Y + 0.49, 0.55]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} fontSize={0.12} color={theme.chipInk}>
          ATX 24-PIN
        </SilkLabel>

        {/* VRM Heatsink & 6 Ferrite Inductors */}
        <Heatsink
          width={0.58}
          height={0.64}
          depth={2.6}
          fins={10}
          position={[-3.75, TOP_Y, -1.2]}
          active={stepIndex === 0}
          copperColor={theme.copper}
        />
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={`vrm-${i}`} position={[-3.05, TOP_Y + 0.14, -2.2 + i * 0.4]}>
            <boxGeometry args={[0.28, 0.26, 0.28]} />
            <meshStandardMaterial
              color={theme.chip}
              roughness={0.5}
              metalness={0.28}
              emissive={theme.copper}
              emissiveIntensity={stepIndex === 0 ? 0.5 : 0.08}
            />
          </mesh>
        ))}

        {/* PWR_OK & Clock PLL LEDs */}
        <StatusLed
          position={[-3.65, TOP_Y, 0.85]}
          color={theme.copperBright}
          offColor={theme.chipEdge}
          active={powerOn}
          pulse={stepIndex === 0}
          playing={playing}
          reducedMotion={reducedMotion}
          label="PWR_OK"
          labelColor={theme.silkDim}
        />
        <StatusLed
          position={[-3.0, TOP_Y, 0.85]}
          color={theme.tin}
          offColor={theme.chipEdge}
          active={resetDone}
          playing={playing}
          reducedMotion={reducedMotion}
          label="CLK/RST"
          labelColor={theme.silkDim}
        />

        {/* VRM -> CPU 1.0V power rail */}
        <TraceBus
          points={[
            [-2.85, TOP_Y, -1.2],
            [-2.15, TOP_Y, -1.2],
            [-1.55, TOP_Y, -1.0],
          ]}
          lanes={4}
          laneSpacing={0.14}
          width={0.07}
          active={stepIndex === 0 || stepIndex >= 5}
          packets={3}
          speed={0.68}
          color={theme.copper}
          packetColor={theme.copperBright}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      </group>

      {/* ---------------- 2. SPI NOR Firmware Flash (0xFFFFFFF0) ---------------- */}
      <group>
        <ChipPackage
          width={1.15}
          height={0.14}
          depth={0.82}
          position={[-0.75, TOP_Y + 0.07, -2.85]}
          theme={theme}
          pins="qfp"
          label="SPI FLASH"
          designator="U2 UEFI"
          active={stepIndex === 1 || stepIndex === 2 || stepIndex === 3}
        />
        <TraceBus
          points={[
            [-0.75, TOP_Y, -2.38],
            [-0.75, TOP_Y, -1.85],
          ]}
          lanes={2}
          laneSpacing={0.12}
          width={0.036}
          active={stepIndex === 1 || stepIndex === 2 || stepIndex === 3}
          packets={2}
          speed={0.62}
          color={theme.copper}
          packetColor={theme.copperBright}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      </group>

      {/* ---------------- 3. CPU Package with 4 Visible Cores ---------------- */}
      <group position={[-0.55, 0, -0.85]}>
        <ChipPackage
          width={2.15}
          height={0.2}
          depth={2.05}
          position={[0, TOP_Y + 0.1, 0]}
          theme={theme}
          pins="bga"
          designator="U1 CPU"
          active={stepIndex >= 1}
        />
        {/* Core 0 (BSP) wakes at Step 1; Cores 1-3 wake when Linux SMP starts at Step 5 */}
        {[
          { id: 'C0 BSP', x: -0.48, z: -0.44, awake: stepIndex >= 1 },
          { id: 'C1 AP', x: 0.48, z: -0.44, awake: allCoresAwake },
          { id: 'C2 AP', x: -0.48, z: 0.44, awake: allCoresAwake },
          { id: 'C3 AP', x: 0.48, z: 0.44, awake: allCoresAwake },
        ].map((core) => (
          <DieTile
            key={core.id}
            width={0.82}
            height={0.1}
            depth={0.72}
            position={[core.x, TOP_Y + 0.25, core.z]}
            theme={theme}
            label={core.id}
            sublabel={
              core.awake
                ? stepIndex === 6
                  ? 'RING 3'
                  : stepIndex === 5
                    ? 'RING 0'
                    : 'BOOT'
                : 'HALT'
            }
            active={core.awake}
            accentColor={core.id === 'C0 BSP' || allCoresAwake ? theme.copperBright : theme.chipEdge}
          />
        ))}
      </group>

      {/* ---------------- 4. DDR5 DIMM Memory Slots ---------------- */}
      <group>
        <DimmModule
          position={[2.55, TOP_Y + 0.1, -1.05]}
          length={3.05}
          height={0.82}
          theme={theme}
          label={stepIndex >= 5 ? 'KERNEL+RAM' : stepIndex >= 2 ? 'DDR5 READY' : 'DDR5 OFF'}
          active={ramReady}
        />
        <DimmModule
          position={[3.25, TOP_Y + 0.1, -1.05]}
          length={3.05}
          height={0.82}
          theme={theme}
          label={stepIndex >= 6 ? 'PID 1 INIT' : 'DDR5 CH-B'}
          active={stepIndex >= 3}
        />
        {/* CPU <-> DRAM Memory Bus */}
        <TraceBus
          points={[
            [0.58, TOP_Y, -0.95],
            [1.6, TOP_Y, -0.95],
            [2.35, TOP_Y, -0.95],
          ]}
          lanes={6}
          laneSpacing={0.1}
          width={0.036}
          active={stepIndex >= 2}
          reverse={stepIndex === 5}
          packets={3}
          speed={stepIndex === 2 ? 0.78 : 0.55}
          color={theme.copper}
          packetColor={theme.copperBright}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      </group>

      {/* ---------------- 5. M.2 NVMe SSD (ESP + Kernel + RootFS) ---------------- */}
      <group position={[2.2, 0, 1.48]}>
        <mesh position={[-1.42, TOP_Y + 0.09, 0]}>
          <boxGeometry args={[0.26, 0.18, 0.84]} />
          <meshStandardMaterial color={theme.chip} roughness={0.48} />
        </mesh>
        <mesh position={[1.38, TOP_Y + 0.1, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.18, 12]} />
          <meshStandardMaterial color={METALS.aluminum} metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, TOP_Y + 0.13, 0]}>
          <boxGeometry args={[2.7, 0.06, 0.82]} />
          <meshStandardMaterial
            color={theme.chip}
            roughness={0.38}
            emissive={theme.copper}
            emissiveIntensity={ssdActive ? 0.25 : 0}
          />
        </mesh>
        <DieTile
          width={0.72}
          height={0.1}
          depth={0.62}
          position={[-0.86, TOP_Y + 0.21, 0]}
          theme={theme}
          label="ESP"
          sublabel="EFI"
          active={stepIndex === 3 || stepIndex === 4}
        />
        <DieTile
          width={0.78}
          height={0.1}
          depth={0.62}
          position={[0.0, TOP_Y + 0.21, 0]}
          theme={theme}
          label="LINUX"
          sublabel="VMLINUZ"
          active={stepIndex === 4}
        />
        <DieTile
          width={0.78}
          height={0.1}
          depth={0.62}
          position={[0.88, TOP_Y + 0.21, 0]}
          theme={theme}
          label="ROOTFS"
          sublabel="/SBIN/INIT"
          active={stepIndex === 6}
        />
        <SilkLabel position={[0, TOP_Y + 0.01, 0.62]} fontSize={0.12} color={theme.silkDim}>
          M.2 NVME BOOT DRIVE
        </SilkLabel>
      </group>

      {/* CPU <-> M.2 NVMe PCIe x4 Bus */}
      <TraceBus
        points={[
          [-0.25, TOP_Y, 0.22],
          [-0.25, TOP_Y, 1.05],
          [0.18, TOP_Y, 1.48],
          [0.72, TOP_Y, 1.48],
        ]}
        lanes={4}
        laneSpacing={0.095}
        width={0.036}
        active={ssdActive}
        reverse={stepIndex === 4 || stepIndex === 6}
        packets={3}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* ---------------- 6. Motherboard POST Debug LED Bar ---------------- */}
      <group position={[-1.4, TOP_Y, 2.55]}>
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[4.4, 0.04, 0.62]} />
          <meshStandardMaterial color={theme.chip} roughness={0.46} metalness={0.22} />
        </mesh>
        {POST_STAGES.map((stage, idx) => {
          const reached = idx <= stepIndex
          const current = idx === stepIndex
          return (
            <StatusLed
              key={stage}
              position={[-1.8 + idx * 0.6, 0.03, -0.04]}
              color={current ? theme.copperBright : theme.tin}
              offColor={theme.chipEdge}
              active={reached}
              pulse={current}
              playing={playing}
              reducedMotion={reducedMotion}
              label={stage}
              labelColor={reached ? theme.silk : theme.silkDim}
            />
          )
        })}
      </group>
    </group>
  )
}

export default function BootSequenceScene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="Cold boot: power-good to PID 1"
      ariaLabel="Interactive 3D motherboard showing the seven physical stages of booting a computer from VRM power-good through reset vector SPI flash fetch, DDR5 memory training, UEFI enumeration, NVMe bootloader loading, Linux SMP kernel initialization, and PID 1 userspace"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={39}
      minDistance={3.2}
      maxDistance={18}
      shadowScale={14}
      renderScene={({ stepIndex, theme, playing, reducedMotion }) => (
        <BootSequenceWorld
          stepIndex={stepIndex}
          theme={theme}
          playing={playing}
          reducedMotion={reducedMotion}
        />
      )}
    />
  )
}
