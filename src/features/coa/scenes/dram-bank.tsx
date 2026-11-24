import { useMemo, useRef } from 'react'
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

type DramPhase = 'array' | 'activate' | 'sense' | 'read' | 'precharge' | 'refresh'

interface DramStep extends SceneStep {
  phase: DramPhase
  activeRow: number
}

const ROWS = 8
const COLS = 12
const ACTIVE_ROW = 3

// Deterministic stored bit pattern (1 = charged capacitor, 0 = discharged)
const CELL_BITS: readonly number[] = Array.from({ length: ROWS * COLS }, (_, idx) => {
  const r = Math.floor(idx / COLS)
  const c = idx % COLS
  return (r * 5 + c * 3 + (r ^ c)) % 3 === 0 ? 0 : 1
})

const STEPS: readonly DramStep[] = [
  {
    id: 'array',
    title: '1T1C capacitor cell grid',
    metric: '~20 fF per cell, 8 × 12 subarray',
    caption:
      'Every bit in DRAM is stored as electric charge inside a microscopic capacitor guarded by one access transistor. Bright copper columns hold charge (1); dark cells are empty (0).',
    camera: [5.4, 5.9, 7.2],
    target: [0, 0.25, 0.2],
    durationMs: 5400,
    phase: 'array',
    activeRow: -1,
  },
  {
    id: 'activate',
    title: 'Row activate (ACT) — destructive read',
    metric: 'tRCD ~14 ns, Wordline 3 raised',
    caption:
      'The row decoder energises Wordline 3, opening all twelve access transistors on that row. Each charged cell dumps its tiny ~20 fF charge onto its vertical bitline — draining the capacitors in the process.',
    camera: [-3.9, 4.6, 5.2],
    target: [-0.4, 0.25, -0.3],
    durationMs: 5600,
    phase: 'activate',
    activeRow: ACTIVE_ROW,
  },
  {
    id: 'sense',
    title: 'Sense amplifiers latch and restore the row',
    metric: '±100 mV to full Vdd, row open',
    caption:
      'Twelve differential sense amplifiers at the foot of the bitlines detect tiny millivolt nudges, snap to full logic 1 or 0, latch the entire row in the row buffer, and push charge back up to refill Row 3.',
    camera: [0.0, 4.6, 7.6],
    target: [0.1, 0.25, 1.25],
    durationMs: 5800,
    phase: 'sense',
    activeRow: ACTIVE_ROW,
  },
  {
    id: 'column-read',
    title: 'Column read (CAS) bursts from the row buffer',
    metric: 'tCL ~14 ns, burst out I/O bus',
    caption:
      'With Row 3 open in the sense amplifiers, the column decoder selects Columns 4–7 and streams their bits straight onto the copper data bus. Accessing another column in the same row is a fast row-buffer hit.',
    camera: [3.6, 3.9, 6.9],
    target: [0.6, 0.25, 2.35],
    durationMs: 5600,
    phase: 'read',
    activeRow: ACTIVE_ROW,
  },
  {
    id: 'precharge',
    title: 'Precharge (PRE) equalizes bitlines to Vdd / 2',
    metric: 'tRP ~14 ns, row closed',
    caption:
      'Before a different row in this bank can open, Wordline 3 drops low and the precharge circuit equalizes every bitline back to Vdd / 2 so the next tiny capacitor nudge can be sensed accurately.',
    camera: [4.8, 5.2, 6.4],
    target: [0, 0.25, 0.4],
    durationMs: 5400,
    phase: 'precharge',
    activeRow: -1,
  },
  {
    id: 'refresh',
    title: 'Periodic auto-refresh fights capacitor leakage',
    metric: 'tREFI ~7.8 µs, 64 ms retention',
    caption:
      'Microscopic capacitors leak charge in tens of milliseconds. The memory controller pauses traffic every ~7.8 µs to sweep rows through activate-and-restore so every 1 stays above threshold.',
    camera: [-4.6, 5.6, 6.5],
    target: [0, 0.25, 0],
    durationMs: 6000,
    phase: 'refresh',
    activeRow: -1,
  },
]

const DATA_OUT_BUS: readonly Vec3[] = [
  [0.2, 0.08, 3.05],
  [0.2, 0.08, 3.65],
  [2.6, 0.08, 3.65],
  [3.65, 0.08, 3.65],
]

