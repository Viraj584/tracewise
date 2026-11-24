import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneProps } from '../SceneSlot'
import {
  ChipPackage,
  METALS,
  PcbBoard,
  SceneShell,
  SilkLabel,
  TraceBus,
  type SceneStep,
  type SceneTheme,
  type Vec3,
} from './kit'

type StageKey =
  | 'fetch'
  | 'decode'
  | 'uop'
  | 'rename'
  | 'rob'
  | 'scheduler'
  | 'ports'
  | 'retire'

interface OooStep extends SceneStep {
  activeStages: readonly StageKey[]
  activeBus: 'fetch' | 'uop' | 'rename' | 'alloc' | 'issue' | 'bypass' | 'retire'
  robFilled: number
  robRetired: number
}

const STEPS: readonly OooStep[] = [
  {
    id: 'fetch',
    title: 'Instruction fetch and branch prediction',
    metric: '16–32 B / cycle',
    caption:
      'Every cycle, the front-end pulls raw instruction bytes from L1I while the branch predictor speculatively guesses which path a branch will take so the pipeline never waits for a branch to resolve.',
    camera: [-5.8, 4.4, 4.8],
    target: [-3.4, 0.25, -0.3],
    durationMs: 5200,
    activeStages: ['fetch'],
    activeBus: 'fetch',
    robFilled: 6,
    robRetired: 2,
  },
  {
    id: 'decode-uop',
    title: 'Decode vs µop cache shortcut',
    metric: '4–6 µops / cycle',
    caption:
      'Variable-length machine instructions decode into fixed-width micro-ops (µops). Hot loops hit the µop cache directly, bypassing the power-hungry decoders and shortening branch-mispredict recovery.',
    camera: [-3.6, 4.2, 5.2],
    target: [-1.8, 0.25, 0.1],
    durationMs: 5400,
    activeStages: ['decode', 'uop'],
    activeBus: 'uop',
    robFilled: 10,
    robRetired: 2,
  },
  {
    id: 'rename',
    title: 'Register rename breaks false dependencies',
    metric: '16 arch → ~224 phys regs',
    caption:
      'The Register Alias Table maps architectural names (r0–r15) onto a large pool of physical registers. Two instructions writing the same architectural register get separate physical slots, eliminating WAR and WAW hazards.',
    camera: [-1.4, 4.1, 4.9],
    target: [-0.25, 0.25, -0.2],
    durationMs: 5600,
    activeStages: ['rename'],
    activeBus: 'rename',
    robFilled: 14,
    robRetired: 3,
  },
  {
    id: 'rob-alloc',
    title: 'Allocate into Reorder Buffer and schedulers',
    metric: '256–512 ROB entries',
    caption:
      'Renamed µops enter the Reorder Buffer (ROB) strictly in program order at its tail pointer, while simultaneously queuing in the scheduler (reservation stations) to wait for their source operands.',
    camera: [1.3, 4.8, 5.6],
    target: [0.95, 0.25, 0.2],
    durationMs: 5600,
    activeStages: ['rob', 'scheduler'],
    activeBus: 'alloc',
    robFilled: 18,
    robRetired: 4,
  },
  {
    id: 'ooo-issue',
    title: 'Out-of-order issue to parallel execution ports',
    metric: '6–8 execution ports / cycle',
    caption:
      'The moment a µop’s inputs are ready, the scheduler dispatches it to any matching execution port — ALU, Multiply, Load, Store, or Branch — even if older instructions ahead of it are still stalled on memory.',
    camera: [4.8, 4.4, 5.1],
    target: [2.75, 0.25, 0.2],
    durationMs: 5600,
    activeStages: ['scheduler', 'ports'],
    activeBus: 'issue',
    robFilled: 20,
    robRetired: 5,
  },
  {
    id: 'forward',
    title: 'Execution and bypass forwarding network',
    metric: '0-cycle wakeup bypass',
    caption:
      'Completed values broadcast over the copper forwarding bus straight back to waiting µops in the scheduler before even writing the physical register file, waking dependent chains on the very next cycle.',
    camera: [3.2, 5.4, 6.2],
    target: [1.85, 0.25, 0.55],
    durationMs: 5400,
    activeStages: ['ports', 'scheduler'],
    activeBus: 'bypass',
    robFilled: 21,
    robRetired: 7,
  },
  {
    id: 'retire',
    title: 'In-order retirement at the ROB head',
    metric: '4–8 µops committed / cycle',
    caption:
      'Although µops executed out of order, the ROB head commits completed instructions strictly in original program order. If a speculation was wrong, everything younger flushes cleanly with zero corrupt state.',
    camera: [1.4, 4.9, -5.6],
    target: [0.85, 0.25, -1.35],
    durationMs: 5600,
    activeStages: ['rob', 'retire'],
    activeBus: 'retire',
    robFilled: 22,
    robRetired: 13,
  },
]

const PORT_LABELS = [
  'P0 ALU/VEC',
  'P1 ALU/MUL',
  'P2 LOAD',
  'P3 LOAD',
  'P4 STORE',
  'P5 BRANCH',
] as const

