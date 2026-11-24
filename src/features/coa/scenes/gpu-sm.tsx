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
} from './kit'
import { DieTile } from './kit/verticalLink'

const BOARD_W = 10.6
const BOARD_D = 7.2
const BOARD_T = 0.16
const TOP_Y = BOARD_T / 2

const STEPS: readonly SceneStep[] = [
  {
    id: 'dispatch',
    title: 'Thread block dispatched to an SM',
    caption:
      'The GPU work distributor assigns a 256-thread block (8 warps of 32 threads) to a Streaming Multiprocessor, reserving a slice of the 65,536-register file and on-chip shared memory.',
    camera: [0.0, 6.9, 8.2],
    target: [0.0, 0.35, 0.2],
    metric: '256 threads · 8 warps / block',
    durationMs: 5400,
  },
  {
    id: 'warp-issue',
    title: 'Warp scheduler issues SIMT across 32 lanes',
    caption:
      'One warp scheduler selects a ready warp (Warp 0) and broadcasts a single instruction across all 32 arithmetic lanes at once. Each lane operates on its own private registers.',
    camera: [0.0, 3.8, 4.6],
    target: [0.0, 0.35, 0.25],
    metric: '32-wide SIMT · 1 decode',
    durationMs: 5600,
  },
  {
    id: 'latency-hide',
    title: 'Zero-overhead warp switch hides HBM3 miss',
    caption:
      'Warp 0 issues a coalesced 128-byte load that misses L2 and heads to HBM3 (~400 cycles). Because every resident warp keeps its registers on chip, the scheduler switches to Warp 1 on the next cycle.',
    camera: [3.2, 4.8, 6.2],
    target: [1.3, 0.45, -0.35],
    metric: '~400 cycles HBM3 · 0-cycle swap',
    durationMs: 5800,
  },
  {
    id: 'divergence',
    title: 'Branch divergence masks inactive lanes',
    caption:
      'When threads inside one warp split on an if/else branch, hardware runs both paths serially: lanes 0–15 compute the first branch while lanes 16–31 sit masked off, then the mask flips.',
    camera: [-0.2, 3.5, 3.8],
    target: [0.0, 0.35, 0.55],
    metric: '16/32 lanes active per pass',
    durationMs: 5800,
  },
  {
    id: 'shared-tile',
    title: 'Threads reuse a tile in shared memory',
    caption:
      'Cooperating threads stage a reusable matrix tile into the 128 KiB on-chip Shared Memory / L1 scratchpad and hit a block barrier, feeding the Tensor Core without repeated HBM3 trips.',
    camera: [0.4, 3.4, 5.2],
    target: [0.0, 0.3, 1.45],
    metric: '128 KiB SRAM · ~25 cycles',
    durationMs: 5600,
  },
  {
    id: 'hbm-throughput',
    title: 'HBM3 stacks saturate the SM array',
    caption:
      'Four vertically stacked HBM3 modules stream wide bursts over the silicon interposer into the shared L2 cache, keeping all four warp schedulers and 32 execution lanes fed for peak throughput.',
    camera: [-5.6, 5.8, 7.6],
    target: [0.0, 0.45, 0.0],
    metric: '4× HBM3 stacks · ~2–3 TB/s',
    durationMs: 5800,
  },
] as const

// 32 instanced CUDA / FP32 lanes arranged as 4 sub-partitions × 8 lanes
interface LaneSpec {
  index: number
  sub: number
  x: number
  z: number
}

