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
  type Vec3,
} from './kit'

type VmPhase = 'split' | 'tlb-hit' | 'tlb-miss' | 'walk' | 'frame' | 'fault'

interface VmStep extends SceneStep {
  phase: VmPhase
}

const STEPS: readonly VmStep[] = [
  {
    id: 'va-split',
    title: 'Splitting a 48-bit virtual address',
    metric: '9 + 9 + 9 + 9 + 12 bits',
    caption:
      'x86-64 slices a virtual address into four 9-bit table indices (512 entries per 4 KB page table) plus a 12-bit page offset that passes through translation untouched.',
    camera: [-4.9, 4.1, 5.2],
    target: [-3.1, 0.3, 1.4],
    durationMs: 5400,
    phase: 'split',
  },
  {
    id: 'tlb-hit',
    title: 'Fast path: TLB hit in ~1 cycle',
    metric: 'TLB hit, ~1 ns (>99% of lookups)',
    caption:
      'Before touching RAM, the MMU checks its Translation Lookaside Buffer (TLB). On a hit, the cached Physical Frame Number (PFN) pairs directly with the 12-bit offset — zero extra memory reads.',
    camera: [-1.4, 4.6, 6.4],
    target: [-0.2, 0.35, 1.1],
    durationMs: 5400,
    phase: 'tlb-hit',
  },
  {
    id: 'tlb-miss',
    title: 'TLB miss triggers the hardware page walker',
    metric: 'CR3 points to root PML4 base',
    caption:
      'When a virtual page is not cached in the TLB, the CPU hardware page-table walker reads the CR3 register to find the physical base address of this process’s top-level PML4 table in RAM.',
    camera: [-2.6, 5.4, 6.4],
    target: [-1.4, 0.35, -0.15],
    durationMs: 5400,
    phase: 'tlb-miss',
  },
  {
    id: 'page-walk',
    title: '4-level page-table walk (PML4 to PDPT to PD to PT)',
    metric: '4 dependent reads, ~20–200 cycles',
    caption:
      'Each 9-bit slice indexes one table in memory, yielding the physical pointer to the next level: PML4 → PDPT → Page Directory → Page Table. Each hop depends on the previous read completing.',
    camera: [0.6, 5.4, 5.6],
    target: [0.3, 0.55, -0.75],
    durationMs: 5800,
    phase: 'walk',
  },
  {
    id: 'ram-frame',
    title: 'Present bit = 1: frame resolved and TLB filled',
    metric: 'PFN + 12-bit offset = 4 KB frame',
    caption:
      'The leaf Page Table Entry has Present = 1 and supplies the physical frame address in DRAM. The MMU installs this mapping into the TLB so subsequent accesses to the same 4 KB page hit at full speed.',
    camera: [4.2, 4.9, 6.2],
    target: [2.6, 0.55, -0.1],
    durationMs: 5600,
    phase: 'frame',
  },
  {
    id: 'page-fault',
    title: 'Present bit = 0: page fault loads from NVMe SSD',
    metric: '#PF trap, ~50–100 µs (~1000× slower)',
    caption:
      'If the leaf PTE marks the page absent (swapped or unmapped file), the CPU raises a #PF exception. The OS kernel schedules an NVMe DMA transfer from the SSD into a free RAM frame, updates the PTE, and retries the instruction.',
    camera: [5.4, 5.1, 6.9],
    target: [3.4, 0.4, 1.35],
    durationMs: 6000,
    phase: 'fault',
  },
]

const VA_SEGMENTS = [
  { label: 'PML4', bits: '9b', x: -4.45 },
  { label: 'PDPT', bits: '9b', x: -3.6 },
  { label: 'PD', bits: '9b', x: -2.75 },
  { label: 'PT', bits: '9b', x: -1.9 },
  { label: 'OFFSET', bits: '12b', x: -0.95 },
] as const

const PAGE_LEVELS = [
  { label: 'L4 PML4', x: -1.95, y: 0.22, z: -1.35 },
  { label: 'L3 PDPT', x: -0.55, y: 0.44, z: -1.35 },
  { label: 'L2 PD', x: 0.85, y: 0.66, z: -1.35 },
  { label: 'L1 PT', x: 2.25, y: 0.88, z: -1.35 },
] as const

const BUS_VA_TLB: readonly Vec3[] = [
  [-2.6, 0.08, 1.65],
  [-1.1, 0.08, 1.65],
  [-0.5, 0.08, 1.15],
]
const BUS_TLB_RAM_FAST: readonly Vec3[] = [
  [0.55, 0.08, 1.15],
  [2.5, 0.08, 1.15],
  [3.4, 0.08, 0.45],
  [4.1, 0.08, 0.45],
]
const BUS_TLB_CR3: readonly Vec3[] = [
  [-0.55, 0.08, 0.65],
  [-1.95, 0.08, 0.65],
  [-1.95, 0.08, -0.75],
]
const BUS_WALK_1: readonly Vec3[] = [
  [-1.4, 0.08, -1.35],
  [-1.08, 0.08, -1.35],
]
const BUS_WALK_2: readonly Vec3[] = [
  [0.0, 0.08, -1.35],
  [0.32, 0.08, -1.35],
]
const BUS_WALK_3: readonly Vec3[] = [
  [1.4, 0.08, -1.35],
  [1.72, 0.08, -1.35],
]
const BUS_PT_RAM: readonly Vec3[] = [
  [2.85, 0.08, -1.35],
  [3.65, 0.08, -1.35],
  [4.15, 0.08, -0.85],
]
const BUS_SSD_RAM: readonly Vec3[] = [
  [4.15, 0.08, 2.25],
  [4.15, 0.08, 1.25],
]

