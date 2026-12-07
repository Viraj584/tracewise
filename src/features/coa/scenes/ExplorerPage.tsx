import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { Cpu, HardDrive, Keyboard, MemoryStick, Monitor, PackageOpen, Power, RotateCcw, Square } from 'lucide-react'
import { PageHeader } from '@/components/ui/page'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  CameraRig,
  HardwareLighting,
  MotherboardAssembly,
  WebglErrorBoundary,
  isWebglAvailable,
  useReducedMotionPref,
  useSceneTheme,
  type BoardBusId,
  type BoardComponentId,
  type Vec3,
} from './kit'

interface ComponentInfo {
  id: BoardComponentId
  name: string
  designator: string
  summary: string
  facts: readonly [string, string, string]
  camera: Vec3
  target: Vec3
  chapters: readonly { label: string; to: string }[]
}

const COMPONENTS: Record<BoardComponentId, ComponentInfo> = {
  cpu: {
    id: 'cpu',
    name: 'Central processing unit (CPU)',
    designator: 'U1 LGA',
    summary:
      'Executes instructions across multiple out-of-order superscalar cores, backed by private L1/L2 caches, shared L3, and on-die memory and PCIe controllers.',
    facts: [
      'Clock cycle is ~0.2 ns at 5 GHz — light travels only ~6 cm in copper per cycle.',
      'Integrated memory and PCIe controllers talk directly to RAM, GPU, and primary NVMe storage.',
      'Retires up to 4–8 micro-ops per core per cycle while keeping exceptions strictly in program order.',
    ],
    camera: [2.2, 4.6, 2.2],
    target: [-0.45, 0.35, -1.25],
    chapters: [
      { label: 'How the CPU works', to: '/coa/machine-cpu' },
      { label: 'Where software meets hardware', to: '/coa/machine-software' },
    ],
  },
  vrm: {
    id: 'vrm',
    name: 'Voltage regulator module (VRM)',
    designator: 'L1–L7',
    summary:
      'Multi-phase buck converter surrounding the CPU socket that steps 12 V from the power supply down to ~1.1 V with tight microsecond load regulation.',
    facts: [
      'Delivers 100–250 A of low-ripple current across thick internal copper power planes.',
      'Phases switch out of step at hundreds of kilohertz to shrink ripple and spread heat.',
      'Solid polymer capacitors smooth sudden current spikes as cores wake from idle.',
    ],
    camera: [-5.9, 4.6, -1.1],
    target: [-2.6, 0.35, -1.6],
    chapters: [
      { label: 'The machine map', to: '/coa/machine-map' },
      { label: 'How the CPU works', to: '/coa/machine-cpu' },
    ],
  },
  ram: {
    id: 'ram',
    name: 'DDR5 system memory (DIMMs)',
    designator: 'DIMM A2/B2',
    summary:
      'Volatile main memory built from billions of microscopic 1T1C capacitor cells organized into banks, rows, and columns, wired directly to the CPU.',
    facts: [
      'Dual-channel DDR5 moves ~70–90 GB/s across two independent 64-bit copper buses.',
      'Access takes ~70–100 ns — roughly 80× slower than an L1 cache hit, but 1000× faster than an SSD.',
      'Every capacitor leaks charge and must be auto-refreshed roughly every 64 milliseconds.',
    ],
    camera: [5.4, 4.4, -3.6],
    target: [2.85, 0.55, -1.45],
    chapters: [
      { label: 'Memory and virtual addressing', to: '/coa/machine-memory' },
      { label: 'The machine map', to: '/coa/machine-map' },
    ],
  },
  gpu: {
    id: 'gpu',
    name: 'Discrete graphics processor (GPU)',
    designator: 'PCIe x16',
    summary:
      'Massively parallel processor plugged into 16 direct CPU PCIe lanes, built from dozens of streaming multiprocessors and ultra-wide GDDR/HBM memory.',
    facts: [
      'Trades single-thread latency for thousands of concurrent SIMT lanes executing in 32-thread warps.',
      'PCIe 4.0 x16 moves ~32 GB/s each way; on-card VRAM delivers 500–1000+ GB/s internally.',
      'Drives the display scanout engine that turns finished framebuffers into HDMI or DisplayPort signals.',
    ],
    camera: [-4.6, 4.5, 6.2],
    target: [-1.25, 0.72, 1.65],
    chapters: [
      { label: 'How the GPU works', to: '/coa/machine-gpu' },
      { label: 'End-to-end journeys', to: '/coa/machine-journeys' },
    ],
  },
  ssd: {
    id: 'ssd',
    name: 'M.2 NVMe solid-state drive',
    designator: 'M.2 X4',
    summary:
      'Non-volatile 3D NAND flash storage paired with an on-stick controller, DRAM mapping table, and four direct PCIe lanes to the CPU.',
    facts: [
      'Stores bits as trapped electron charge in 100+ vertical layers of flash memory cells.',
      'Reads and writes 4–16 KB pages, but must erase whole multi-megabyte blocks before rewriting.',
      'Uses DMA to transfer files straight into system RAM at ~3.5–7 GB/s without copying byte-by-byte on the CPU.',
    ],
    camera: [4.6, 4.1, 3.3],
    target: [2.1, 0.25, 0.58],
    chapters: [
      { label: 'Storage and NVMe SSDs', to: '/coa/machine-storage' },
      { label: 'I/O, PCIe and DMA', to: '/coa/machine-io' },
    ],
  },
  chipset: {
    id: 'chipset',
    name: 'Platform controller hub (chipset)',
    designator: 'U2 PCH',
    summary:
      'The motherboard’s peripheral traffic router, bridging USB controllers, Ethernet, audio codecs, SATA ports, and extra PCIe slots onto one DMI uplink to the CPU.',
    facts: [
      'Frees high-speed CPU pins for memory, GPU, and primary NVMe while fanning out dozens of I/O links.',
      'Houses the system clock generators, firmware SPI flash interface, and power-management logic.',
      'Delivers device interrupts (MSI-X) up the DMI link to wake the right CPU core.',
    ],
    camera: [5.7, 4.4, 5.4],
    target: [3.1, 0.35, 2.5],
    chapters: [
      { label: 'I/O, PCIe and DMA', to: '/coa/machine-io' },
      { label: 'The machine map', to: '/coa/machine-map' },
    ],
  },
  io: {
    id: 'io',
    name: 'Rear I/O panel (USB, NIC, audio)',
    designator: 'J1–J6 I/O',
    summary:
      'External connectors carrying keyboard/mouse HID packets, network frames, and audio streams between the outside world and the chipset.',
    facts: [
      'USB host controllers poll devices at 125 Hz–8 kHz and write packets into RAM via DMA.',
      'Network interface cards (NICs) ring-buffer Ethernet frames directly into kernel memory.',
      'Every key press starts here as a tiny electrical signal before becoming pixels on screen.',
    ],
    camera: [-7.2, 4.2, 1.5],
    target: [-4.6, 0.5, -0.85],
    chapters: [
      { label: 'I/O, PCIe and DMA', to: '/coa/machine-io' },
      { label: 'End-to-end journeys', to: '/coa/machine-journeys' },
    ],
  },
}

