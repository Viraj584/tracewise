import { useMemo, useRef } from 'react'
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
} from './kit'
import { DieTile, SignalConduit, StatusLed } from './kit/verticalLink'

const BOARD_W = 12.2
const BOARD_D = 5.2
const BOARD_T = 0.16
const TOP_Y = BOARD_T / 2

const STEPS: readonly SceneStep[] = [
  {
    id: 'key-close',
    title: 'Mechanical switch closes and MCU debounces',
    caption:
      'Pressing the A key bridges the copper leaf contact. The keyboard microcontroller scans its matrix, filters contact bounce (~1–5 ms), and packs an 8-byte USB HID usage report (0x04).',
    camera: [-5.6, 3.1, 4.4],
    target: [-4.55, 0.55, 0.0],
    metric: '~1–5 ms debounce · 8 B HID',
    durationMs: 5200,
  },
  {
    id: 'usb-poll',
    title: 'xHCI controller fetches report over USB',
    caption:
      'USB keyboards do not push unsolicited data; at the next periodic Interrupt-IN poll (1–8 ms), the motherboard xHCI host controller pulls the report and DMAs it into a host transfer ring.',
    camera: [-3.4, 3.6, 5.2],
    target: [-3.1, 0.45, 0.0],
    metric: '1–8 ms USB poll · xHCI DMA',
    durationMs: 5400,
  },
  {
    id: 'irq-input',
    title: 'MSI-X interrupt wakes kernel input stack',
    caption:
      'xHCI writes a completion event and fires an MSI-X interrupt to the CPU. The Linux USB/HID driver translates usage 0x04 into an evdev key event and wakes the display compositor.',
    camera: [-1.4, 3.9, 5.0],
    target: [-1.35, 0.4, -0.1],
    metric: 'MSI-X IRQ · evdev event',
    durationMs: 5400,
  },
  {
    id: 'app-layout',
    title: 'Compositor routes key to app and records draws',
    caption:
      'The compositor delivers the key event to the focused terminal. The app applies the active keymap, inserts the character A, shapes the glyph, and records GPU draw commands in RAM.',
    camera: [-0.3, 4.2, 5.5],
    target: [-0.35, 0.45, -0.45],
    metric: 'Keymap → text layout → cmd buf',
    durationMs: 5400,
  },
  {
    id: 'gpu-render',
    title: 'GPU rasterizes the glyph into the back buffer',
    caption:
      'The CPU rings the GPU doorbell over PCIe. The GPU command processor fetches the draw list and rasterizes the anti-aliased glyph A into the back framebuffer in graphics memory.',
    camera: [1.1, 3.8, 5.1],
    target: [0.95, 0.4, 0.35],
    metric: 'PCIe doorbell · GPU rasterizer',
    durationMs: 5600,
  },
  {
    id: 'vblank-flip',
    title: 'Compositor commits atomic swap at vblank',
    caption:
      'The compositor blends the window surface and submits a KMS atomic page-flip synchronized to the display vertical blanking interval (16.6 ms at 60 Hz, 8.3 ms at 120 Hz) to prevent tearing.',
    camera: [2.5, 3.6, 5.5],
    target: [2.35, 0.85, 0.0],
    metric: 'Atomic page-flip · vblank sync',
    durationMs: 5600,
  },
  {
    id: 'scanout-pixel',
    title: 'DisplayPort scanout illuminates the pixels',
    caption:
      'The display engine streams rows top-to-bottom over DisplayPort lanes. The monitor drives the RGB subpixels for A—completing the journey from finger to photons in roughly 15–40 ms.',
    camera: [1.6, 2.7, 5.4],
    target: [4.05, 1.38, -0.05],
    metric: 'DisplayPort scanout · ~15–40 ms',
    durationMs: 6000,
  },
] as const

// 7 columns × 9 rows bitmap for crisp glyph 'A' on the 3D monitor pixel matrix
const GLYPH_A = [
  '0011100',
  '0110110',
  '1100011',
  '1100011',
  '1111111',
  '1111111',
  '1100011',
  '1100011',
  '1100011',
] as const