function DramBankWorld({
  step,
  theme,
  reducedMotion,
  playing,
}: {
  step: DramStep
  theme: SceneTheme
  reducedMotion: boolean
  playing: boolean
}) {
  const capMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const chargeMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const bitlinePulseRef = useRef<THREE.InstancedMesh | null>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const colorObj = useMemo(() => new THREE.Color(), [])

  const cellX = (c: number) => -2.2 + c * 0.44
  const cellZ = (r: number) => -2.1 + r * 0.44

  useFrame((state) => {
    const t = reducedMotion || !playing ? 0.65 : state.clock.elapsedTime
    const capMesh = capMeshRef.current
    const chargeMesh = chargeMeshRef.current
    const bitMesh = bitlinePulseRef.current
    if (!capMesh || !chargeMesh || !bitMesh) return

    const refreshRow = step.phase === 'refresh' ? Math.floor((t * 1.9) % ROWS) : -1

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c
        const bit = CELL_BITS[idx]
        const x = cellX(c)
        const z = cellZ(r)

        // Outer metallic trench capacitor shell
        dummy.position.set(x, 0.24, z)
        dummy.scale.set(0.11, 0.3, 0.11)
        dummy.updateMatrix()
        capMesh.setMatrixAt(idx, dummy.matrix)

        // Dynamic inner charge level height
        let charge = bit ? 1.0 : 0.08
        if (step.phase === 'activate' && r === ACTIVE_ROW && bit) {
          // Destructive read drains row 3 capacitors down onto bitlines
          const drain = reducedMotion ? 0.32 : 0.3 + 0.65 * Math.max(0, Math.cos(t * 2.4))
          charge = drain
        } else if (step.phase === 'sense' && r === ACTIVE_ROW && bit) {
          // Sense amps restore full charge back up
          const refill = reducedMotion ? 1.0 : 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(t * 2.8))
          charge = refill
        } else if (step.phase === 'refresh' && bit) {
          // Rows sag slightly before the refresh wave sweeps and tops them up
          const dist = ((r - refreshRow) + ROWS) % ROWS
          charge = dist === 0 ? 1.05 : Math.max(0.42, 1.0 - dist * 0.075)
        }

        const h = Math.max(0.03, charge * 0.32)
        dummy.position.set(x, 0.12 + h / 2, z)
        dummy.scale.set(0.085, h, 0.085)
        dummy.updateMatrix()
        chargeMesh.setMatrixAt(idx, dummy.matrix)

        const isRowHighlight =
          (step.activeRow === r && (step.phase === 'activate' || step.phase === 'sense')) ||
          r === refreshRow

        if (bit) {
          colorObj.set(isRowHighlight ? theme.copperBright : theme.copper)
        } else {
          colorObj.set(theme.chipEdge)
        }
        chargeMesh.setColorAt(idx, colorObj)
      }
    }

    capMesh.instanceMatrix.needsUpdate = true
    chargeMesh.instanceMatrix.needsUpdate = true
    if (chargeMesh.instanceColor) chargeMesh.instanceColor.needsUpdate = true

    // Bitline charge packet travelling between active row and sense amps
    for (let c = 0; c < COLS; c++) {
      const bit = CELL_BITS[ACTIVE_ROW * COLS + c]
      const x = cellX(c)
      const activeFlow =
        step.phase === 'activate' || step.phase === 'sense' || step.phase === 'precharge'
      if (!activeFlow) {
        dummy.position.set(x, -10, 0)
        dummy.scale.set(0.001, 0.001, 0.001)
      } else {
        const dir = step.phase === 'sense' ? -1 : 1
        const prog = reducedMotion ? 0.55 : (t * 0.9 + c * 0.04) % 1
        const u = dir === 1 ? prog : 1 - prog
        const z = THREE.MathUtils.lerp(cellZ(ACTIVE_ROW), 1.75, u)
        dummy.position.set(x, 0.145, z)
        dummy.scale.set(bit ? 0.09 : 0.05, 0.045, bit ? 0.24 : 0.12)
      }
      dummy.updateMatrix()
      bitMesh.setMatrixAt(c, dummy.matrix)
    }
    bitMesh.instanceMatrix.needsUpdate = true
  })

  const refreshRowStatic = step.phase === 'refresh' ? 4 : -1

  return (
    <group>
      {/* Silicon die & carrier substrate */}
      <PcbBoard
        width={9.6}
        depth={8.6}
        thickness={0.14}
        position={[0, 0, 0.45]}
        theme={theme}
        designator="DDR5 BANK0 · 1T1C ARRAY + SENSE AMPS"
      />

      {/* Silicon array floor */}
      <mesh position={[0.22, 0.09, -0.56]}>
        <boxGeometry args={[5.75, 0.04, 3.85]} />
        <meshPhysicalMaterial color={METALS.silicon} roughness={0.22} metalness={0.65} clearcoat={0.6} />
      </mesh>

      {/* Row Decoder block on left */}
      <ChipPackage
        width={1.1}
        height={0.26}
        depth={3.65}
        position={[-3.5, 0.2, -0.56]}
        theme={theme}
        label="ROW DEC"
        designator="WL"
        active={step.phase === 'activate' || step.phase === 'refresh'}
      />

      {/* 8 Horizontal Wordline copper rails */}
      {Array.from({ length: ROWS }).map((_, r) => {
        const z = cellZ(r)
        const hot = r === step.activeRow || r === refreshRowStatic
        return (
          <mesh key={`wl-${r}`} position={[-0.1, 0.115, z]}>
            <boxGeometry args={[5.85, 0.018, hot ? 0.055 : 0.028]} />
            <meshStandardMaterial
              color={hot ? theme.copperBright : theme.copper}
              metalness={0.82}
              roughness={0.25}
              emissive={theme.copperBright}
              emissiveIntensity={hot ? 1.15 : 0.05}
            />
          </mesh>
        )
      })}

      {/* 12 Vertical Bitline tin/silver rails running to Sense Amplifiers */}
      {Array.from({ length: COLS }).map((_, c) => {
        const x = cellX(c)
        const inBurst = step.phase === 'read' && c >= 4 && c <= 7
        const prechargeGlow = step.phase === 'precharge'
        return (
          <mesh key={`bl-${c}`} position={[x, 0.125, -0.1]}>
            <boxGeometry args={[inBurst ? 0.05 : 0.026, 0.016, 4.4]} />
            <meshStandardMaterial
              color={inBurst ? theme.copperBright : prechargeGlow ? theme.tin : METALS.solder}
              metalness={0.85}
              roughness={0.24}
              emissive={inBurst ? theme.copperBright : prechargeGlow ? theme.tin : theme.copper}
              emissiveIntensity={inBurst ? 0.95 : prechargeGlow ? 0.5 : 0.04}
            />
          </mesh>
        )
      })}

      {/* Instanced 1T1C capacitors (96 outer shells + 96 dynamic charge cores) */}
      <instancedMesh ref={capMeshRef} args={[undefined, undefined, ROWS * COLS]}>
        <cylinderGeometry args={[1, 1, 1, 12, 1, true]} />
        <meshStandardMaterial
          color={METALS.aluminumDark}
          metalness={0.75}
          roughness={0.35}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
      <instancedMesh ref={chargeMeshRef} args={[undefined, undefined, ROWS * COLS]}>
        <cylinderGeometry args={[1, 1, 1, 12]} />
        <meshStandardMaterial roughness={0.25} metalness={0.45} />
      </instancedMesh>

      {/* Instanced travelling bitline charge pulses */}
      <instancedMesh ref={bitlinePulseRef} args={[undefined, undefined, COLS]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={theme.copperBright}
          emissive={theme.copperBright}
          emissiveIntensity={1.5}
          roughness={0.2}
        />
      </instancedMesh>

      {/* Row Buffer: 12 Individual Sense Amplifiers */}
      <group position={[0, 0, 1.98]}>
        <SilkLabel position={[-3.35, 0.09, 0]} fontSize={0.13} color={theme.silkDim}>
          SENSE AMPS
        </SilkLabel>
        {Array.from({ length: COLS }).map((_, c) => {
          const x = cellX(c)
          const bit = CELL_BITS[ACTIVE_ROW * COLS + c]
          const latched = (step.phase === 'sense' || step.phase === 'read') && bit === 1
          const selectedCol = step.phase === 'read' && c >= 4 && c <= 7
          return (
            <group key={`sa-${c}`} position={[x, 0.17, 0]}>
              <mesh>
                <boxGeometry args={[0.32, 0.2, 0.56]} />
                <meshStandardMaterial
                  color={theme.chip}
                  roughness={0.42}
                  emissive={theme.copper}
                  emissiveIntensity={selectedCol ? 0.65 : latched ? 0.3 : 0}
                />
              </mesh>
              {/* Sense amp latch LED indicator */}
              <mesh position={[0, 0.11, 0]}>
                <boxGeometry args={[0.18, 0.03, 0.26]} />
                <meshStandardMaterial
                  color={latched ? theme.copperBright : theme.chipEdge}
                  emissive={latched ? theme.copperBright : theme.chipEdge}
                  emissiveIntensity={latched ? 1.2 : 0}
                />
              </mesh>
            </group>
          )
        })}
      </group>

      {/* Column Decoder / I/O Mux */}
      <ChipPackage
        width={4.6}
        height={0.2}
        depth={0.62}
        position={[0.22, 0.17, 2.86]}
        theme={theme}
        label="COLUMN MUX / CAS I/O"
        active={step.phase === 'read'}
      />

      {/* Outgoing DQ Data Bus */}
      <TraceBus
        points={DATA_OUT_BUS}
        lanes={4}
        laneSpacing={0.09}
        active={step.phase === 'read'}
        packets={4}
        speed={0.85}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <SilkLabel position={[3.65, 0.09, 3.2]} fontSize={0.13} color={theme.copperBright}>
        DQ DATA OUT
      </SilkLabel>
    </group>
  )
}

export default function Scene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="Inside a DRAM bank"
      ariaLabel="Interactive 3D DRAM bank showing a 1T1C capacitor grid, wordline row activation, destructive charge sharing onto bitlines, differential sense amplifiers restoring the row, column CAS read burst, precharge, and periodic refresh"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={38}
      minDistance={3.4}
      maxDistance={16}
      shadowScale={14}
      shadowY={-0.08}
      renderScene={({ stepIndex, theme, reducedMotion, playing }) => (
        <DramBankWorld
          step={STEPS[stepIndex] ?? STEPS[0]}
          theme={theme}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      )}
    />
  )
}