const COMPONENT_ORDER: readonly BoardComponentId[] = [
  'cpu',
  'ram',
  'gpu',
  'ssd',
  'chipset',
  'vrm',
  'io',
]

type JourneyId = 'boot' | 'launch' | 'memory' | 'keypress' | 'open-file' | 'render-frame'

interface JourneyStage {
  label: string
  buses: readonly BoardBusId[]
  reverseBuses?: readonly BoardBusId[]
  components: readonly BoardComponentId[]
}

interface JourneyDef {
  id: JourneyId
  label: string
  icon: typeof Keyboard
  summary: string
  stages: readonly JourneyStage[]
  chapter: { label: string; to: string }
}

const JOURNEYS: readonly JourneyDef[] = [
  {
    id: 'boot',
    label: 'Boot the OS',
    icon: Power,
    summary: 'Power good → firmware → DDR5 training → bootloader from SSD → kernel → PID 1.',
    chapter: { label: 'Read the boot and kernel handoff', to: '/coa/machine-software/firmware-handoff' },
    stages: [
      {
        label: '1. Power good releases reset; the VRM brings up the socket and Core 0 fetches from SPI flash.',
        buses: ['vrm-cpu', 'cpu-chipset'],
        components: ['vrm', 'cpu', 'chipset'],
      },
      {
        label: '2. Firmware trains the DDR5 channel and enumerates PCIe devices before trusting RAM.',
        buses: ['cpu-ram', 'cpu-chipset'],
        components: ['cpu', 'ram', 'chipset'],
      },
      {
        label: '3. UEFI loads the bootloader from the SSD; the kernel decompresses into RAM and starts PID 1.',
        buses: ['cpu-ssd', 'cpu-ram'],
        reverseBuses: ['cpu-ssd'],
        components: ['ssd', 'cpu', 'ram'],
      },
    ],
  },
  {
    id: 'launch',
    label: 'Launch an app',
    icon: PackageOpen,
    summary: 'Shell → clone/execve → ELF mapped into a fresh address space → first instruction retires.',
    chapter: { label: 'Read the execve journey', to: '/coa/machine-journeys/journey-exec' },
    stages: [
      {
        label: '1. The shell calls clone() then execve(); the kernel reads the ELF header from cache or SSD.',
        buses: ['cpu-ssd', 'cpu-ram'],
        components: ['cpu', 'ssd', 'ram'],
      },
      {
        label: '2. execve maps text, data and the dynamic linker, builds the stack, and returns to user mode.',
        buses: ['cpu-ram'],
        components: ['cpu', 'ram'],
      },
      {
        label: '3. The first instruction page-faults in from the SSD, fills L1i, and retires in Ring 3.',
        buses: ['cpu-ssd', 'cpu-ram'],
        reverseBuses: ['cpu-ssd'],
        components: ['cpu', 'ram', 'ssd'],
      },
    ],
  },
  {
    id: 'memory',
    label: 'Read memory',
    icon: MemoryStick,
    summary: 'Load → TLB and cache miss → page walk in RAM → DRAM row activate → line fills back.',
    chapter: { label: 'Read RAM and virtual addressing', to: '/coa/machine-memory/dram-translation' },
    stages: [
      {
        label: '1. A core issues a load; L1 misses, the TLB misses, and the page walker reads the PTE from RAM.',
        buses: ['cpu-ram'],
        components: ['cpu', 'ram'],
      },
      {
        label: '2. The memory controller activates a DRAM row, senses the cells, and streams the cache line.',
        buses: ['cpu-ram'],
        components: ['ram'],
      },
      {
        label: '3. The line fills L2/L3 and returns to the register, so the next load hits close to the core.',
        buses: ['cpu-ram'],
        reverseBuses: ['cpu-ram'],
        components: ['cpu', 'ram'],
      },
    ],
  },
  {
    id: 'keypress',
    label: 'Key press',
    icon: Keyboard,
    summary: 'USB HID packet → chipset interrupt → CPU input stack & app → GPU rasterizes glyph.',
    chapter: { label: 'Read the full keypress-to-pixel journey', to: '/coa/machine-journeys' },
    stages: [
      {
        label: '1. USB keyboard sends a HID report into rear I/O and the chipset.',
        buses: ['chipset-io'],
        reverseBuses: ['chipset-io'],
        components: ['io', 'chipset'],
      },
      {
        label: '2. Chipset raises an MSI-X interrupt over DMI; the CPU wakes the editor process.',
        buses: ['cpu-chipset'],
        reverseBuses: ['cpu-chipset'],
        components: ['chipset', 'cpu'],
      },
      {
        label: '3. App updates its text buffer in RAM and submits updated draw commands to the GPU.',
        buses: ['cpu-ram', 'cpu-gpu'],
        components: ['cpu', 'ram', 'gpu'],
      },
    ],
  },
  {
    id: 'open-file',
    label: 'Opening a file',
    icon: HardDrive,
    summary: 'CPU syscall → NVMe submission queue → SSD DMA into DDR5 RAM → CPU parses bytes.',
    chapter: { label: 'Read storage and DMA chapters', to: '/coa/machine-storage' },
    stages: [
      {
        label: '1. App calls open()/read(); kernel writes an NVMe command over PCIe x4 to the SSD.',
        buses: ['cpu-ssd'],
        components: ['cpu', 'ssd'],
      },
      {
        label: '2. SSD controller reads 3D NAND pages and DMAs the file blocks directly into DDR5 RAM.',
        buses: ['cpu-ssd', 'cpu-ram'],
        reverseBuses: ['cpu-ssd'],
        components: ['ssd', 'cpu', 'ram'],
      },
      {
        label: '3. SSD fires a completion interrupt; the CPU wakes the app and reads the hot page cache.',
        buses: ['cpu-ram'],
        reverseBuses: ['cpu-ram'],
        components: ['ram', 'cpu'],
      },
    ],
  },
  {
    id: 'render-frame',
    label: 'Rendering a frame',
    icon: Monitor,
    summary: 'CPU prepares scene in RAM → streams command buffer over PCIe x16 → GPU draws frame.',
    chapter: { label: 'Read how the GPU works', to: '/coa/machine-gpu' },
    stages: [
      {
        label: '1. CPU runs game/UI logic and reads meshes and uniforms from DDR5 system memory.',
        buses: ['cpu-ram', 'vrm-cpu'],
        reverseBuses: ['cpu-ram'],
        components: ['vrm', 'cpu', 'ram'],
      },
      {
        label: '2. CPU submits draw calls and uploads fresh vertex/texture buffers over PCIe x16.',
        buses: ['cpu-gpu'],
        components: ['cpu', 'gpu'],
      },
      {
        label: '3. GPU warps shade millions of pixels and scan out the completed framebuffer to the display.',
        buses: ['cpu-gpu'],
        components: ['gpu'],
      },
    ],
  },
]

