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
  SmdArray,
  TraceBus,
  type SceneStep,
  type SceneTheme,
  type SmdSpec,
} from './kit'
import { SignalConduit, StatusLed } from './kit/verticalLink'

const BOARD_W = 10.2
const BOARD_D = 4.2
const BOARD_T = 0.14
const TOP_Y = BOARD_T / 2

const STEPS: readonly SceneStep[] = [
  {
    id: 'host-write',
    title: 'Host submits a 4 KiB NVMe write',
    caption:
      'Data crosses the M.2 gold PCIe Gen4 x4 connector into the NVMe controller. The controller buffers the payload and looks up logical block LBA 42 in its DRAM Flash Translation Layer (FTL) table.',
    camera: [-4.6, 3.6, 5.2],
    target: [-2.7, 0.3, 0.2],
    metric: 'PCIe Gen4 x4 · ~7.5 GB/s',
    durationMs: 5400,
  },
  {
    id: 'channel-stripe',
    title: 'Controller stripes across 4 NAND channels',
    caption:
      'One flash die is slow on its own, so the controller spreads pages across four independent copper channels (CH0–CH3) simultaneously—multiplying throughput to gigabytes per second.',
    camera: [-0.4, 4.9, 6.2],
    target: [-0.2, 0.35, 0],
    metric: '4 channels · parallel dies',
    durationMs: 5400,
  },
  {
    id: 'page-program',
    title: 'Page program traps electrons in 3D NAND',
    caption:
      'Inside Block 0, a ~20 V program pulse on wordline WL2 pushes electrons through an oxide barrier into charge-trap cells along the vertical silicon pillars. TLC stores 3 bits (8 voltage levels) per cell.',
    camera: [1.5, 2.7, 4.1],
    target: [1.3, 0.95, 0.0],
    metric: '16 KiB page · ~500 µs',
    durationMs: 5800,
  },
  {
    id: 'ftl-remap',
    title: 'Overwrite remaps to a fresh page via FTL',
    caption:
      'Flash cannot overwrite a programmed page in place. To update LBA 42, the controller programs clean page WL4 instead, flips the FTL pointer in DRAM, and marks the old WL2 page stale.',
    camera: [-0.6, 3.3, 4.9],
    target: [0.3, 0.8, 0.25],
    metric: 'Out-of-place write · FTL map',
    durationMs: 5800,
  },
  {
    id: 'garbage-collect',
    title: 'Garbage collection rescues valid pages',
    caption:
      'Because erase only works on a whole block, garbage collection reads surviving valid pages (WL0, WL4) out of fragmented Block 0 and copies them into fresh Block 1—creating write amplification.',
    camera: [2.4, 3.3, 4.7],
    target: [2.25, 0.95, 0.0],
    metric: 'Copy valid pages · WAF > 1×',
    durationMs: 5800,
  },
  {
    id: 'block-erase',
    title: 'Whole-block erase and wear levelling',
    caption:
      'Once every page in Block 0 is stale, a single erase pulse drains trapped charge from all wordlines at once. The controller balances erase counts across blocks so flash wears out evenly.',
    camera: [2.1, 3.9, 5.7],
    target: [2.0, 0.85, 0.0],
    metric: '4–16 MiB erase · ~3 ms',
    durationMs: 5800,
  },
] as const

// 3D V-NAND geometry constants: 2 blocks × 6 wordline layers × 3×4 pillars = 144 cells
const BLOCK_CENTERS = [1.25, 3.35] as const
const LAYERS = 6
const PILLAR_COLS = 4
const PILLAR_ROWS = 3
const CELLS_PER_BLOCK = LAYERS * PILLAR_COLS * PILLAR_ROWS
const TOTAL_CELLS = BLOCK_CENTERS.length * CELLS_PER_BLOCK

interface CellMeta {
  block: number
  layer: number
  x: number
  y: number
  z: number
  phase: number
}