const PIXEL_COLS = 7
const PIXEL_ROWS = 9
const PIXEL_COUNT = PIXEL_COLS * PIXEL_ROWS

function KeypressToPixelWorld({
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
  const keycapGroupRef = useRef<THREE.Group | null>(null)
  const pixelMeshRef = useRef<THREE.InstancedMesh | null>(null)
  const scanBarRef = useRef<THREE.Mesh | null>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const cOff = useMemo(() => new THREE.Color(), [])
  const cLit = useMemo(() => new THREE.Color(), [])
  const cScan = useMemo(() => new THREE.Color(), [])
  const cBack = useMemo(() => new THREE.Color(), [])
  const tempColor = useMemo(() => new THREE.Color(), [])

  const pixels = useMemo(() => {
    const arr: { row: number; col: number; on: boolean; x: number; y: number }[] = []
    for (let r = 0; r < PIXEL_ROWS; r++) {
      for (let c = 0; c < PIXEL_COLS; c++) {
        const on = GLYPH_A[r][c] === '1'
        const x = (c - (PIXEL_COLS - 1) / 2) * 0.21
        const y = ((PIXEL_ROWS - 1) / 2 - r) * 0.21
        arr.push({ row: r, col: c, on, x, y })
      }
    }
    return arr
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = reducedMotion || !playing ? 0.7 : state.clock.elapsedTime

    // 1. Tactile keycap depression animation
    if (keycapGroupRef.current) {
      const targetPress =
        stepIndex === 0
          ? reducedMotion
            ? -0.22
            : -0.11 - 0.12 * (0.5 + 0.5 * Math.sin(t * 4.5))
          : stepIndex === 1
            ? -0.2
            : 0
      if (reducedMotion) {
        keycapGroupRef.current.position.y = targetPress
      } else {
        keycapGroupRef.current.position.y +=
          (targetPress - keycapGroupRef.current.position.y) * (1 - Math.exp(-10 * dt))
      }
    }

    // 2. Display pixel matrix & DisplayPort top-to-bottom scanout beam
    const scanRow =
      stepIndex === 6
        ? reducedMotion
          ? PIXEL_ROWS
          : ((t * 4.2) % (PIXEL_ROWS + 3))
        : -1

    if (scanBarRef.current) {
      const visible = stepIndex === 6 && !reducedMotion && scanRow <= PIXEL_ROWS
      scanBarRef.current.visible = visible
      if (visible) {
        const barY = ((PIXEL_ROWS - 1) / 2 - Math.min(PIXEL_ROWS - 1, scanRow)) * 0.21
        scanBarRef.current.position.y = barY
      }
    }

    const pMesh = pixelMeshRef.current
    if (pMesh) {
      cOff.set(theme.maskSunken)
      cBack.set(theme.chipEdge)
      cLit.set(theme.copperBright)
      cScan.set(theme.silk)

      for (let i = 0; i < pixels.length; i++) {
        const px = pixels[i]
        let scale = 0.86
        tempColor.copy(cOff)

        if (stepIndex === 5) {
          // Vblank swap ready — faint warm pre-glow on glyph
          tempColor.copy(px.on ? cBack : cOff)
        } else if (stepIndex === 6) {
          const passed = reducedMotion || px.row <= scanRow
          const onBeam = !reducedMotion && Math.abs(px.row - scanRow) < 0.85
          if (px.on && passed) {
            tempColor.copy(onBeam ? cScan : cLit)
            scale = onBeam ? 1.18 : 1.04
          } else if (onBeam) {
            tempColor.copy(cBack)
            scale = 0.94
          }
        }

        dummy.position.set(px.x, px.y, 0.08)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(scale, scale, 1)
        dummy.updateMatrix()
        pMesh.setMatrixAt(i, dummy.matrix)
        pMesh.setColorAt(i, tempColor)
      }
      pMesh.instanceMatrix.needsUpdate = true
      if (pMesh.instanceColor) pMesh.instanceColor.needsUpdate = true
    }
  })

  return (
    <group>
      {/* Continuous Blue Soldermask Bench PCB */}
      <PcbBoard
        width={BOARD_W}
        depth={BOARD_D}
        thickness={BOARD_T}
        theme={theme}
        designator="END-TO-END LATENCY · SWITCH → USB → CPU → GPU → DISPLAYPORT"
      />

      {/* ---------------- 1. Mechanical Key Switch + Keyboard MCU ---------------- */}
      <group position={[-4.85, TOP_Y, 0]}>
        {/* Switch plate housing */}
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[1.18, 0.28, 1.18]} />
          <meshStandardMaterial color={theme.chip} roughness={0.44} metalness={0.22} />
        </mesh>
        {/* Copper contact leaf visible through switch cutaway */}
        <mesh position={[0.22, 0.3, 0]}>
          <boxGeometry args={[0.06, 0.22, 0.34]} />
          <meshStandardMaterial
            color={METALS.copper}
            metalness={0.88}
            roughness={0.22}
            emissive={theme.copperBright}
            emissiveIntensity={stepIndex === 0 ? 1.15 : 0.1}
          />
        </mesh>

        {/* Moving Keycap + Stem */}
        <group ref={keycapGroupRef}>
          {/* Cross stem */}
          <mesh position={[0, 0.42, 0]}>
            <boxGeometry args={[0.26, 0.26, 0.26]} />
            <meshStandardMaterial color={theme.copper} roughness={0.35} metalness={0.4} />
          </mesh>
          {/* Sculpted tapered keycap */}
          <mesh position={[0, 0.68, 0]}>
            <cylinderGeometry args={[0.42, 0.56, 0.34, 4]} />
            <meshStandardMaterial
              color={stepIndex === 0 ? theme.maskRaised : theme.chipEdge}
              roughness={0.32}
              metalness={0.22}
              emissive={theme.copper}
              emissiveIntensity={stepIndex === 0 ? 0.32 : 0.04}
            />
          </mesh>
          <SilkLabel
            position={[0, 0.86, 0]}
            rotation={[-Math.PI / 2, 0, Math.PI / 4]}
            fontSize={0.26}
            color={stepIndex === 0 ? theme.copperBright : theme.silk}
          >
            A
          </SilkLabel>
        </group>

        {/* Keyboard Matrix MCU */}
        <ChipPackage
          width={0.68}
          height={0.12}
          depth={0.68}
          position={[0, 0.06, 1.25]}
          theme={theme}
          pins="qfp"
          label="MCU"
          active={stepIndex === 0 || stepIndex === 1}
        />
        <SilkLabel position={[0, 0.01, -0.95]} fontSize={0.12} color={theme.silkDim}>
          KEY SWITCH
        </SilkLabel>
      </group>

      {/* Curved USB HID Cable Conduit -> xHCI Host Controller */}
      <SignalConduit
        points={[
          [-4.45, TOP_Y + 0.1, 1.25],
          [-3.85, TOP_Y + 0.38, 1.25],
          [-3.4, TOP_Y + 0.38, 0.45],
          [-3.05, TOP_Y + 0.14, 0.45],
        ]}
        radius={0.036}
        active={stepIndex === 1}
        packets={3}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <SilkLabel position={[-3.75, TOP_Y + 0.01, 1.65]} fontSize={0.115} color={theme.silkDim}>
        USB HID CABLE
      </SilkLabel>

      {/* ---------------- 2. xHCI Host Controller ---------------- */}
      <ChipPackage
        width={1.0}
        height={0.16}
        depth={1.05}
        position={[-2.95, TOP_Y + 0.08, 0.15]}
        theme={theme}
        pins="qfp"
        label="xHCI"
        designator="U2 USB"
        active={stepIndex === 1 || stepIndex === 2}
      />

      {/* xHCI -> CPU MSI-X & Input bus */}
      <TraceBus
        points={[
          [-2.42, TOP_Y, 0.15],
          [-1.95, TOP_Y, 0.15],
        ]}
        lanes={3}
        laneSpacing={0.12}
        width={0.036}
        active={stepIndex === 2}
        packets={2}
        speed={0.72}
        color={theme.copper}
        packetColor={stepIndex === 2 ? theme.led : theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* ---------------- 3. CPU Package (Input Stack / App / Compositor) ---------------- */}
      <group position={[-1.05, 0, 0.1]}>
        <ChipPackage
          width={1.85}
          height={0.2}
          depth={2.15}
          position={[0, TOP_Y + 0.1, 0]}
          theme={theme}
          pins="bga"
          designator="U3 CPU"
          active={stepIndex >= 2 && stepIndex <= 5}
        />
        <DieTile
          width={1.5}
          height={0.1}
          depth={0.52}
          position={[0, TOP_Y + 0.25, -0.62]}
          theme={theme}
          label="IRQ / EVDEV"
          active={stepIndex === 2}
          accentColor={stepIndex === 2 ? theme.led : theme.copperBright}
        />
        <DieTile
          width={1.5}
          height={0.1}
          depth={0.52}
          position={[0, TOP_Y + 0.25, 0.0]}
          theme={theme}
          label="APP / GLYPH"
          active={stepIndex === 3}
        />
        <DieTile
          width={1.5}
          height={0.1}
          depth={0.52}
          position={[0, TOP_Y + 0.25, 0.62]}
          theme={theme}
          label="COMPOSITOR"
          active={stepIndex === 3 || stepIndex === 5}
        />
      </group>

      {/* ---------------- 4. RAM / Swapchain Buffers ---------------- */}
      <DimmModule
        position={[0.15, TOP_Y + 0.08, -1.55]}
        rotation={[0, Math.PI / 2, 0]}
        length={2.35}
        height={0.68}
        theme={theme}
        label={stepIndex >= 5 ? 'FRONT / BACK FB' : 'RAM RING + CMD'}
        active={stepIndex === 1 || stepIndex === 3 || stepIndex === 5}
      />
      <TraceBus
        points={[
          [-0.85, TOP_Y, -1.0],
          [-0.45, TOP_Y, -1.45],
        ]}
        lanes={3}
        laneSpacing={0.12}
        width={0.032}
        active={stepIndex === 1 || stepIndex === 3 || stepIndex === 5}
        packets={2}
        speed={0.65}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* CPU -> GPU PCIe Command Submission Bus */}
      <TraceBus
        points={[
          [-0.1, TOP_Y, 0.35],
          [0.52, TOP_Y, 0.35],
        ]}
        lanes={4}
        laneSpacing={0.12}
        width={0.038}
        active={stepIndex === 4 || stepIndex === 5}
        packets={3}
        speed={0.72}
        color={theme.copper}
        packetColor={theme.copperBright}
        holeColor={theme.maskSunken}
        reducedMotion={reducedMotion}
        playing={playing}
      />

      {/* ---------------- 5. GPU Package (Rasterizer + Display Engine) ---------------- */}
      <group position={[1.42, 0, 0.35]}>
        <ChipPackage
          width={1.75}
          height={0.2}
          depth={2.0}
          position={[0, TOP_Y + 0.1, 0]}
          theme={theme}
          pins="bga"
          designator="U4 GPU"
          active={stepIndex >= 4}
        />
        <DieTile
          width={1.4}
          height={0.1}
          depth={0.72}
          position={[0, TOP_Y + 0.25, -0.44]}
          theme={theme}
          label="RASTER / ROP"
          sublabel="GLYPH 'A'"
          active={stepIndex === 4}
        />
        <DieTile
          width={1.4}
          height={0.1}
          depth={0.72}
          position={[0, TOP_Y + 0.25, 0.44]}
          theme={theme}
          label="DISPLAY ENG"
          sublabel={stepIndex === 5 ? 'VBLANK FLIP' : 'DP SCANOUT'}
          active={stepIndex === 5 || stepIndex === 6}
        />
      </group>

      {/* Curved DisplayPort Cable Conduit -> Tilted Monitor Panel */}
      <SignalConduit
        points={[
          [2.32, TOP_Y + 0.16, 0.55],
          [2.85, TOP_Y + 0.52, 0.55],
          [3.35, TOP_Y + 0.85, 0.25],
          [3.95, TOP_Y + 0.85, -0.05],
        ]}
        radius={0.04}
        active={stepIndex === 5 || stepIndex === 6}
        packets={4}
        speed={0.78}
        color={theme.copper}
        packetColor={theme.copperBright}
        reducedMotion={reducedMotion}
        playing={playing}
      />
      <SilkLabel position={[2.95, TOP_Y + 0.01, 1.08]} fontSize={0.115} color={theme.silkDim}>
        DISPLAYPORT
      </SilkLabel>

      {/* ---------------- 6. Tilted Monitor Panel & Instanced Pixel Matrix ---------------- */}
      <group position={[4.35, TOP_Y, -0.05]} rotation={[0, -0.48, 0]}>
        {/* Aluminum monitor base & stand column */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[1.35, 0.08, 0.88]} />
          <meshStandardMaterial color={METALS.aluminumDark} metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.65, -0.22]}>
          <boxGeometry args={[0.24, 1.25, 0.14]} />
          <meshStandardMaterial color={METALS.aluminum} metalness={0.85} roughness={0.26} />
        </mesh>

        {/* Display Bezel & Screen Assembly */}
        <group position={[0, 1.48, 0]}>
          <mesh position={[0, 0, -0.06]}>
            <boxGeometry args={[1.95, 2.38, 0.14]} />
            <meshStandardMaterial color={theme.chip} roughness={0.36} metalness={0.3} />
          </mesh>
          {/* Recessed dark glass screen plane */}
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[1.72, 2.14, 0.04]} />
            <meshPhysicalMaterial
              color={theme.maskSunken}
              roughness={0.18}
              metalness={0.1}
              clearcoat={0.7}
            />
          </mesh>

          {/* 7×9 Instanced Subpixel Grid lighting up glyph 'A' */}
          <instancedMesh ref={pixelMeshRef} args={[undefined, undefined, PIXEL_COUNT]}>
            <boxGeometry args={[0.165, 0.165, 0.045]} />
            <meshStandardMaterial roughness={0.2} metalness={0.2} />
          </instancedMesh>

          {/* Active DisplayPort horizontal scanout beam */}
          <mesh ref={scanBarRef} position={[0, 0, 0.11]} visible={false}>
            <boxGeometry args={[1.64, 0.055, 0.03]} />
            <meshStandardMaterial
              color={theme.silk}
              emissive={theme.copperBright}
              emissiveIntensity={2.0}
            />
          </mesh>

          <SilkLabel
            position={[0, -1.11, 0.03]}
            rotation={[0, 0, 0]}
            fontSize={0.1}
            color={theme.silkDim}
          >
            60-120 HZ PANEL
          </SilkLabel>
        </group>

        <StatusLed
          position={[0.72, 0.08, 0.3]}
          color={theme.copperBright}
          offColor={theme.chipEdge}
          active={stepIndex === 6}
          pulse
          playing={playing}
          reducedMotion={reducedMotion}
          label="VSYNC"
          labelColor={theme.silkDim}
        />
      </group>
    </group>
  )
}

export default function KeypressToPixelScene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="Keypress to pixel: switch to photons"
      ariaLabel="Interactive 3D desk-to-silicon diorama tracing a physical A keypress through a mechanical switch, USB HID cable, xHCI controller, CPU input stack and compositor, GPU rasterizer, DisplayPort cable, and a 7 by 9 pixel matrix display"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={39}
      minDistance={3.2}
      maxDistance={19}
      shadowScale={16}
      renderScene={({ stepIndex, theme, playing, reducedMotion }) => (
        <KeypressToPixelWorld
          stepIndex={stepIndex}
          theme={theme}
          playing={playing}
          reducedMotion={reducedMotion}
        />
      )}
    />
  )
}