const BUS_FETCH_DECODE: readonly Vec3[] = [
  [-3.8, 0.08, -0.55],
  [-2.6, 0.08, -0.55],
]
const BUS_UOP_BYPASS: readonly Vec3[] = [
  [-3.8, 0.08, 0.55],
  [-2.5, 0.08, 0.95],
  [-1.1, 0.08, 0.95],
  [-0.55, 0.08, 0.3],
]
const BUS_DECODE_RENAME: readonly Vec3[] = [
  [-1.7, 0.08, -0.55],
  [-1.05, 0.08, -0.55],
  [-0.6, 0.08, -0.15],
]
const BUS_RENAME_SCHED: readonly Vec3[] = [
  [0.15, 0.08, 0.2],
  [0.95, 0.08, 0.95],
]
const BUS_RENAME_ROB: readonly Vec3[] = [
  [0.15, 0.08, -0.25],
  [0.75, 0.08, -1.15],
]
const BUS_SCHED_PORTS: readonly Vec3[] = [
  [1.85, 0.08, 1.05],
  [2.85, 0.08, 1.05],
  [3.25, 0.08, 0.45],
]
const BUS_BYPASS_BACK: readonly Vec3[] = [
  [3.55, 0.08, 1.65],
  [3.55, 0.08, 2.35],
  [1.25, 0.08, 2.35],
  [1.25, 0.08, 1.65],
]
const BUS_ROB_RETIRE: readonly Vec3[] = [
  [2.15, 0.08, -1.45],
  [3.25, 0.08, -1.45],
  [3.65, 0.08, -1.85],
]