function SsdNandWorld({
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
  const cellMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const cEmpty = useMemo(() => new THREE.Color(), [])
  const cValid = useMemo(() => new THREE.Color(), [])
  const cActive = useMemo(() => new THREE.Color(), [])
  const cStale = useMemo(() => new THREE.Color(), [])
  const cErase = useMemo(() => new THREE.Color(), [])
  const tempColor = useMemo(() => new THREE.Color(), [])

  const cells = useMemo<CellMeta[]>(() => {
    const arr: CellMeta[] = []
    BLOCK_CENTERS.forEach((bx, block) => {
      for (let layer = 0; layer < LAYERS; layer++) {
        const y = TOP_Y + 0.32 + layer * 0.24
        for (let r = 0; r < PILLAR_ROWS; r++) {
          for (let c = 0; c < PILLAR_COLS; c++) {
            const x = bx + (c - (PILLAR_COLS - 1) / 2) * 0.34
            const z = (r - (PILLAR_ROWS - 1) / 2) * 0.44
            arr.push({ block, layer, x, y, z, phase: (c * 0.37 + r * 0.61 + layer * 0.29) % 1 })
          }
        }
      }
    })
    return arr
  }, [])

  const smds = useMemo<SmdSpec[]>(() => {
    const arr: SmdSpec[] = []
    for (let i = 0; i < 6; i++) {
      arr.push({ position: [-3.95, TOP_Y, -1.1 + i * 0.44], rotationY: 0, scale: 0.95 })
      arr.push({ position: [-1.45, TOP_Y, -1.25 + i * 0.5], rotationY: Math.PI / 2, scale: 0.9 })
    }
    return arr
  }, [])

  // Dynamic charge-trap cell visualization per step
  useFrame((state) => {
    const mesh = cellMeshRef.current
    if (!mesh) return

    cEmpty.set(theme.chipEdge)
    cValid.set(theme.tin)
    cActive.set(theme.copperBright)
    cStale.set(theme.led)
    cErase.set(theme.copper)

    const t = reducedMotion || !playing ? 0.65 : state.clock.elapsedTime
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.0)
    const eraseWave = 0.5 + 0.5 * Math.sin(t * 3.8)

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i]
      let scale = 0.85
      tempColor.copy(cEmpty)

      if (cell.block === 0) {
        if (stepIndex === 0 || stepIndex === 1) {
          // Existing data in WL0 and WL1
          if (cell.layer <= 1) {
            tempColor.copy(cValid)
            scale = 1.05
          }
        } else if (stepIndex === 2) {
          // Programming WL2 with tunneling charge pulse
          if (cell.layer <= 1) {
            tempColor.copy(cValid)
            scale = 1.05
          } else if (cell.layer === 2) {
            tempColor.lerpColors(cErase, cActive, 0.45 + 0.55 * pulse)
            scale = 1.18 + 0.16 * pulse
          }
        } else if (stepIndex === 3) {
          // WL2 is now stale/invalid; WL4 is newly programmed!
          if (cell.layer === 0) {
            tempColor.copy(cValid)
            scale = 1.05
          } else if (cell.layer === 1 || cell.layer === 2) {
            tempColor.copy(cStale)
            scale = 0.92
          } else if (cell.layer === 4) {
            tempColor.lerpColors(cErase, cActive, 0.5 + 0.5 * pulse)
            scale = 1.2 + 0.14 * pulse
          }
        } else if (stepIndex === 4) {
          // GC copying valid WL0 & WL4 out of Block 0
          if (cell.layer === 0 || cell.layer === 4) {
            tempColor.lerpColors(cValid, cActive, 0.4 + 0.6 * pulse)
            scale = 1.14
          } else if (cell.layer === 1 || cell.layer === 2) {
            tempColor.copy(cStale)
            scale = 0.9
          }
        } else if (stepIndex === 5) {
          // Whole Block 0 flashes an erase pulse and drains back to empty
          const drain = reducedMotion ? 0.15 : eraseWave
          tempColor.lerpColors(cEmpty, cActive, drain * 0.85)
          scale = 0.78 + drain * 0.25
        }
      } else {
        // Block 1 receives valid pages during GC (step 4) and holds them cleanly in step 5
        if (stepIndex === 4 && cell.layer <= 1) {
          tempColor.lerpColors(cErase, cActive, 0.45 + 0.55 * pulse)
          scale = 1.16 + 0.12 * pulse
        } else if (stepIndex === 5 && cell.layer <= 1) {
          tempColor.copy(cValid)
          scale = 1.08
        }
      }

      dummy.position.set(cell.x, cell.y, cell.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(scale, scale, scale)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(i, tempColor)
    }

    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })

  // Wordline glow per layer
  const isWordlineActive = (block: number, layer: number) => {
    if (block === 0 && stepIndex === 2 && layer === 2) return 'program'
    if (block === 0 && stepIndex === 3 && layer === 4) return 'program'
    if (block === 0 && stepIndex === 3 && layer === 2) return 'stale'
    if (block === 0 && stepIndex === 4 && (layer === 0 || layer === 4)) return 'gc'
    if (block === 1 && stepIndex === 4 && layer <= 1) return 'program'
    if (block === 0 && stepIndex === 5) return 'erase'
    return 'idle'
  }

  const channelsActive = stepIndex >= 1 && stepIndex <= 3
  const hostBusActive = stepIndex === 0 || stepIndex === 1 || stepIndex === 3
  const ftlBusActive = stepIndex === 0 || stepIndex === 3 || stepIndex === 4
  const gcBusActive = stepIndex === 4

  return (
    <group>
      {/* M.2 2280 NVMe SSD PCB */}
      <PcbBoard
        width={BOARD_W}
        depth={BOARD_D}
        thickness={BOARD_T}
        theme={theme}
        designator="M.2 2280 NVME GEN4 X4"
        showMountingHoles={false}
      />

      {/* Gold M-key PCIe edge connector fingers (left edge) */}
      <group position={[-BOARD_W / 2 - 0.04, 0, 0]}>
        <mesh position={[0.04, 0.005, -0.78]}>
          <boxGeometry args={[0.32, BOARD_T + 0.015, 2.05]} />
          <meshStandardMaterial color={METALS.gold} metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0.04, 0.005, 1.18]}>
          <boxGeometry args={[0.32, BOARD_T + 0.015, 0.85]} />
          <meshStandardMaterial color={METALS.gold} metalness={0.92} roughness={0.2} />
        </mesh>
        <SilkLabel position={[0.45, TOP_Y + 0.01, -1.65]} fontSize={0.13} color={theme.copperBright} anchorX="left">
          PCIE X4 M-KEY
        </SilkLabel>
      </group>

      {/* Right mounting screw standoff */}
      <mesh position={[BOARD_W / 2 - 0.14, TOP_Y + 0.02, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.06, 20]} />
        <meshStandardMaterial color={METALS.aluminum} metalness={0.88} roughness={0.22} />
      </mesh>

      <SmdArray items={smds} />

      {/* Host PCIe x4 copper lanes into NVMe Controller */}
      <TraceBus
        points={[
          [-4.85, TOP_Y, -0.35],
          [-4.2, TOP_Y, -0.35],
          [-3.75, TOP_Y, -0.35],
        ]}
        lanes={4}
        laneSpacing={0.13}
        width={0.04}
        active={hostBusActive}
        packets={3}
        speed={0.7}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* NVMe Controller IC */}
      <ChipPackage
        width={1.55}
        height={0.22}
        depth={1.55}
        position={[-2.85, TOP_Y + 0.11, -0.35]}
        theme={theme}
        ihs
        pins="bga"
        label="NVME CTRL"
        designator="U1 ARM"
        active={stepIndex <= 4}
      />

      {/* LPDDR4 DRAM Cache (FTL Lookup Table) */}
      <ChipPackage
        width={1.35}
        height={0.16}
        depth={0.95}
        position={[-2.85, TOP_Y + 0.08, 1.32]}
        theme={theme}
        pins="qfp"
        label="FTL DRAM"
        designator="U2"
        active={ftlBusActive}
      />

      {/* Visual FTL Pointer Bar on top of DRAM */}
      <group position={[-2.85, TOP_Y + 0.19, 1.32]}>
        {[0, 1, 2].map((slot) => {
          const mapped = (stepIndex >= 3 && slot === 2) || (stepIndex < 3 && slot === 1)
          const stale = stepIndex >= 3 && slot === 1
          return (
            <mesh key={slot} position={[-0.36 + slot * 0.36, 0.015, 0.28]}>
              <boxGeometry args={[0.26, 0.03, 0.12]} />
              <meshStandardMaterial
                color={mapped ? theme.copperBright : stale ? theme.led : theme.chipEdge}
                emissive={mapped ? theme.copperBright : stale ? theme.led : theme.chip}
                emissiveIntensity={mapped ? 1.1 : stale ? 0.55 : 0.05}
                roughness={0.3}
              />
            </mesh>
          )
        })}
      </group>

      {/* Controller <-> DRAM FTL bus */}
      <TraceBus
        points={[
          [-2.85, TOP_Y, 0.45],
          [-2.85, TOP_Y, 0.85],
        ]}
        lanes={3}
        laneSpacing={0.12}
        width={0.032}
        active={ftlBusActive}
        packets={2}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* 4 Parallel NAND Channels (CH0..CH3) from Controller to 3D NAND Stacks */}
      {[-1.2, -0.4, 0.4, 1.2].map((zOff, idx) => (
        <TraceBus
          key={`ch-${idx}`}
          points={[
            [-2.05, TOP_Y, -0.35 + (idx - 1.5) * 0.26],
            [-1.15, TOP_Y, -0.35 + (idx - 1.5) * 0.26],
            [-0.55, TOP_Y, zOff],
            [0.35, TOP_Y, zOff],
          ]}
          lanes={1}
          width={0.044}
          active={channelsActive && (stepIndex === 1 || idx === 1 || idx === 2)}
          packets={3}
          speed={0.58 + idx * 0.05}
          color={theme.copper}
          packetColor={theme.copperBright}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      ))}
      <SilkLabel position={[-0.75, TOP_Y + 0.01, -1.55]} fontSize={0.12} color={theme.silkDim}>
        CH0 - CH3 NAND BUS
      </SilkLabel>

      {/* 3D V-NAND Die Cutaway Base & Two Erase Blocks */}
      <group>
        {/* Shared CMOS-under-array silicon base */}
        <mesh position={[2.3, TOP_Y + 0.06, 0]}>
          <boxGeometry args={[4.2, 0.12, 3.05]} />
          <meshStandardMaterial color={METALS.silicon} metalness={0.52} roughness={0.32} />
        </mesh>

        {BLOCK_CENTERS.map((bx, blockIdx) => (
          <group key={`blk-${blockIdx}`} position={[bx, 0, 0]}>
            {/* Erase block perimeter collar */}
            <mesh position={[0, TOP_Y + 0.14, 0]}>
              <boxGeometry args={[1.68, 0.04, 2.25]} />
              <meshStandardMaterial
                color={
                  blockIdx === 0 && stepIndex === 5
                    ? theme.copperBright
                    : theme.chipEdge
                }
                emissive={theme.copper}
                emissiveIntensity={blockIdx === 0 && stepIndex === 5 ? 0.85 : 0.08}
                metalness={0.65}
                roughness={0.32}
              />
            </mesh>

            {/* 6 Horizontal Wordline (WL) metallic sheets */}
            {Array.from({ length: LAYERS }).map((_, layer) => {
              const y = TOP_Y + 0.32 + layer * 0.24
              const mode = isWordlineActive(blockIdx, layer)
              const plateColor =
                mode === 'program' || mode === 'erase'
                  ? theme.copperBright
                  : mode === 'stale'
                    ? theme.led
                    : mode === 'gc'
                      ? theme.tin
                      : METALS.aluminumDark
              return (
                <mesh key={`wl-${layer}`} position={[0, y, 0]}>
                  <boxGeometry args={[1.54, 0.032, 1.56]} />
                  <meshStandardMaterial
                    color={plateColor}
                    metalness={0.74}
                    roughness={0.28}
                    transparent
                    opacity={mode === 'idle' ? 0.34 : 0.72}
                    emissive={plateColor}
                    emissiveIntensity={
                      mode === 'program' || mode === 'erase'
                        ? 0.9
                        : mode === 'stale'
                          ? 0.45
                          : mode === 'gc'
                            ? 0.4
                            : 0.02
                    }
                  />
                </mesh>
              )
            })}

            {/* Vertical Silicon Channel Pillars piercing all 6 Wordlines */}
            {Array.from({ length: PILLAR_ROWS }).map((_, r) =>
              Array.from({ length: PILLAR_COLS }).map((__, c) => {
                const px = (c - (PILLAR_COLS - 1) / 2) * 0.34
                const pz = (r - (PILLAR_ROWS - 1) / 2) * 0.44
                return (
                  <mesh key={`p-${r}-${c}`} position={[px, TOP_Y + 0.94, pz]}>
                    <cylinderGeometry args={[0.036, 0.036, 1.54, 10]} />
                    <meshStandardMaterial
                      color={METALS.goldDim}
                      metalness={0.86}
                      roughness={0.24}
                    />
                  </mesh>
                )
              }),
            )}

            {/* Top Bitline copper rails tying pillars together */}
            {Array.from({ length: PILLAR_ROWS }).map((_, r) => {
              const pz = (r - (PILLAR_ROWS - 1) / 2) * 0.44
              return (
                <mesh key={`bl-${r}`} position={[0, TOP_Y + 1.72, pz]}>
                  <boxGeometry args={[1.38, 0.028, 0.048]} />
                  <meshStandardMaterial
                    color={theme.copper}
                    metalness={0.85}
                    roughness={0.25}
                    emissive={theme.copperBright}
                    emissiveIntensity={
                      (blockIdx === 0 && (stepIndex === 2 || stepIndex === 3 || stepIndex === 5)) ||
                      (blockIdx === 1 && stepIndex === 4)
                        ? 0.65
                        : 0.05
                    }
                  />
                </mesh>
              )
            })}

            <SilkLabel position={[0, TOP_Y + 0.145, 1.35]} fontSize={0.14} color={theme.silk}>
              {blockIdx === 0 ? 'ERASE BLK 0' : 'ERASE BLK 1'}
            </SilkLabel>
          </group>
        ))}

        {/* Instanced 3D Charge-Trap Cells (144 cells across both blocks) */}
        <instancedMesh ref={cellMeshRef} args={[undefined, undefined, TOTAL_CELLS]}>
          <cylinderGeometry args={[0.092, 0.092, 0.105, 12]} />
          <meshStandardMaterial roughness={0.28} metalness={0.45} />
        </instancedMesh>

        {/* GC copy conduit arcing from Block 0 valid pages into clean Block 1 */}
        <SignalConduit
          points={[
            [1.25, TOP_Y + 1.78, 0],
            [1.65, TOP_Y + 2.25, 0],
            [2.95, TOP_Y + 2.25, 0],
            [3.35, TOP_Y + 1.78, 0],
          ]}
          radius={0.028}
          active={gcBusActive}
          packets={4}
          speed={0.55}
          color={theme.copper}
          packetColor={theme.copperBright}
          reducedMotion={reducedMotion}
          playing={playing}
        />

        {/* Wordline elevation labels on front-left edge of Block 0 */}
        <SilkLabel
          position={[0.28, TOP_Y + 0.32 + 2 * 0.24, 0.72]}
          rotation={[0, 0, 0]}
          fontSize={0.11}
          color={stepIndex === 2 ? theme.copperBright : stepIndex >= 3 ? theme.led : theme.silkDim}
          anchorX="right"
        >
          WL2
        </SilkLabel>
        <SilkLabel
          position={[0.28, TOP_Y + 0.32 + 4 * 0.24, 0.72]}
          rotation={[0, 0, 0]}
          fontSize={0.11}
          color={stepIndex === 3 || stepIndex === 4 ? theme.copperBright : theme.silkDim}
          anchorX="right"
        >
          WL4
        </SilkLabel>
      </group>

      {/* Telemetry LEDs on SSD corner */}
      <StatusLed
        position={[-4.2, TOP_Y, 1.55]}
        color={theme.copperBright}
        offColor={theme.chipEdge}
        active={stepIndex !== 5}
        pulse
        playing={playing}
        reducedMotion={reducedMotion}
        label="ACT"
        labelColor={theme.silkDim}
      />
      <StatusLed
        position={[-3.7, TOP_Y, 1.55]}
        color={theme.led}
        offColor={theme.chipEdge}
        active={stepIndex === 4 || stepIndex === 5}
        pulse
        playing={playing}
        reducedMotion={reducedMotion}
        label="GC/ERASE"
        labelColor={theme.silkDim}
      />
    </group>
  )
}

export default function SsdNandScene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="Inside an NVMe SSD and 3D NAND"
      ariaLabel="Interactive 3D cutaway of an M.2 NVMe SSD showing controller, DRAM FTL map, 4 NAND channels, and 3D V-NAND charge-trap cells programming, remapping, garbage collecting, and block erasing"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={37}
      minDistance={3.0}
      maxDistance={16}
      shadowScale={13}
      renderScene={({ stepIndex, theme, playing, reducedMotion }) => (
        <SsdNandWorld
          stepIndex={stepIndex}
          theme={theme}
          playing={playing}
          reducedMotion={reducedMotion}
        />
      )}
    />
  )
}