function VirtualMemoryWorld({
  step,
  theme,
  reducedMotion,
  playing,
}: {
  step: VmStep
  theme: SceneTheme
  reducedMotion: boolean
  playing: boolean
}) {
  const isSplit = step.phase === 'split'
  const isTlbHit = step.phase === 'tlb-hit'
  const isTlbMiss = step.phase === 'tlb-miss'
  const isWalk = step.phase === 'walk'
  const isFrame = step.phase === 'frame'
  const isFault = step.phase === 'fault'

  return (
    <group>
      {/* Main translation workbench PCB */}
      <PcbBoard
        width={11.8}
        depth={7.4}
        thickness={0.14}
        position={[0.25, 0, 0.35]}
        theme={theme}
        designator="MMU · 4-LEVEL X86-64 PAGING + NVME SWAP"
      />

      {/* ---------------- 64-bit Virtual Address Register Bar ---------------- */}
      <group>
        <SilkLabel position={[-2.75, 0.09, 2.55]} fontSize={0.14} color={theme.silk}>
          48-BIT VIRTUAL ADDRESS
        </SilkLabel>
        {VA_SEGMENTS.map((seg, idx) => {
          const isOffset = idx === VA_SEGMENTS.length - 1
          const lit = isSplit || isTlbHit || (isWalk && !isOffset)
          return (
            <group key={seg.label} position={[seg.x, 0.2, 2.02]}>
              <mesh>
                <boxGeometry args={[isOffset ? 0.92 : 0.76, 0.22, 0.54]} />
                <meshStandardMaterial
                  color={isOffset ? theme.chipEdge : theme.chip}
                  roughness={0.4}
                  metalness={0.22}
                  emissive={isOffset ? theme.tin : theme.copper}
                  emissiveIntensity={lit ? 0.45 : 0.05}
                />
              </mesh>
              <SilkLabel position={[0, 0.12, -0.05]} fontSize={0.12} color={theme.chipInk}>
                {seg.label}
              </SilkLabel>
              <SilkLabel position={[0, 0.12, 0.14]} fontSize={0.09} color={theme.copperBright}>
                {seg.bits}
              </SilkLabel>
            </group>
          )
        })}
      </group>

      {/* ---------------- TLB (Translation Lookaside Buffer) ---------------- */}
      <ChipPackage
        width={1.55}
        height={0.28}
        depth={1.08}
        position={[-0.25, 0.21, 0.95]}
        theme={theme}
        label="TLB CACHE"
        designator="MMU"
        active={isTlbHit || isFrame}
        emissiveColor={isTlbMiss ? theme.led : theme.copper}
        emissiveIntensity={isTlbMiss ? 0.72 : isTlbHit || isFrame ? 0.55 : 0.04}
      />

      {/* CR3 root pointer chip */}
      <ChipPackage
        width={0.92}
        height={0.2}
        depth={0.62}
        position={[-3.35, 0.17, -1.35]}
        theme={theme}
        label="CR3"
        active={isTlbMiss || isWalk}
      />

      {/* ---------------- 4-Level Page Table Terrace (PML4 -> PDPT -> PD -> PT) ---------------- */}
      {PAGE_LEVELS.map((lvl, idx) => {
        const isLeaf = idx === 3
        const active =
          (isTlbMiss && idx === 0) ||
          isWalk ||
          (isFrame && isLeaf) ||
          (isFault && isLeaf)
        return (
          <group key={lvl.label}>
            {/* Stepped copper support plinth visualizing hierarchy depth */}
            <mesh position={[lvl.x, lvl.y / 2 + 0.07, lvl.z]}>
              <boxGeometry args={[1.08, lvl.y, 1.25]} />
              <meshStandardMaterial
                color={theme.chipEdge}
                metalness={0.35}
                roughness={0.48}
              />
            </mesh>
            <ChipPackage
              width={1.02}
              height={0.18}
              depth={1.18}
              position={[lvl.x, lvl.y + 0.16, lvl.z]}
              theme={theme}
              label={lvl.label}
              active={active}
              emissiveColor={isFault && isLeaf ? theme.led : theme.copper}
              emissiveIntensity={isFault && isLeaf ? 0.85 : active ? 0.48 : 0.05}
            />
          </group>
        )
      })}

      {/* Hardware #PF Page Fault indicator LED next to Leaf PT */}
      <group position={[2.25, 0.22, -0.35]}>
        <mesh>
          <cylinderGeometry args={[0.14, 0.16, 0.14, 16]} />
          <meshStandardMaterial
            color={isFault ? theme.led : theme.chipEdge}
            emissive={theme.led}
            emissiveIntensity={isFault ? 1.8 : 0}
            roughness={0.25}
          />
        </mesh>
        <SilkLabel position={[0, 0.08, 0.28]} fontSize={0.11} color={isFault ? theme.led : theme.silkDim}>
          #PF TRAP
        </SilkLabel>
      </group>

      {/* ---------------- Physical RAM Module & Highlighted 4 KB Frame ---------------- */}
      <group position={[4.45, 0.08, -0.25]}>
        <DimmModule
          position={[0, 0.08, 0]}
          length={2.8}
          height={1.12}
          theme={theme}
          label="PHYS RAM"
          active={isTlbHit || isFrame || isFault}
        />
        {/* Illuminated 4 KB physical frame block on DIMM face */}
        <mesh position={[-0.12, 0.65, -0.32]}>
          <boxGeometry args={[0.14, 0.26, 0.44]} />
          <meshStandardMaterial
            color={isTlbHit || isFrame || isFault ? theme.copperBright : theme.chipEdge}
            emissive={theme.copperBright}
            emissiveIntensity={isTlbHit || isFrame || isFault ? 1.15 : 0}
          />
        </mesh>
        <SilkLabel position={[0, 0.015, -1.72]} fontSize={0.13} color={theme.silkDim}>
          4 KB FRAME
        </SilkLabel>
      </group>

      {/* ---------------- NVMe SSD Backing Store (Page Fault Swap) ---------------- */}
      <group position={[4.15, 0.14, 2.55]}>
        <mesh>
          <boxGeometry args={[2.3, 0.06, 0.78]} />
          <meshStandardMaterial
            color={theme.chip}
            roughness={0.42}
            emissive={isFault ? theme.led : theme.copper}
            emissiveIntensity={isFault ? 0.35 : 0}
          />
        </mesh>
        <mesh position={[-1.12, 0, 0]}>
          <boxGeometry args={[0.1, 0.064, 0.68]} />
          <meshStandardMaterial color={METALS.gold} metalness={0.9} roughness={0.22} />
        </mesh>
        <ChipPackage
          width={0.56}
          height={0.1}
          depth={0.56}
          position={[-0.6, 0.08, 0]}
          theme={theme}
          ihs
          label="NVME"
          active={isFault}
        />
        <ChipPackage
          width={0.95}
          height={0.09}
          depth={0.58}
          position={[0.42, 0.075, 0]}
          theme={theme}
          label="SSD SWAP"
          active={isFault}
          emissiveColor={isFault ? theme.led : theme.copper}
          emissiveIntensity={isFault ? 0.65 : 0}
        />
      </group>

      {/* ---------------- Copper Translation Buses ---------------- */}
      <TraceBus
        points={BUS_VA_TLB}
        lanes={3}
        laneSpacing={0.08}
        active={isSplit || isTlbHit || isTlbMiss}
        packets={3}
        speed={0.72}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_TLB_RAM_FAST}
        lanes={4}
        laneSpacing={0.085}
        active={isTlbHit}
        packets={4}
        speed={0.85}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_TLB_CR3}
        lanes={2}
        laneSpacing={0.08}
        active={isTlbMiss}
        packets={3}
        speed={0.68}
        color={theme.copper}
        packetColor={theme.led}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_WALK_1}
        lanes={2}
        laneSpacing={0.08}
        active={isWalk}
        packets={2}
        speed={0.8}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_WALK_2}
        lanes={2}
        laneSpacing={0.08}
        active={isWalk}
        packets={2}
        speed={0.8}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_WALK_3}
        lanes={2}
        laneSpacing={0.08}
        active={isWalk}
        packets={2}
        speed={0.8}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_PT_RAM}
        lanes={3}
        laneSpacing={0.085}
        active={isFrame}
        packets={3}
        speed={0.75}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_SSD_RAM}
        lanes={4}
        laneSpacing={0.085}
        active={isFault}
        packets={4}
        speed={0.62}
        color={theme.copper}
        packetColor={theme.led}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
    </group>
  )
}

export default function Scene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="Virtual memory translation"
      ariaLabel="Interactive 3D virtual memory system showing 48-bit address splitting, TLB hit fast path, TLB miss triggering a 4-level page-table walk from CR3 through PML4, PDPT, PD, and PT to a physical RAM frame, and a page fault reading from an NVMe SSD"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={38}
      minDistance={3.6}
      maxDistance={18}
      shadowScale={16}
      shadowY={-0.08}
      renderScene={({ stepIndex, theme, reducedMotion, playing }) => (
        <VirtualMemoryWorld
          step={STEPS[stepIndex] ?? STEPS[0]}
          theme={theme}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      )}
    />
  )
}
