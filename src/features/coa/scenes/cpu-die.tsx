import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { SceneProps } from '../SceneSlot'
import {
  METALS,
  PcbBoard,
  SceneShell,
  SilkLabel,
  SmdArray,
  TraceBus,
  type SceneStep,
  type SceneTheme,
  type SmdSpec,
  type Vec3,
} from './kit'

interface DieStep extends SceneStep {
  lidOpen: boolean
  highlight: 'package' | 'die' | 'cores' | 'l1l2' | 'l3ring' | 'imcio'
}

const STEPS: readonly DieStep[] = [
  {
    id: 'package',
    title: 'Packaged processor on LGA substrate',
    metric: '~37.5 × 37.5 mm, ~1700 pads',
    caption:
      'From the outside you only see the nickel-plated copper heat spreader (IHS) bonded to a multi-layer organic substrate surrounded by decoupling capacitors that stabilize high-frequency supply rails.',
    camera: [5.4, 4.6, 5.8],
    target: [0, 0.35, 0],
    durationMs: 5200,
    lidOpen: false,
    highlight: 'package',
  },
  {
    id: 'delid',
    title: 'Under the IHS: monolithic silicon die',
    metric: '~150 mm², billions of transistors',
    caption:
      'Lifting the heat spreader reveals the bare silicon die soldered to the substrate. Every functional unit — cores, SRAM caches, ring fabric, and memory controllers — is etched into this single crystalline rectangle.',
    camera: [4.8, 5.2, 5.1],
    target: [0, 0.3, 0],
    durationMs: 5400,
    lidOpen: true,
    highlight: 'die',
  },
  {
    id: 'cores',
    title: 'Eight symmetric CPU core tiles',
    metric: '8 cores, independent pipelines',
    caption:
      'Two four-core columns flank the central interconnect. Each core is a full out-of-order superscalar processor with its own branch predictor, decoders, rename engine, and execution units.',
    camera: [-3.9, 4.3, 3.6],
    target: [-0.95, 0.24, 0],
    durationMs: 5400,
    lidOpen: true,
    highlight: 'cores',
  },
  {
    id: 'l1-l2',
    title: 'Private L1 and L2 SRAM per core',
    metric: '64 KB L1 (~1 ns), 1 MB L2 (~4 ns)',
    caption:
      'Bolted directly onto each core tile are dense SRAM blocks: tiny L1 instruction and data caches (4 cycles away) backed by a private 1 MB L2 cache (~12–14 cycles) so cores rarely stall on shared traffic.',
    camera: [-2.8, 3.5, 2.7],
    target: [-0.65, 0.25, -0.45],
    durationMs: 5600,
    lidOpen: true,
    highlight: 'l1l2',
  },
  {
    id: 'l3-ring',
    title: 'Shared L3 slices and bidirectional ring bus',
    metric: '32 MB L3 (~12 ns) on ring fabric',
    caption:
      'Eight L3 cache slices sit down the center spine, linked by a high-bandwidth bidirectional ring interconnect. Any core can fetch a cache line from any slice — animated packets show a cross-die coherency hop.',
    camera: [0.4, 4.6, 4.4],
    target: [0, 0.24, 0],
    durationMs: 5600,
    lidOpen: true,
    highlight: 'l3ring',
  },
  {
    id: 'imc-io',
    title: 'On-die memory controller and PCIe I/O',
    metric: '2× DDR5 PHY, 20× PCIe lanes',
    caption:
      'Along the north and south die edges sit the dual-channel DDR memory controllers and the PCIe / DMI I/O complex, driving off-package electrical signals out through substrate vias to the motherboard.',
    camera: [4.2, 4.1, -4.4],
    target: [0, 0.24, -0.4],
    durationMs: 5600,
    lidOpen: true,
    highlight: 'imcio',
  },
]

