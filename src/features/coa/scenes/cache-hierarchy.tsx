import { useRef } from 'react'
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
  type Vec3,
} from './kit'

type TierId = 'reg' | 'l1' | 'l2' | 'l3' | 'dram'

interface CacheStep extends SceneStep {
  activeTiers: readonly TierId[]
  warmTiers: readonly TierId[]
  missTier?: TierId
  activeLink: 'none' | 'reg-l1' | 'l1-l2' | 'l2-l3' | 'l3-dram' | 'fill-back' | 'l1-hit'
  probeStartX: number
  probeEndX: number
}

// Physical X spacing grows with latency (log-compressed so all 5 levels fit cleanly)
const TIER_X: Record<TierId, number> = {
  reg: -5.4,
  l1: -4.15,
  l2: -2.4,
  l3: 0.45,
  dram: 5.15,
}

const STEPS: readonly CacheStep[] = [
  {
    id: 'hierarchy',
    title: 'Distance equals latency across the memory hierarchy',
    metric: '0.3 ns → 80 ns (~250×)',
    caption:
      'Physical distance from the ALU mirrors real access latency: tiny register files sit ~0.3 ns away, SRAM caches step out through L1, L2, and L3, while gigabytes of main DRAM sit far across the motherboard bus.',
    camera: [0.2, 6.2, 11.4],
    target: [0, 0.45, 0],
    durationMs: 5600,
    activeTiers: ['reg', 'l1', 'l2', 'l3', 'dram'],
    warmTiers: [],
    activeLink: 'none',
    probeStartX: TIER_X.reg,
    probeEndX: TIER_X.reg,
  },
  {
    id: 'l1-miss',
    title: 'Load starts: L1 tag check misses',
    metric: 'L1: 64 KB, ~1 ns (4 cycles)',
    caption:
      'A load instruction requests address 0x7f40. The core probes L1D right beside the register file; the tag misses in ~4 cycles, so the request immediately forwards outward to L2.',
    camera: [-4.2, 3.6, 5.1],
    target: [-3.9, 0.35, 0],
    durationMs: 5200,
    activeTiers: ['reg', 'l1'],
    warmTiers: [],
    missTier: 'l1',
    activeLink: 'reg-l1',
    probeStartX: TIER_X.reg,
    probeEndX: TIER_X.l1,
  },
  {
    id: 'l2-l3-miss',
    title: 'Walking down L2 and shared L3',
    metric: 'L2 ~4 ns, L3 ~12 ns',
    caption:
      'Private L2 (1 MB) misses after ~12–14 cycles, sending the request down the ring interconnect to shared L3 (32 MB). After ~40 cycles, L3 also misses and hands off to the memory controller.',
    camera: [-1.1, 4.3, 6.4],
    target: [-0.95, 0.4, 0],
    durationMs: 5400,
    activeTiers: ['l2', 'l3'],
    warmTiers: [],
    missTier: 'l3',
    activeLink: 'l2-l3',
    probeStartX: TIER_X.l1,
    probeEndX: TIER_X.l3,
  },
  {
    id: 'dram-trip',
    title: 'Long trek across the PCB to DRAM',
    metric: 'DRAM: 32 GB, ~70–100 ns',
    caption:
      'Leaving the silicon die costs an order of magnitude more time. The memory request crosses the motherboard’s copper DDR5 channel to reach the DIMM stick — over 200 CPU clock cycles away.',
    camera: [3.2, 4.7, 7.6],
    target: [2.8, 0.55, 0],
    durationMs: 5600,
    activeTiers: ['l3', 'dram'],
    warmTiers: [],
    activeLink: 'l3-dram',
    probeStartX: TIER_X.l3,
    probeEndX: TIER_X.dram,
  },
  {
    id: 'fill-back',
    title: '64-byte cache line fills back through every level',
    metric: '64-byte burst (8 × 8 B)',
    caption:
      'DRAM never fetches just one variable — it bursts an entire 64-byte cache line back across the bus, installing a copy in L3, L2, and L1 on its way into the destination register.',
    camera: [-0.2, 5.6, 10.6],
    target: [0, 0.5, 0],
    durationMs: 5800,
    activeTiers: ['dram', 'l3', 'l2', 'l1', 'reg'],
    warmTiers: ['l3', 'l2', 'l1'],
    activeLink: 'fill-back',
    probeStartX: TIER_X.dram,
    probeEndX: TIER_X.reg,
  },
  {
    id: 'l1-hit',
    title: 'Next access hits warm in L1 (spatial locality)',
    metric: 'L1 hit, ~1 ns (~80× faster)',
    caption:
      'When the next loop iteration reads the adjacent element at 0x7f48, that byte is already sitting inside the warm 64-byte line in L1 — returning in ~1 ns without touching L2, L3, or DRAM.',
    camera: [-4.5, 3.3, 4.6],
    target: [-4.7, 0.35, 0],
    durationMs: 5400,
    activeTiers: ['reg', 'l1'],
    warmTiers: ['l3', 'l2', 'l1'],
    activeLink: 'l1-hit',
    probeStartX: TIER_X.l1,
    probeEndX: TIER_X.reg,
  },
]

