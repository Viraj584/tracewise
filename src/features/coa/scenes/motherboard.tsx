import type { SceneProps } from '../SceneSlot'
import {
  MotherboardAssembly,
  SceneShell,
  type BoardBusId,
  type BoardComponentId,
  type SceneStep,
} from './kit'

interface BoardStep extends SceneStep {
  explode: number
  activeComponents: readonly BoardComponentId[]
  activeBuses: readonly BoardBusId[]
  reverseBuses?: readonly BoardBusId[]
}

const STEPS: readonly BoardStep[] = [
  {
    id: 'exploded',
    title: 'Exploded motherboard topology',
    metric: '10-layer FR-4 PCB',
    caption:
      'Socketed components lift off the blue soldermask substrate to expose their physical interconnects: gold LGA pads under the CPU, keyed DIMM fingers, the metal-reinforced PCIe x16 slot, and the M.2 NVMe connector.',
    camera: [10.4, 9.0, 10.8],
    target: [0, 0.45, 0.15],
    durationMs: 5600,
    explode: 1,
    activeComponents: ['cpu', 'ram', 'gpu', 'ssd', 'chipset'],
    activeBuses: [],
  },
  {
    id: 'vrm-power',
    title: 'VRM steps 12 V down to ~1.1 V',
    metric: '12 V to ~1.1 V, 100+ A',
    caption:
      'Multi-phase voltage regulator modules (chokes, MOSFET stages, and solid capacitors beside the heatsink) switch 12 V from the power supply down to ~1.1 V at over 100 A directly into the CPU socket power planes.',
    camera: [-5.6, 5.1, -0.4],
    target: [-1.8, 0.35, -1.55],
    durationMs: 5400,
    explode: 0,
    activeComponents: ['vrm', 'cpu'],
    activeBuses: ['vrm-cpu'],
  },
  {
    id: 'memory-bus',
    title: 'Dual-channel DDR5 memory bus',
    metric: '2 × 64-bit, ~70–90 GB/s',
    caption:
      'Length-matched copper traces wire the CPU integrated memory controller straight to the DDR5 DIMM channels. Two independent 64-bit channels transfer cache lines in parallel without going through the chipset.',
    camera: [4.8, 5.2, -5.2],
    target: [1.35, 0.45, -1.45],
    durationMs: 5400,
    explode: 0,
    activeComponents: ['cpu', 'ram'],
    activeBuses: ['cpu-ram'],
  },
  {
    id: 'pcie-gpu',
    title: 'Direct PCIe x16 link to the GPU',
    metric: '16 lanes, ~32–64 GB/s',
    caption:
      'Sixteen dedicated high-speed differential PCIe lanes run straight from the CPU die to the graphics card slot, streaming geometry, textures, and command buffers at ~32 GB/s (Gen4) or ~64 GB/s (Gen5) each way.',
    camera: [-5.5, 4.9, 6.2],
    target: [-1.15, 0.65, 0.95],
    durationMs: 5400,
    explode: 0,
    activeComponents: ['cpu', 'gpu'],
    activeBuses: ['cpu-gpu'],
  },
  {
    id: 'nvme-m2',
    title: 'CPU-attached M.2 NVMe storage',
    metric: 'PCIe x4, ~7 GB/s',
    caption:
      'Four dedicated PCIe lanes connect the primary M.2 slot directly to the processor, letting the NVMe controller DMA blocks straight into system memory without sharing bandwidth with slower peripherals.',
    camera: [4.6, 4.4, 3.6],
    target: [1.55, 0.25, 0.45],
    durationMs: 5400,
    explode: 0,
    activeComponents: ['cpu', 'ssd'],
    activeBuses: ['cpu-ssd'],
    reverseBuses: ['cpu-ssd'],
  },
  {
    id: 'chipset-io',
    title: 'Chipset hub and rear I/O fabric',
    metric: 'DMI link to USB, NIC, SATA',
    caption:
      'The platform controller hub (chipset) aggregates USB ports, Ethernet, audio, and SATA drives over a shared DMI uplink to the CPU, saving precious high-speed pins on the processor package.',
    camera: [5.4, 6.2, 7.6],
    target: [0.3, 0.35, 1.3],
    durationMs: 5600,
    explode: 0,
    activeComponents: ['cpu', 'chipset', 'io'],
    activeBuses: ['cpu-chipset', 'chipset-io'],
    reverseBuses: ['cpu-chipset', 'chipset-io'],
  },
]

export default function Scene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="Motherboard architecture"
      ariaLabel="Interactive 3D motherboard showing the CPU socket, VRM, DDR5 DIMMs, M.2 NVMe SSD, PCIe x16 GPU, chipset, and illuminated copper data buses"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={37}
      minDistance={4}
      maxDistance={20}
      shadowScale={18}
      shadowY={-0.36}
      renderScene={({ stepIndex, theme, reducedMotion, playing }) => {
        const current = STEPS[stepIndex] ?? STEPS[0]
        return (
          <MotherboardAssembly
            theme={theme}
            explode={current.explode}
            activeComponents={current.activeComponents}
            activeBuses={current.activeBuses}
            reverseBuses={current.reverseBuses}
            reducedMotion={reducedMotion}
            playing={playing}
          />
        )
      }}
    />
  )
}