const ALL_PART2_CHAPTERS = [
  { label: 'Machine map', to: '/coa/machine-map' },
  { label: 'CPU', to: '/coa/machine-cpu' },
  { label: 'Memory', to: '/coa/machine-memory' },
  { label: 'Storage', to: '/coa/machine-storage' },
  { label: 'GPU', to: '/coa/machine-gpu' },
  { label: 'I/O and PCIe', to: '/coa/machine-io' },
  { label: 'Software meets hardware', to: '/coa/machine-software' },
  { label: 'End-to-end journeys', to: '/coa/machine-journeys' },
] as const

const OVERVIEW_CAMERA: Vec3 = [10.1, 8.9, 10.7]
const OVERVIEW_TARGET: Vec3 = [0, 0.2, 0.15]

export default function ExplorerPage() {
  const theme = useSceneTheme()
  const reducedMotion = useReducedMotionPref()
  const [searchParams] = useSearchParams()
  const requestedJourney = searchParams.get('journey')
  const [webglReady] = useState<boolean>(() => isWebglAvailable())

  const [hovered, setHovered] = useState<BoardComponentId | null>(null)
  const [selected, setSelected] = useState<BoardComponentId | null>(null)
  const [journeyId, setJourneyId] = useState<JourneyId | null>(() =>
    JOURNEYS.some((j) => j.id === requestedJourney) ? (requestedJourney as JourneyId) : null,
  )
  const [journeyStageIdx, setJourneyStageIdx] = useState(0)
  const [resetNonce, setResetNonce] = useState(0)

  const activeJourney = JOURNEYS.find((j) => j.id === journeyId) ?? null
  const currentStage = activeJourney?.stages[journeyStageIdx] ?? null
  const selectedInfo = selected ? COMPONENTS[selected] : null

  // Advance active journey stages on a steady cadence
  useEffect(() => {
    if (!activeJourney || reducedMotion) return
    const id = window.setInterval(() => {
      setJourneyStageIdx((prev) => (prev + 1) % activeJourney.stages.length)
    }, 3400)
    return () => window.clearInterval(id)
  }, [activeJourney, reducedMotion])

  const startJourney = useCallback((id: JourneyId) => {
    setSelected(null)
    setJourneyId(id)
    setJourneyStageIdx(0)
    setResetNonce((n) => n + 1)
  }, [])

  const stopJourney = useCallback(() => {
    setJourneyId(null)
    setJourneyStageIdx(0)
  }, [])

  const focusComponent = useCallback((id: BoardComponentId) => {
    setJourneyId(null)
    setSelected(id)
  }, [])

  const resetView = useCallback(() => {
    setSelected(null)
    setJourneyId(null)
    setResetNonce((n) => n + 1)
  }, [])

  const cameraPos: Vec3 = selectedInfo ? selectedInfo.camera : OVERVIEW_CAMERA
  const cameraTarget: Vec3 = selectedInfo ? selectedInfo.target : OVERVIEW_TARGET

  const activeBuses: readonly BoardBusId[] = currentStage
    ? currentStage.buses
    : selected === 'cpu'
      ? ['cpu-ram', 'cpu-gpu', 'cpu-ssd']
      : selected === 'ram'
        ? ['cpu-ram']
        : selected === 'gpu'
          ? ['cpu-gpu']
          : selected === 'ssd'
            ? ['cpu-ssd']
            : selected === 'vrm'
              ? ['vrm-cpu']
              : selected === 'chipset'
                ? ['cpu-chipset', 'chipset-io']
                : selected === 'io'
                  ? ['chipset-io']
                  : []

  const activeComponents: readonly BoardComponentId[] = currentStage
    ? currentStage.components
    : selected
      ? [selected]
      : []

  return (
    <div className="mx-auto max-w-[88rem] px-4 pb-16 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="coa-crumb pt-6 text-sm">
        <Link to="/coa">Chapter map</Link>
        <span className="text-silk-dim">3D machine explorer</span>
      </nav>

      <PageHeader
        title="Interactive machine explorer"
        lede="Orbit the motherboard, inspect any chip or bus, or trace live data packets for a key press, file open, or rendered frame."
        aside={
          <Button variant="outline" size="sm" onClick={resetView}>
            <RotateCcw className="size-3.5" aria-hidden />
            <span>Reset view</span>
          </Button>
        }
      />

      {/* Run a journey bar */}
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-[6px] border border-line-strong bg-mask-raised px-3.5 py-2.5">
        <span className="mr-1 text-sm font-semibold text-silk">Run a journey:</span>
        {JOURNEYS.map((j) => {
          const Icon = j.icon
          const active = journeyId === j.id
          return (
            <Button
              key={j.id}
              size="sm"
              variant={active ? 'copper' : 'outline'}
              aria-pressed={active}
              onClick={() => (active ? stopJourney() : startJourney(j.id))}
            >
              <Icon className="size-3.5" aria-hidden />
              <span>{j.label}</span>
            </Button>
          )
        })}
        {activeJourney && (
          <Button size="sm" variant="ghost" onClick={stopJourney}>
            <Square className="size-3.5" aria-hidden />
            <span>Stop</span>
          </Button>
        )}
      </div>

      {/* Main full-width 3D stage + contextual inspector side panel */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[6px] border border-line-strong bg-mask-sunken sm:aspect-[16/10]">
            {webglReady ? (
              <WebglErrorBoundary
                fallback={
                  <div className="flex h-full items-center justify-center p-6 text-center text-sm text-silk-dim">
                    WebGL is unavailable on this device. Use the component buttons below to inspect each subsystem.
                  </div>
                }
              >
                <Canvas
                  role="img"
                  aria-label="Interactive 3D ATX motherboard explorer. Select a hardware component to inspect it or run a live bus journey."
                  dpr={[1, 1.75]}
                  frameloop={reducedMotion ? 'demand' : 'always'}
                  camera={{ position: [...OVERVIEW_CAMERA], fov: 36, near: 0.1, far: 120 }}
                  gl={{
                    antialias: true,
                    powerPreference: 'high-performance',
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.04,
                  }}
                  onPointerMissed={() => setSelected(null)}
                >
                  <HardwareLighting theme={theme} shadowScale={18} shadowY={-0.36} />
                  <CameraRig
                    cameraPos={cameraPos}
                    target={cameraTarget}
                    reducedMotion={reducedMotion}
                    minDistance={4.2}
                    maxDistance={19}
                    resetNonce={resetNonce}
                  />
                  <MotherboardAssembly
                    theme={theme}
                    explode={0}
                    activeComponents={activeComponents}
                    activeBuses={activeBuses}
                    reverseBuses={currentStage?.reverseBuses}
                    hoveredComponent={hovered}
                    selectedComponent={selected}
                    reducedMotion={reducedMotion}
                    playing={!reducedMotion}
                    onHover={setHovered}
                    onSelect={focusComponent}
                  />
                </Canvas>
              </WebglErrorBoundary>
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-center text-sm text-silk-dim">
                WebGL is unavailable on this device. Choose any component below to inspect its specs and chapters.
              </div>
            )}

            {/* Hover readout pill */}
            {hovered && (
              <div
                aria-live="polite"
                className="pointer-events-none absolute left-3 top-3 rounded-[4px] border border-copper bg-mask-raised/95 px-3 py-1.5 text-xs text-silk backdrop-blur-xs"
              >
                <span className="font-mono text-copper-bright">{COMPONENTS[hovered].designator}</span>{' '}
                <span className="font-semibold">{COMPONENTS[hovered].name}</span>
              </div>
            )}

            {/* Active journey stage overlay banner */}
            {activeJourney && currentStage && (
              <div
                aria-live="polite"
                className="absolute inset-x-3 bottom-3 rounded-[5px] border border-copper bg-mask-raised/95 px-3.5 py-2.5 backdrop-blur-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-copper-bright">
                    Journey: {activeJourney.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {activeJourney.stages.map((st, idx) => (
                      <button
                        key={st.label}
                        type="button"
                        onClick={() => setJourneyStageIdx(idx)}
                        aria-label={`Journey stage ${idx + 1}`}
                        aria-current={idx === journeyStageIdx ? 'step' : undefined}
                        className={cn(
                          'h-2 rounded-full transition-all',
                          idx === journeyStageIdx ? 'w-5 bg-copper-bright' : 'w-2 bg-line-strong hover:bg-copper',
                        )}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-1 text-sm text-silk">{currentStage.label}</p>
              </div>
            )}
          </div>

          {/* Keyboard-accessible component quick-focus strip */}
          <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0" aria-label="Focus motherboard components">
            {COMPONENT_ORDER.map((id) => {
              const info = COMPONENTS[id]
              const isSelected = selected === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => focusComponent(id)}
                  aria-pressed={isSelected}
                  className={cn(
                    'rounded-[4px] border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright',
                    isSelected
                      ? 'border-copper bg-copper text-mask'
                      : 'border-line-strong bg-mask-raised text-silk-dim hover:border-copper hover:text-silk',
                  )}
                >
                  <span className="font-mono">{info.designator}</span> {info.name.split(' (')[0]}
                </button>
              )
            })}
          </fieldset>
        </div>

        {/* Side inspector panel */}
        <aside className="flex flex-col justify-between gap-5 rounded-[6px] border border-line-strong bg-mask-raised p-5">
          {selectedInfo ? (
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs text-copper-bright">{selectedInfo.designator}</span>
                <button
                  type="button"
                  onClick={resetView}
                  className="text-xs text-silk-dim underline decoration-copper underline-offset-4 hover:text-silk"
                >
                  Overview
                </button>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-silk">{selectedInfo.name}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-silk-dim">{selectedInfo.summary}</p>

              <h3 className="mt-5 font-display text-sm font-bold text-silk">Key facts</h3>
              <ul className="mt-2 list-disc space-y-2 pl-4 text-sm text-silk-dim">
                {selectedInfo.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>

              <h3 className="mt-5 font-display text-sm font-bold text-silk">Related chapters</h3>
              <div className="mt-2 flex flex-col gap-1.5">
                {selectedInfo.chapters.map((ch) => (
                  <Link
                    key={ch.to}
                    to={ch.to}
                    className="rounded-[4px] border border-line bg-mask-sunken px-3 py-2 text-sm text-silk underline decoration-copper underline-offset-4 transition-colors hover:border-copper"
                  >
                    {ch.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : activeJourney ? (
            <div>
              <span className="text-xs font-medium text-copper-bright">Live bus trace</span>
              <h2 className="mt-1 font-display text-xl font-bold text-silk">{activeJourney.label}</h2>
              <p className="mt-2 text-sm text-silk-dim">{activeJourney.summary}</p>
              <ol className="mt-4 space-y-2 text-sm">
                {activeJourney.stages.map((st, idx) => (
                  <li key={st.label}>
                    <button
                      type="button"
                      onClick={() => setJourneyStageIdx(idx)}
                      className={cn(
                        'w-full rounded-[4px] border px-3 py-2 text-left transition-colors',
                        idx === journeyStageIdx
                          ? 'border-copper bg-mask-sunken text-silk'
                          : 'border-line bg-mask-raised text-silk-dim hover:border-copper',
                      )}
                    >
                      {st.label}
                    </button>
                  </li>
                ))}
              </ol>
              <div className="mt-4">
                <Link
                  to={activeJourney.chapter.to}
                  className="text-sm text-copper underline underline-offset-4 hover:text-copper-bright"
                >
                  {activeJourney.chapter.label}
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="inline-flex items-center gap-2 text-copper-bright">
                <Cpu className="size-4" aria-hidden />
                <span className="text-xs font-medium">Board inspector</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-silk">Select any component</h2>
              <p className="mt-2 text-sm leading-relaxed text-silk-dim">
                Click the CPU, DDR5 memory sticks, GPU, M.2 SSD, VRM, chipset, or rear I/O on the board to fly in
                and inspect how it connects to the rest of the machine.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-silk-dim">
                Or pick a journey above to watch data packets travel across the real copper buses.
              </p>
            </div>
          )}

          {/* Complete Part 2 chapter directory */}
          <div className="border-t border-line pt-4">
            <h3 className="font-display text-sm font-bold text-silk">Part 2: The working machine</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ALL_PART2_CHAPTERS.map((ch) => (
                <Link
                  key={ch.to}
                  to={ch.to}
                  className="rounded-[4px] border border-line bg-mask-sunken px-2.5 py-1 text-xs text-silk-dim transition-colors hover:border-copper hover:text-silk"
                >
                  {ch.label}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