const LINK_REG_L1: readonly Vec3[] = [
  [TIER_X.reg + 0.35, 0.08, 0],
  [TIER_X.l1 - 0.45, 0.08, 0],
]
const LINK_L1_L2: readonly Vec3[] = [
  [TIER_X.l1 + 0.45, 0.08, 0],
  [TIER_X.l2 - 0.65, 0.08, 0],
]
const LINK_L2_L3: readonly Vec3[] = [
  [TIER_X.l2 + 0.65, 0.08, 0],
  [TIER_X.l3 - 1.0, 0.08, 0],
]
const LINK_L3_DRAM: readonly Vec3[] = [
  [TIER_X.l3 + 1.0, 0.08, 0],
  [2.5, 0.08, 0],
  [3.0, 0.08, -0.3],
  [TIER_X.dram - 0.35, 0.08, -0.3],
]

function CacheHierarchyWorld({
  step,
  theme,
  reducedMotion,
  playing,
}: {
  step: CacheStep
  theme: SceneTheme
  reducedMotion: boolean
  playing: boolean
}) {
  const probeRef = useRef<THREE.Group | null>(null)
  const travelRef = useRef(0)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    if (!probeRef.current) return
    const moving = step.probeStartX !== step.probeEndX
    if (!moving) {
      probeRef.current.visible = false
      return
    }
    probeRef.current.visible = true
    if (reducedMotion || !playing) {
      travelRef.current = 0.55
    } else {
      travelRef.current = (travelRef.current + dt * 0.55) % 1
    }
    const x = THREE.MathUtils.lerp(step.probeStartX, step.probeEndX, travelRef.current)
    const arcY = 0.65 + Math.sin(travelRef.current * Math.PI) * 0.32
    probeRef.current.position.set(x, arcY, 0)
  })

  const isActive = (t: TierId) => step.activeTiers.includes(t)
  const isWarm = (t: TierId) => step.warmTiers.includes(t)
  const isMiss = (t: TierId) => step.missTier === t
  const fillReverse = step.activeLink === 'fill-back' || step.activeLink === 'l1-hit'

  return (
    <group>
      {/* Long stepped PCB bridge showing physical latency corridor */}
      <PcbBoard
        width={13.2}
        depth={4.8}
        thickness={0.14}
        position={[0, 0, 0]}
        theme={theme}
      />

      {/* Silicon die boundary plate covering Registers + L1 + L2 + L3 */}
      <mesh position={[-2.25, 0.09, 0]}>
        <boxGeometry args={[7.4, 0.04, 3.6]} />
        <meshPhysicalMaterial
          color={METALS.silicon}
          roughness={0.22}
          metalness={0.68}
          clearcoat={0.75}
        />
      </mesh>
      <SilkLabel position={[-5.7, 0.116, 1.56]} fontSize={0.13} color={theme.silkDim} anchorX="left">
        CPU SILICON DIE
      </SilkLabel>
      <SilkLabel position={[3.35, 0.082, 1.56]} fontSize={0.13} color={theme.silkDim} anchorX="left">
        MOTHERBOARD BUS
      </SilkLabel>

      {/* Latency ruler ticks along front edge */}
      {(
        [
          ['~0.3 ns', TIER_X.reg],
          ['~1 ns', TIER_X.l1],
          ['~4 ns', TIER_X.l2],
          ['~12 ns', TIER_X.l3],
          ['~80 ns', TIER_X.dram],
        ] as const
      ).map(([lbl, x]) => (
        <SilkLabel key={lbl} position={[x, 0.085, 2.02]} fontSize={0.16} color={theme.copperBright}>
          {lbl}
        </SilkLabel>
      ))}

      {/* Tier 1: Registers */}
      <ChipPackage
        width={0.68}
        height={0.22}
        depth={0.95}
        position={[TIER_X.reg, 0.22, 0]}
        theme={theme}
        label="REGS"
        active={isActive('reg')}
      />
      <SilkLabel position={[TIER_X.reg, 0.12, -0.82]} fontSize={0.11} color={theme.silkDim}>
        ~1 KB
      </SilkLabel>

      {/* Tier 2: L1 Cache */}
      <ChipPackage
        width={0.92}
        height={0.34}
        depth={1.35}
        position={[TIER_X.l1, 0.28, 0]}
        theme={theme}
        label="L1"
        active={isActive('l1') || isWarm('l1')}
        emissiveColor={isMiss('l1') ? theme.led : theme.copper}
        emissiveIntensity={isMiss('l1') ? 0.65 : isWarm('l1') ? 0.55 : isActive('l1') ? 0.35 : 0}
      />
      <SilkLabel position={[TIER_X.l1, 0.12, -1.0]} fontSize={0.11} color={theme.silkDim}>
        64 KB
      </SilkLabel>

      {/* Tier 3: L2 Cache */}
      <ChipPackage
        width={1.32}
        height={0.52}
        depth={1.85}
        position={[TIER_X.l2, 0.37, 0]}
        theme={theme}
        label="L2"
        active={isActive('l2') || isWarm('l2')}
        emissiveColor={theme.copper}
        emissiveIntensity={isWarm('l2') ? 0.5 : isActive('l2') ? 0.32 : 0}
      />
      <SilkLabel position={[TIER_X.l2, 0.12, -1.25]} fontSize={0.11} color={theme.silkDim}>
        1 MB
      </SilkLabel>

      {/* Tier 4: Shared L3 Cache (multi-slice stacked SRAM) */}
      <ChipPackage
        width={1.95}
        height={0.82}
        depth={2.45}
        position={[TIER_X.l3, 0.52, 0]}
        theme={theme}
        label="L3 SHARED"
        active={isActive('l3') || isWarm('l3')}
        emissiveColor={isMiss('l3') ? theme.led : theme.copper}
        emissiveIntensity={isMiss('l3') ? 0.55 : isWarm('l3') ? 0.45 : isActive('l3') ? 0.3 : 0}
      />
      <SilkLabel position={[TIER_X.l3, 0.12, -1.52]} fontSize={0.11} color={theme.silkDim}>
        32 MB
      </SilkLabel>

      {/* Tier 5: Off-chip DRAM DIMM pair */}
      <group position={[TIER_X.dram, 0.08, 0]}>
        <DimmModule
          position={[-0.22, 0.08, 0]}
          length={3.25}
          height={1.15}
          theme={theme}
          label="DDR5 16GB"
          active={isActive('dram')}
        />
        <DimmModule
          position={[0.26, 0.08, 0]}
          length={3.25}
          height={1.15}
          theme={theme}
          label="DDR5 16GB"
          active={isActive('dram')}
        />
      </group>
      <SilkLabel position={[TIER_X.dram, 0.085, -1.95]} fontSize={0.11} color={theme.silkDim}>
        32 GB DRAM
      </SilkLabel>

      {/* Warm 64B cache-line slot markers that appear after fill-back */}
      {(['l1', 'l2', 'l3'] as const).map((tier) => {
        if (!isWarm(tier)) return null
        const h = tier === 'l1' ? 0.48 : tier === 'l2' ? 0.66 : 0.96
        return (
          <mesh key={`warm-${tier}`} position={[TIER_X[tier], h, 0.42]}>
            <boxGeometry args={[0.42, 0.05, 0.14]} />
            <meshStandardMaterial
              color={theme.copperBright}
              emissive={theme.copperBright}
              emissiveIntensity={1.2}
            />
          </mesh>
        )
      })}

      {/* Travelling 64-byte request / cache-line capsule */}
      <group ref={probeRef}>
        <mesh>
          <boxGeometry args={[0.42, 0.14, 0.24]} />
          <meshStandardMaterial
            color={theme.copperBright}
            emissive={theme.copperBright}
            emissiveIntensity={1.45}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Copper buses connecting every level */}
      <TraceBus
        points={LINK_REG_L1}
        lanes={4}
        laneSpacing={0.08}
        active={step.activeLink === 'reg-l1' || step.activeLink === 'fill-back' || step.activeLink === 'l1-hit'}
        reverse={fillReverse}
        packets={2}
        speed={0.9}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={LINK_L1_L2}
        lanes={4}
        laneSpacing={0.085}
        active={step.activeLink === 'l1-l2' || step.activeLink === 'l2-l3' || step.activeLink === 'fill-back'}
        reverse={fillReverse}
        packets={3}
        speed={0.78}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={LINK_L2_L3}
        lanes={4}
        laneSpacing={0.09}
        active={step.activeLink === 'l2-l3' || step.activeLink === 'fill-back'}
        reverse={fillReverse}
        packets={3}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={LINK_L3_DRAM}
        lanes={5}
        laneSpacing={0.095}
        active={step.activeLink === 'l3-dram' || step.activeLink === 'fill-back'}
        reverse={fillReverse}
        packets={4}
        speed={0.5}
        color={theme.copper}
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
      title="The memory cache hierarchy"
      ariaLabel="Interactive 3D cache hierarchy showing registers, L1, L2, L3 SRAM, and off-chip DDR5 DRAM spaced by access latency as a load misses down to DRAM and fills a 64-byte cache line back"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={38}
      minDistance={3.4}
      maxDistance={19}
      shadowScale={18}
      shadowY={-0.08}
      renderScene={({ stepIndex, theme, reducedMotion, playing }) => (
        <CacheHierarchyWorld
          step={STEPS[stepIndex] ?? STEPS[0]}
          theme={theme}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      )}
    />
  )
}