function OooCoreWorld({
  step,
  theme,
  reducedMotion,
  playing,
}: {
  step: OooStep
  theme: SceneTheme
  reducedMotion: boolean
  playing: boolean
}) {
  const robInstRef = useRef<THREE.InstancedMesh | null>(null)
  const portPulseRef = useRef<THREE.InstancedMesh | null>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const colorObj = useMemo(() => new THREE.Color(), [])

  const ROB_SLOTS = 24

  // Update ROB instanced slots based on filled & retired counts
  useEffect(() => {
    const mesh = robInstRef.current
    if (!mesh) return
    const cols = 8
    for (let i = 0; i < ROB_SLOTS; i++) {
      const r = Math.floor(i / cols)
      const c = i % cols
      const x = 0.35 + c * 0.24
      const z = -1.95 + r * 0.36
      const isRetired = i < step.robRetired
      const isInFlight = i >= step.robRetired && i < step.robFilled
      const h = isInFlight ? 0.17 : isRetired ? 0.1 : 0.055
      dummy.position.set(x, 0.12 + h / 2, z)
      dummy.scale.set(0.18, h, 0.24)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)

      if (isRetired) {
        colorObj.set(theme.tin)
      } else if (isInFlight) {
        colorObj.set(theme.copperBright)
      } else {
        colorObj.set(theme.chipEdge)
      }
      mesh.setColorAt(i, colorObj)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [step.robFilled, step.robRetired, theme.tin, theme.copperBright, theme.chipEdge, dummy, colorObj])

  // Animate out-of-order execution port bursts
  useFrame((state) => {
    const mesh = portPulseRef.current
    if (!mesh) return
    const t = reducedMotion || !playing ? 0.8 : state.clock.elapsedTime
    const activePorts = step.activeStages.includes('ports')
    for (let i = 0; i < PORT_LABELS.length; i++) {
      const z = -1.35 + i * 0.54
      // Out-of-order firing cadence: non-sequential phases per port
      const wave = activePorts ? Math.max(0, Math.sin(t * 3.4 + i * 1.9)) : 0.1
      const width = 0.12 + wave * 0.58
      dummy.position.set(3.45 + width / 2, 0.26, z)
      dummy.scale.set(width, 0.05, 0.16)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  const on = (k: StageKey) => step.activeStages.includes(k)

  return (
    <group>
      {/* Core die carrier PCB */}
      <PcbBoard
        width={10.8}
        depth={6.4}
        thickness={0.14}
        position={[0.1, 0, 0.1]}
        theme={theme}
        designator="OOO CORE PIPELINE · 6-WIDE"
      />

      {/* Stage 1: Fetch + Branch Predictor */}
      <ChipPackage
        width={1.35}
        height={0.24}
        depth={1.8}
        position={[-4.2, 0.19, 0]}
        theme={theme}
        label="FETCH + BP"
        designator="FE1"
        active={on('fetch')}
      />

      {/* Stage 2a: 4-Wide Decoder */}
      <ChipPackage
        width={1.25}
        height={0.22}
        depth={1.05}
        position={[-2.25, 0.18, -0.55]}
        theme={theme}
        label="DECODE x4"
        designator="FE2"
        active={on('decode')}
      />

      {/* Stage 2b: µop Cache shortcut */}
      <ChipPackage
        width={1.25}
        height={0.2}
        depth={0.82}
        position={[-2.25, 0.17, 0.92]}
        theme={theme}
        label="uOP CACHE"
        designator="UC"
        active={on('uop')}
      />

      {/* Stage 3: Register Rename (RAT) */}
      <ChipPackage
        width={1.15}
        height={0.26}
        depth={1.55}
        position={[-0.4, 0.2, 0]}
        theme={theme}
        label="RENAME RAT"
        designator="RN"
        active={on('rename')}
      />

      {/* Stage 4a: Reorder Buffer (ROB) physical tray + instanced entries */}
      <group>
        <mesh position={[1.19, 0.11, -1.59]}>
          <boxGeometry args={[2.16, 0.08, 1.32]} />
          <meshStandardMaterial
            color={theme.chip}
            roughness={0.42}
            emissive={theme.copper}
            emissiveIntensity={on('rob') ? 0.35 : 0}
          />
        </mesh>
        <SilkLabel position={[1.19, 0.16, -2.38]} fontSize={0.14} color={theme.silk}>
          REORDER BUFFER (ROB)
        </SilkLabel>
        <instancedMesh ref={robInstRef} args={[undefined, undefined, ROB_SLOTS]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial roughness={0.32} metalness={0.45} />
        </instancedMesh>
      </group>

      {/* Stage 4b: Out-of-Order Scheduler / Reservation Stations */}
      <ChipPackage
        width={1.95}
        height={0.24}
        depth={1.28}
        position={[1.25, 0.19, 1.1]}
        theme={theme}
        label="SCHEDULER / IQ"
        designator="RS"
        active={on('scheduler')}
      />

      {/* Stage 5: 6 Parallel Execution Ports */}
      <group>
        <SilkLabel position={[3.7, 0.09, -1.95]} fontSize={0.13} color={theme.silkDim}>
          EXECUTION PORTS
        </SilkLabel>
        {PORT_LABELS.map((lbl, idx) => {
          const z = -1.35 + idx * 0.54
          return (
            <ChipPackage
              key={lbl}
              width={1.55}
              height={0.18}
              depth={0.4}
              position={[3.75, 0.16, z]}
              theme={theme}
              label={lbl}
              active={on('ports')}
            />
          )
        })}
        {/* Instanced live execution activity bars atop the 6 ports */}
        <instancedMesh ref={portPulseRef} args={[undefined, undefined, PORT_LABELS.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={theme.copperBright}
            emissive={theme.copperBright}
            emissiveIntensity={1.25}
            roughness={0.2}
          />
        </instancedMesh>
      </group>

      {/* Stage 6: In-Order Retire / Commit unit */}
      <ChipPackage
        width={1.1}
        height={0.24}
        depth={0.85}
        position={[3.95, 0.19, -2.25]}
        theme={theme}
        label="RETIRE"
        designator="CMT"
        active={on('retire')}
      />

      {/* ---------------- Copper micro-buses linking pipeline stages ---------------- */}
      <TraceBus
        points={BUS_FETCH_DECODE}
        lanes={3}
        laneSpacing={0.08}
        active={step.activeBus === 'fetch'}
        packets={3}
        speed={0.75}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_UOP_BYPASS}
        lanes={2}
        laneSpacing={0.08}
        active={step.activeBus === 'uop'}
        packets={3}
        speed={0.75}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_DECODE_RENAME}
        lanes={3}
        laneSpacing={0.08}
        active={step.activeBus === 'uop' || step.activeBus === 'rename'}
        packets={3}
        speed={0.72}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_RENAME_SCHED}
        lanes={3}
        laneSpacing={0.08}
        active={step.activeBus === 'rename' || step.activeBus === 'alloc'}
        packets={3}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_RENAME_ROB}
        lanes={2}
        laneSpacing={0.08}
        active={step.activeBus === 'alloc'}
        packets={3}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_SCHED_PORTS}
        lanes={4}
        laneSpacing={0.08}
        active={step.activeBus === 'issue'}
        packets={4}
        speed={0.82}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_BYPASS_BACK}
        lanes={2}
        laneSpacing={0.08}
        active={step.activeBus === 'bypass'}
        packets={4}
        speed={0.85}
        color={METALS.gold}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={BUS_ROB_RETIRE}
        lanes={2}
        laneSpacing={0.08}
        active={step.activeBus === 'retire'}
        packets={3}
        speed={0.68}
        color={theme.tin}
        packetColor={theme.copperBright}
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
      title="Inside an out-of-order CPU core"
      ariaLabel="Interactive 3D out-of-order superscalar CPU core showing fetch, decode, micro-op cache, register rename, reorder buffer, schedulers, six execution ports, bypass forwarding, and in-order retirement"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={38}
      minDistance={3.5}
      maxDistance={17}
      shadowScale={16}
      shadowY={-0.08}
      renderScene={({ stepIndex, theme, reducedMotion, playing }) => (
        <OooCoreWorld
          step={STEPS[stepIndex] ?? STEPS[0]}
          theme={theme}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      )}
    />
  )
}