const RING_PATH: readonly Vec3[] = [
  [-0.58, 0.295, -1.2],
  [0.58, 0.295, -1.2],
  [0.58, 0.295, 1.2],
  [-0.58, 0.295, 1.2],
  [-0.58, 0.295, -1.2],
]

const IMC_BUS_LEFT: readonly Vec3[] = [
  [-0.75, 0.16, -1.95],
  [-0.75, 0.16, -2.6],
  [-1.25, 0.16, -3.1],
]
const IMC_BUS_RIGHT: readonly Vec3[] = [
  [0.75, 0.16, -1.95],
  [0.75, 0.16, -2.6],
  [1.25, 0.16, -3.1],
]
const IO_BUS_BOTTOM: readonly Vec3[] = [
  [0, 0.16, 1.95],
  [0, 0.16, 2.7],
  [0.45, 0.16, 3.15],
]

function CpuDieWorld({
  step,
  theme,
  reducedMotion,
  playing,
}: {
  step: DieStep
  theme: SceneTheme
  reducedMotion: boolean
  playing: boolean
}) {
  const ihsRef = useRef<THREE.Group | null>(null)
  const lidProgressRef = useRef(step.lidOpen ? 1 : 0)
  const corePulseRef = useRef<THREE.Mesh | null>(null)

  const smds = useMemo<SmdSpec[]>(() => {
    const arr: SmdSpec[] = []
    for (let i = 0; i < 8; i++) {
      const z = -1.75 + i * 0.5
      arr.push({ position: [-2.25, 0.15, z], rotationY: Math.PI / 2, scale: 0.9 })
      arr.push({ position: [2.25, 0.15, z], rotationY: Math.PI / 2, scale: 0.9 })
    }
    for (let i = 0; i < 6; i++) {
      const x = -1.5 + i * 0.6
      arr.push({ position: [x, 0.15, 2.3], rotationY: 0, scale: 0.85 })
      arr.push({ position: [x, 0.15, -2.3], rotationY: 0, scale: 0.85 })
    }
    return arr
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const targetLid = step.lidOpen ? 1 : 0
    if (reducedMotion) {
      lidProgressRef.current = targetLid
    } else {
      lidProgressRef.current += (targetLid - lidProgressRef.current) * (1 - Math.exp(-5.5 * dt))
    }

    if (ihsRef.current) {
      const p = lidProgressRef.current
      ihsRef.current.position.set(p * 3.1, 0.36 + Math.sin(p * Math.PI) * 0.75 + p * 0.2, -p * 1.1)
      ihsRef.current.rotation.z = -p * 0.22
    }

    if (corePulseRef.current && !reducedMotion && playing) {
      const mat = corePulseRef.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = 0.55 + Math.sin(state.clock.elapsedTime * 4) * 0.35
    }
  })

  const hiCores = step.highlight === 'cores'
  const hiL1L2 = step.highlight === 'l1l2'
  const hiRing = step.highlight === 'l3ring'
  const hiImcIo = step.highlight === 'imcio'
  const hiDie = step.highlight === 'die'

  return (
    <group>
      {/* Motherboard test bed beneath CPU package */}
      <PcbBoard width={7.4} depth={7.2} thickness={0.14} position={[0, -0.07, 0]} theme={theme} designator="U1 SOCKET TESTBED" />

      {/* Organic package substrate (LGA interposer) */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[5.2, 0.14, 5.2]} />
        <meshPhysicalMaterial
          color={METALS.substrate}
          roughness={0.34}
          metalness={0.22}
          clearcoat={0.4}
        />
      </mesh>
      {/* Gold Pin-1 corner triangle indicator on substrate */}
      <mesh position={[-2.38, 0.155, 2.38]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
        <circleGeometry args={[0.14, 3]} />
        <meshStandardMaterial color={METALS.gold} metalness={0.9} roughness={0.22} />
      </mesh>

      {/* Perimeter SMD decoupling capacitors */}
      <SmdArray items={smds} />

      {/* Off-die substrate traces for IMC & PCIe I/O */}
      <TraceBus
        points={IMC_BUS_LEFT}
        lanes={4}
        laneSpacing={0.085}
        width={0.032}
        active={hiImcIo}
        packets={3}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={IMC_BUS_RIGHT}
        lanes={4}
        laneSpacing={0.085}
        width={0.032}
        active={hiImcIo}
        packets={3}
        speed={0.65}
        reverse
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={IO_BUS_BOTTOM}
        lanes={5}
        laneSpacing={0.085}
        width={0.032}
        active={hiImcIo}
        packets={3}
        speed={0.6}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* ---------------- Bare Silicon Die Floorplan ---------------- */}
      <group position={[0, 0.2, 0]}>
        {/* Silicon die base slab */}
        <mesh>
          <boxGeometry args={[3.5, 0.11, 4.1]} />
          <meshPhysicalMaterial
            color={METALS.silicon}
            roughness={0.18}
            metalness={0.72}
            clearcoat={0.85}
            clearcoatRoughness={0.12}
            emissive={theme.copper}
            emissiveIntensity={hiDie ? 0.22 : 0.03}
          />
        </mesh>

        {/* Integrated Memory Controller (North edge) */}
        <mesh position={[0, 0.075, -1.68]}>
          <boxGeometry args={[3.15, 0.055, 0.52]} />
          <meshStandardMaterial
            color={hiImcIo ? theme.copper : METALS.siliconSheen}
            roughness={0.3}
            metalness={0.68}
            emissive={theme.copper}
            emissiveIntensity={hiImcIo ? 0.65 : 0.05}
          />
        </mesh>
        <SilkLabel position={[0, 0.11, -1.68]} fontSize={0.14} color={theme.chipInk}>
          DUAL DDR5 IMC
        </SilkLabel>

        {/* PCIe / I/O Complex (South edge) */}
        <mesh position={[0, 0.075, 1.68]}>
          <boxGeometry args={[3.15, 0.055, 0.52]} />
          <meshStandardMaterial
            color={hiImcIo ? theme.copper : METALS.siliconSheen}
            roughness={0.3}
            metalness={0.68}
            emissive={theme.copper}
            emissiveIntensity={hiImcIo ? 0.65 : 0.05}
          />
        </mesh>
        <SilkLabel position={[0, 0.11, 1.68]} fontSize={0.14} color={theme.chipInk}>
          PCIE 5.0 / I/O COMPLEX
        </SilkLabel>

        {/* 8 CPU Cores (2 columns × 4 rows) + private L1 & L2 SRAM strips */}
        {[-1, 1].map((side) =>
          [0, 1, 2, 3].map((row) => {
            const coreNum = side === -1 ? row : row + 4
            const z = -1.02 + row * 0.68
            const coreX = side * 1.18
            const cacheX = side * 0.62
            const isHeroCore = coreNum === 1
            return (
              <group key={coreNum}>
                {/* Core execution tile */}
                <mesh ref={isHeroCore ? corePulseRef : undefined} position={[coreX, 0.075, z]}>
                  <boxGeometry args={[0.84, 0.055, 0.56]} />
                  <meshStandardMaterial
                    color={hiCores ? theme.copper : theme.chipEdge}
                    roughness={0.32}
                    metalness={0.55}
                    emissive={theme.copper}
                    emissiveIntensity={hiCores ? 0.55 : hiDie ? 0.16 : 0.04}
                  />
                </mesh>
                <SilkLabel position={[coreX, 0.11, z]} fontSize={0.12} color={theme.chipInk}>
                  {`C${coreNum}`}
                </SilkLabel>

                {/* Private L1 + L2 SRAM slice tucked beside each core */}
                <mesh position={[cacheX, 0.08, z - 0.13]}>
                  <boxGeometry args={[0.22, 0.06, 0.24]} />
                  <meshStandardMaterial
                    color={hiL1L2 ? theme.copperBright : METALS.goldDim}
                    roughness={0.28}
                    metalness={0.78}
                    emissive={theme.copperBright}
                    emissiveIntensity={hiL1L2 ? 0.85 : 0.08}
                  />
                </mesh>
                <mesh position={[cacheX, 0.08, z + 0.14]}>
                  <boxGeometry args={[0.22, 0.06, 0.26]} />
                  <meshStandardMaterial
                    color={hiL1L2 ? theme.copper : METALS.copper}
                    roughness={0.32}
                    metalness={0.72}
                    emissive={theme.copper}
                    emissiveIntensity={hiL1L2 ? 0.65 : 0.06}
                  />
                </mesh>
                {hiL1L2 && coreNum === 1 && (
                  <>
                    <SilkLabel position={[cacheX, 0.12, z - 0.13]} fontSize={0.075} color={theme.chip}>
                      L1
                    </SilkLabel>
                    <SilkLabel position={[cacheX, 0.12, z + 0.14]} fontSize={0.075} color={theme.chip}>
                      L2
                    </SilkLabel>
                  </>
                )}
              </group>
            )
          }),
        )}

        {/* Central Shared L3 Cache Slices (4 banks = 32 MB total) */}
        {[0, 1, 2, 3].map((row) => {
          const z = -1.02 + row * 0.68
          return (
            <group key={`l3-${row}`} position={[0, 0.078, z]}>
              <mesh>
                <boxGeometry args={[0.78, 0.06, 0.54]} />
                <meshStandardMaterial
                  color={hiRing ? theme.copper : METALS.siliconSheen}
                  roughness={0.3}
                  metalness={0.65}
                  emissive={theme.copper}
                  emissiveIntensity={hiRing ? 0.55 : 0.08}
                />
              </mesh>
              <SilkLabel position={[0, 0.036, 0]} fontSize={0.11} color={theme.chipInk}>
                {`L3 S${row}`}
              </SilkLabel>
            </group>
          )
        })}
      </group>

      {/* Bidirectional L3 Ring Interconnect running over die center */}
      <TraceBus
        points={RING_PATH}
        lanes={2}
        laneSpacing={0.07}
        width={0.03}
        active={hiRing || hiCores}
        packets={5}
        speed={0.48}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* ---------------- Removable Nickel-Plated IHS Lid ---------------- */}
      <group ref={ihsRef} position={[0, 0.36, 0]}>
        {/* Lower flange */}
        <mesh position={[0, -0.04, 0]}>
          <boxGeometry args={[4.25, 0.08, 4.55]} />
          <meshStandardMaterial color={METALS.aluminum} metalness={0.86} roughness={0.28} />
        </mesh>
        {/* Main raised IHS crown */}
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[3.72, 0.18, 4.02]} />
          <meshStandardMaterial color={METALS.aluminum} metalness={0.88} roughness={0.22} />
        </mesh>
        <SilkLabel position={[0, 0.176, -0.5]} fontSize={0.24} color={theme.chip}>
          TW-8900X
        </SilkLabel>
        <SilkLabel position={[0, 0.176, 0.15]} fontSize={0.14} color={theme.chipEdge}>
          8C / 32MB L3 · 5.2 GHZ
        </SilkLabel>
        <SilkLabel position={[0, 0.176, 0.65]} fontSize={0.12} color={theme.chipEdge}>
          REV B2 SILICON
        </SilkLabel>
      </group>
    </group>
  )
}

export default function Scene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="Inside the CPU die"
      ariaLabel="Interactive 3D CPU package that lifts its nickel heat spreader to reveal eight processor cores, private L1 and L2 caches, shared L3 cache slices on a ring bus, memory controllers, and I/O complex"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={38}
      minDistance={3.2}
      maxDistance={15}
      shadowScale={12}
      shadowY={-0.16}
      renderScene={({ stepIndex, theme, reducedMotion, playing }) => (
        <CpuDieWorld
          step={STEPS[stepIndex] ?? STEPS[0]}
          theme={theme}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      )}
    />
  )
}