function GpuSmWorld({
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
  const laneMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const regMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const cIdle = useMemo(() => new THREE.Color(), [])
  const cActive = useMemo(() => new THREE.Color(), [])
  const cWarm = useMemo(() => new THREE.Color(), [])
  const cMasked = useMemo(() => new THREE.Color(), [])
  const cTin = useMemo(() => new THREE.Color(), [])
  const tempColor = useMemo(() => new THREE.Color(), [])

  const lanes = useMemo<LaneSpec[]>(() => {
    const arr: LaneSpec[] = []
    let index = 0
    for (let sub = 0; sub < 4; sub++) {
      const subX = -1.875 + sub * 1.25
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 4; col++) {
          arr.push({
            index: index++,
            sub,
            x: subX + (col - 1.5) * 0.25,
            z: 0.36 + row * 0.34,
          })
        }
      }
    }
    return arr
  }, [])

  // 32 register file slices matching the 4 sub-partitions
  const regSlices = useMemo(() => {
    const arr: { x: number; z: number; sub: number; slot: number }[] = []
    for (let sub = 0; sub < 4; sub++) {
      const subX = -1.875 + sub * 1.25
      for (let slot = 0; slot < 8; slot++) {
        arr.push({
          sub,
          slot,
          x: subX + (slot - 3.5) * 0.125,
          z: -0.32,
        })
      }
    }
    return arr
  }, [])

  const smds = useMemo<SmdSpec[]>(() => {
    const arr: SmdSpec[] = []
    for (let i = 0; i < 10; i++) {
      arr.push({ position: [-3.1 + i * 0.68, TOP_Y, 3.15], rotationY: 0, scale: 1.0 })
      arr.push({ position: [-3.1 + i * 0.68, TOP_Y, -3.15], rotationY: 0, scale: 1.0 })
    }
    return arr
  }, [])

  useFrame((state) => {
    const t = reducedMotion || !playing ? 0.6 : state.clock.elapsedTime
    const wave = 0.5 + 0.5 * Math.sin(t * 5.2)
    const branchFlip = reducedMotion ? 0 : Math.floor(t * 0.85) % 2

    cIdle.set(theme.chipEdge)
    cActive.set(theme.copperBright)
    cWarm.set(theme.copper)
    cMasked.set(theme.maskSunken)
    cTin.set(theme.tin)

    // Animate 32 SIMT execution lanes
    const laneMesh = laneMeshRef.current
    if (laneMesh) {
      for (let i = 0; i < lanes.length; i++) {
        const l = lanes[i]
        let lift = 0
        let scaleY = 1
        tempColor.copy(cIdle)

        if (stepIndex === 0) {
          tempColor.lerpColors(cIdle, cTin, 0.45)
        } else if (stepIndex === 1) {
          // Lockstep SIMT wave across all 32 lanes
          tempColor.lerpColors(cWarm, cActive, 0.4 + 0.6 * wave)
          scaleY = 1.15 + 0.35 * wave
          lift = 0.02 * wave
        } else if (stepIndex === 2) {
          // Sub-partitions 0 & 1 switch cleanly to Warp 1 while Warp 0 waits on HBM3
          const activeWarp1 = l.sub >= 1
          if (activeWarp1) {
            tempColor.lerpColors(cWarm, cActive, 0.35 + 0.65 * wave)
            scaleY = 1.2 + 0.25 * wave
          } else {
            tempColor.copy(cTin)
            scaleY = 0.85
          }
        } else if (stepIndex === 3) {
          // Branch divergence: half active, half predicated off!
          const inLeftHalf = l.index < 16
          const enabled = branchFlip === 0 ? inLeftHalf : !inLeftHalf
          if (enabled) {
            tempColor.lerpColors(cWarm, cActive, 0.55 + 0.45 * wave)
            scaleY = 1.45
            lift = 0.03
          } else {
            tempColor.copy(cMasked)
            scaleY = 0.55
          }
        } else if (stepIndex === 4) {
          // Cooperative shared-memory tile compute
          const diag = 0.5 + 0.5 * Math.sin(t * 4.5 - l.sub * 0.7)
          tempColor.lerpColors(cTin, cActive, diag)
          scaleY = 1.05 + 0.25 * diag
        } else if (stepIndex === 5) {
          // Peak throughput: rapid rippling saturation across all 32 lanes
          const rip = 0.5 + 0.5 * Math.sin(t * 6.5 - l.index * 0.22)
          tempColor.lerpColors(cWarm, cActive, rip)
          scaleY = 1.2 + 0.35 * rip
          lift = 0.025 * rip
        }

        dummy.position.set(l.x, TOP_Y + 0.31 + lift, l.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, scaleY, 1)
        dummy.updateMatrix()
        laneMesh.setMatrixAt(i, dummy.matrix)
        laneMesh.setColorAt(i, tempColor)
      }
      laneMesh.instanceMatrix.needsUpdate = true
      if (laneMesh.instanceColor) laneMesh.instanceColor.needsUpdate = true
    }

    // Animate 32 Register File slices
    const regMesh = regMeshRef.current
    if (regMesh) {
      for (let i = 0; i < regSlices.length; i++) {
        const r = regSlices[i]
        const activeReg =
          stepIndex === 1 ||
          stepIndex === 5 ||
          (stepIndex === 0 && r.slot < 6) ||
          (stepIndex === 2 && (r.slot % 2 === 1)) ||
          (stepIndex === 3 && (branchFlip === 0 ? r.sub < 2 : r.sub >= 2))
        tempColor.copy(activeReg ? cActive : cTin)
        if (!activeReg && stepIndex === 3) tempColor.copy(cIdle)
        const h = activeReg ? 1.1 + 0.15 * wave : 0.78
        dummy.position.set(r.x, TOP_Y + 0.33, r.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, h, 1)
        dummy.updateMatrix()
        regMesh.setMatrixAt(i, dummy.matrix)
        regMesh.setColorAt(i, tempColor)
      }
      regMesh.instanceMatrix.needsUpdate = true
      if (regMesh.instanceColor) regMesh.instanceColor.needsUpdate = true
    }
  })

  const hbmPositions: readonly [number, number, string][] = [
    [-4.15, -1.15, 'HBM3-0'],
    [-4.15, 1.15, 'HBM3-1'],
    [4.15, -1.15, 'HBM3-2'],
    [4.15, 1.15, 'HBM3-3'],
  ]

  const hbmRightActive = stepIndex === 2 || stepIndex === 5
  const hbmLeftActive = stepIndex === 5
  const l2Active = stepIndex === 0 || stepIndex === 2 || stepIndex === 5
  const sharedActive = stepIndex === 4 || stepIndex === 5

  return (
    <group>
      {/* GPU Carrier Substrate PCB */}
      <PcbBoard
        width={BOARD_W}
        depth={BOARD_D}
        thickness={BOARD_T}
        theme={theme}
        designator="GPU INTERPOSER · 128 SM · HBM3"
      />
      <SmdArray items={smds} />

      {/* Silicon CoWoS Interposer Slab */}
      <mesh position={[0, TOP_Y + 0.045, 0]}>
        <boxGeometry args={[9.45, 0.09, 5.45]} />
        <meshStandardMaterial color={METALS.silicon} metalness={0.55} roughness={0.28} />
      </mesh>

      {/* Hero GPU Die Baseplate */}
      <mesh position={[0, TOP_Y + 0.14, 0.15]}>
        <boxGeometry args={[5.55, 0.12, 4.95]} />
        <meshStandardMaterial color={theme.chip} roughness={0.34} metalness={0.32} />
      </mesh>
      <SilkLabel position={[-2.58, TOP_Y + 0.21, -2.12]} fontSize={0.13} color={theme.silkDim} anchorX="left">
        STREAMING MULTIPROCESSOR (SM0)
      </SilkLabel>

      {/* Shared L2 Cache Bar across top of die */}
      <DieTile
        width={5.15}
        height={0.16}
        depth={0.68}
        position={[0, TOP_Y + 0.28, -1.78]}
        theme={theme}
        label="SHARED L2 CACHE (64 MiB)"
        active={l2Active}
      />

      {/* 4 Warp Schedulers inside SM */}
      {[0, 1, 2, 3].map((ws) => (
        <DieTile
          key={`ws-${ws}`}
          width={1.12}
          height={0.14}
          depth={0.52}
          position={[-1.875 + ws * 1.25, TOP_Y + 0.27, -0.98]}
          theme={theme}
          label={`WARP SCH ${ws}`}
          sublabel={stepIndex === 2 && ws === 0 ? 'SWAP W1' : stepIndex === 3 ? 'MASK' : 'SIMT'}
          active={stepIndex >= 1}
        />
      ))}

      {/* Instanced 65,536-Register File Bank */}
      <instancedMesh ref={regMeshRef} args={[undefined, undefined, regSlices.length]}>
        <boxGeometry args={[0.085, 0.18, 0.42]} />
        <meshStandardMaterial roughness={0.28} metalness={0.5} />
      </instancedMesh>
      <SilkLabel position={[0, TOP_Y + 0.22, -0.62]} fontSize={0.105} color={theme.silkDim}>
        REGISTER FILE (65K × 32-BIT)
      </SilkLabel>

      {/* Instanced 32 FP32 / INT32 SIMT Execution Lanes */}
      <instancedMesh ref={laneMeshRef} args={[undefined, undefined, lanes.length]}>
        <boxGeometry args={[0.19, 0.16, 0.24]} />
        <meshStandardMaterial roughness={0.24} metalness={0.48} />
      </instancedMesh>
      <SilkLabel position={[0, TOP_Y + 0.22, 1.02]} fontSize={0.11} color={theme.silk}>
        32 SIMT ARITHMETIC LANES (1 WARP)
      </SilkLabel>

      {/* Shared Memory / L1 Scratchpad & Tensor Matrix Core at front of SM */}
      <DieTile
        width={3.35}
        height={0.16}
        depth={0.78}
        position={[-0.92, TOP_Y + 0.28, 1.78]}
        theme={theme}
        label="SHARED MEM / L1"
        sublabel="128 KiB SCRATCHPAD"
        active={sharedActive}
      />
      <DieTile
        width={1.65}
        height={0.16}
        depth={0.78}
        position={[1.72, TOP_Y + 0.28, 1.78]}
        theme={theme}
        label="TENSOR CORE"
        sublabel="D = A×B + C"
        active={stepIndex === 4 || stepIndex === 5}
      />

      {/* Internal L2 -> SM & SM -> Shared Mem copper traces */}
      <TraceBus
        points={[
          [0, TOP_Y + 0.2, -1.42],
          [0, TOP_Y + 0.2, -1.2],
        ]}
        lanes={4}
        laneSpacing={0.35}
        width={0.04}
        active={stepIndex === 0 || stepIndex === 2 || stepIndex === 5}
        reverse={stepIndex === 2}
        packets={2}
        speed={0.7}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={[
          [-0.92, TOP_Y + 0.2, 0.92],
          [-0.92, TOP_Y + 0.2, 1.38],
        ]}
        lanes={4}
        laneSpacing={0.28}
        width={0.036}
        active={sharedActive}
        packets={2}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <TraceBus
        points={[
          [0.78, TOP_Y + 0.2, 1.78],
          [0.9, TOP_Y + 0.2, 1.78],
        ]}
        lanes={3}
        laneSpacing={0.18}
        width={0.032}
        active={sharedActive}
        packets={2}
        speed={0.75}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* 4 Tall Laminated HBM3 Memory Stacks flanking the GPU die */}
      {hbmPositions.map(([hx, hz, name], idx) => {
        const isRight = hx > 0
        const active = isRight ? hbmRightActive : hbmLeftActive
        const busXStart = isRight ? 2.82 : -2.82
        const busXEnd = isRight ? 3.52 : -3.52
        return (
          <group key={name}>
            <group position={[hx, TOP_Y + 0.1, hz]}>
              {/* Base logic die */}
              <mesh position={[0, 0.06, 0]}>
                <boxGeometry args={[1.18, 0.12, 1.72]} />
                <meshStandardMaterial color={theme.chip} roughness={0.4} metalness={0.25} />
              </mesh>
              {/* 8 stacked HBM3 DRAM dies with TSV copper edge glints */}
              {Array.from({ length: 8 }).map((_, layer) => (
                <mesh key={layer} position={[0, 0.16 + layer * 0.088, 0]}>
                  <boxGeometry args={[1.08, 0.062, 1.62]} />
                  <meshStandardMaterial
                    color={active && layer % 2 === 0 ? METALS.aluminum : METALS.aluminumDark}
                    metalness={0.82}
                    roughness={0.26}
                    emissive={theme.copper}
                    emissiveIntensity={active ? 0.35 : 0.02}
                  />
                </mesh>
              ))}
              <SilkLabel position={[0, 0.88, 0]} fontSize={0.15} color={theme.chipInk}>
                {name}
              </SilkLabel>
            </group>

            {/* Wide 1024-bit Silicon Interposer Bus connecting HBM3 <-> L2 */}
            <TraceBus
              points={[
                [busXStart, TOP_Y + 0.095, hz * 0.85],
                [busXEnd, TOP_Y + 0.095, hz * 0.85],
              ]}
              lanes={6}
              laneSpacing={0.15}
              width={0.036}
              active={active}
              reverse={stepIndex === 5 || (stepIndex === 2 && idx === 3)}
              packets={3}
              speed={0.68}
              color={theme.copper}
              packetColor={theme.copperBright}
              holeColor={theme.maskSunken}
              reducedMotion={reducedMotion}
              playing={playing}
            />
          </group>
        )
      })}
    </group>
  )
}

export default function GpuSmScene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="Inside a GPU Streaming Multiprocessor"
      ariaLabel="Interactive 3D GPU interposer showing four HBM3 memory stacks, shared L2 cache, and a Streaming Multiprocessor executing 32-wide SIMT warps, hiding latency, handling divergence, and reusing shared memory"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={38}
      minDistance={3.0}
      maxDistance={17}
      shadowScale={14}
      renderScene={({ stepIndex, theme, playing, reducedMotion }) => (
        <GpuSmWorld
          stepIndex={stepIndex}
          theme={theme}
          playing={playing}
          reducedMotion={reducedMotion}
        />
      )}
    />
  )
}
