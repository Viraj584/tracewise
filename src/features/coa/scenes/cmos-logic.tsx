import type { SceneProps } from '../SceneSlot'
import {
  ChipPackage,
  METALS,
  PcbBoard,
  SceneShell,
  SilkLabel,
  TraceBus,
  ViaPad,
  type SceneStep,
  type SceneTheme,
  type Vec3,
} from './kit'
import { StatusLed } from './kit/verticalLink'

interface LogicStep extends SceneStep {
  focus: 'switch' | 'inverter' | 'nand' | 'sram' | 'clock' | 'power'
}

const STEPS: readonly LogicStep[] = [
  {
    id: 'switch',
    title: 'A transistor is a voltage-controlled switch',
    metric: 'gate voltage controls the channel',
    caption:
      'The gate is separated from the silicon channel by a thin oxide, so it draws almost no current. Raising the gate voltage on an n-channel MOSFET attracts carriers and opens a low-resistance path from source to drain; lowering it closes the path.',
    camera: [-3.4, 4.8, 6.2],
    target: [-2.9, 0.2, -0.25],
    durationMs: 5600,
    focus: 'switch',
  },
  {
    id: 'inverter',
    title: 'CMOS pairs one n-channel and one p-channel device',
    metric: 'high in → low out · near-zero static current',
    caption:
      'In an inverter the p-channel transistor pulls the output up when the input is low, and the n-channel transistor pulls it down when the input is high. One device is always off, so a stable output has no direct supply-to-ground path.',
    camera: [-2.2, 4.2, 5.4],
    target: [-2.7, 0.2, 0.15],
    durationMs: 5600,
    focus: 'inverter',
  },
  {
    id: 'nand',
    title: 'NAND is universal: two pMOS in parallel, two nMOS in series',
    metric: '4 transistors · output low only when A = B = 1',
    caption:
      'The parallel p-channel pair pulls the output high if either input is low. The series n-channel pair pulls it low only when both inputs are high. Invert, AND, OR, XOR and every adder can be built from this one gate.',
    camera: [0.4, 4.9, 6.0],
    target: [0.2, 0.2, -0.65],
    durationMs: 5600,
    focus: 'nand',
  },
  {
    id: 'sram',
    title: 'Cross-coupled inverters latch one bit',
    metric: '6T SRAM cell · positive feedback holds state',
    caption:
      'Two inverters feed each other’s input, so each reinforces the other’s output. The loop has two stable states and holds one bit as long as power remains. Two extra access transistors connect the cell to a differential bitline pair during a read or write.',
    camera: [2.0, 4.7, 5.9],
    target: [2.4, 0.2, 0.15],
    durationMs: 5600,
    focus: 'sram',
  },
  {
    id: 'clock',
    title: 'A clock edge decides when state is committed',
    metric: '4 GHz → 250 ps period · skew and jitter eat margin',
    caption:
      'Combinational logic is allowed to settle during the clock period. At the edge, flip-flops capture the result and pass it to the next stage. A balanced clock tree delivers the edge to every register at nearly the same time; the remaining skew and jitter reduce the time available for logic.',
    camera: [-1.2, 5.4, 7.0],
    target: [-0.4, 0.2, 1.55],
    durationMs: 5600,
    focus: 'clock',
  },
  {
    id: 'power',
    title: 'Switching costs energy; leakage costs power at rest',
    metric: 'P ≈ αCV²f + leakage',
    caption:
      'Dynamic power is spent charging and discharging capacitance every time a node changes state. Leakage flows through off transistors even when the circuit is idle. That is why clock gating, lower voltage and power gating save energy without changing the logical function.',
    camera: [0.2, 6.4, 8.2],
    target: [0, 0.2, 0.3],
    durationMs: 5800,
    focus: 'power',
  },
]

const TOP = 0.09

function Transistor({
  position,
  kind,
  on,
  theme,
  label,
}: {
  position: Vec3
  kind: 'p' | 'n'
  on: boolean
  theme: SceneTheme
  label?: string
}) {
  const body = kind === 'p' ? theme.copper : theme.tin
  return (
    <group position={position}>
      <mesh position={[0, TOP, 0]}>
        <boxGeometry args={[0.5, 0.05, 0.3]} />
        <meshStandardMaterial color={body} roughness={0.4} metalness={0.55} />
      </mesh>
      <mesh position={[0, TOP + 0.035, 0]}>
        <boxGeometry args={[0.14, 0.045, 0.34]} />
        <meshStandardMaterial
          color={on ? theme.copperBright : theme.chipEdge}
          emissive={on ? theme.copperBright : '#000000'}
          emissiveIntensity={on ? 0.85 : 0}
          roughness={0.32}
          metalness={0.4}
        />
      </mesh>
      <SilkLabel position={[0, TOP + 0.075, 0.24]} fontSize={0.09} color={theme.silkDim}>
        {label ?? (kind === 'p' ? 'pMOS' : 'nMOS')}
      </SilkLabel>
      <StatusLed
        position={[0.33, TOP + 0.02, 0]}
        active={on}
        pulse={false}
        color={theme.copperBright}
        offColor={theme.chipEdge}
        label=""
      />
    </group>
  )
}

function Rail({ from, to, theme, color }: { from: Vec3; to: Vec3; theme: SceneTheme; color: string }) {
  return (
    <TraceBus
      points={[from, to]}
      width={0.055}
      active={false}
      packets={0}
      color={color}
      packetColor={color}
      holeColor={theme.maskSunken}
      reducedMotion
      playing={false}
    />
  )
}

function LogicWorld({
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
  const focus = STEPS[stepIndex]?.focus
  const inverterHot = focus === 'switch' || focus === 'inverter'
  const nandHot = focus === 'nand'
  const sramHot = focus === 'sram'
  const clockHot = focus === 'clock'

  return (
    <group>
      <PcbBoard
        width={11}
        depth={7}
        thickness={0.12}
        theme={theme}
        designator="CMOS LOGIC · TRANSISTOR → GATE → LATCH → CLOCK"
      />

      {/* Supply rails */}
      <Rail from={[-5.0, TOP, -3.0]} to={[5.0, TOP, -3.0]} theme={theme} color={theme.led} />
      <Rail from={[-5.0, TOP, 3.0]} to={[5.0, TOP, 3.0]} theme={theme} color={theme.tin} />
      <SilkLabel position={[-4.6, TOP + 0.02, -3.18]} fontSize={0.11} color={theme.led}>
        VDD
      </SilkLabel>
      <SilkLabel position={[-4.6, TOP + 0.02, 3.08]} fontSize={0.11} color={theme.silkDim}>
        GND
      </SilkLabel>

      {/* Inverter block */}
      <group position={[-2.6, 0, -0.2]}>
        <mesh position={[0, TOP, 0]}>
          <boxGeometry args={[1.7, 0.035, 1.9]} />
          <meshStandardMaterial color={theme.maskSunken} roughness={0.7} />
        </mesh>
        <SilkLabel position={[0, TOP + 0.02, -0.78]} fontSize={0.1} color={theme.silk}>
          CMOS INVERTER
        </SilkLabel>
        <Transistor position={[-0.35, 0, -0.32]} kind="p" on={!inverterHot || focus === 'switch'} theme={theme} />
        <Transistor position={[-0.35, 0, 0.32]} kind="n" on={inverterHot} theme={theme} />
        <TraceBus
          points={[
            [-1.25, TOP + 0.01, 0],
            [-0.72, TOP + 0.01, 0],
            [-0.6, TOP + 0.01, -0.32],
          ]}
          width={0.04}
          active
          packets={inverterHot ? 2 : 0}
          color={theme.copper}
          packetColor={focus === 'inverter' ? theme.copperBright : theme.tin}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
        <TraceBus
          points={[
            [0.05, TOP + 0.01, -0.32],
            [0.35, TOP + 0.01, 0],
            [0.88, TOP + 0.01, 0],
          ]}
          width={0.04}
          active
          packets={inverterHot ? 2 : 0}
          color={theme.copper}
          packetColor={theme.copperBright}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
        <SilkLabel position={[-1.3, TOP + 0.02, 0.2]} fontSize={0.09} color={theme.silkDim}>
          IN
        </SilkLabel>
        <SilkLabel position={[0.9, TOP + 0.02, 0.2]} fontSize={0.09} color={theme.silkDim}>
          OUT
        </SilkLabel>
      </group>

      {/* NAND block */}
      <group position={[0.7, 0, -1.3]}>
        <mesh position={[0, TOP, 0]}>
          <boxGeometry args={[2.2, 0.035, 2.0]} />
          <meshStandardMaterial color={theme.maskSunken} roughness={0.7} />
        </mesh>
        <SilkLabel position={[0, TOP + 0.02, -0.84]} fontSize={0.1} color={theme.silk}>
          NAND · A = 1, B = 1
        </SilkLabel>
        <Transistor position={[-0.55, 0, -0.34]} kind="p" on={false} theme={theme} />
        <Transistor position={[0.55, 0, -0.34]} kind="p" on={false} theme={theme} />
        <Transistor position={[-0.55, 0, 0.34]} kind="n" on={nandHot} theme={theme} />
        <Transistor position={[0.55, 0, 0.34]} kind="n" on={nandHot} theme={theme} />
        <TraceBus
          points={[
            [-1.35, TOP + 0.01, 0],
            [-1.05, TOP + 0.01, 0],
            [-1.05, TOP + 0.01, -0.34],
            [-0.9, TOP + 0.01, -0.34],
          ]}
          width={0.035}
          active
          packets={nandHot ? 1 : 0}
          color={theme.copper}
          packetColor={theme.copperBright}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
        <TraceBus
          points={[
            [0.05, TOP + 0.01, 0.34],
            [0.05, TOP + 0.01, 0.72],
            [0.95, TOP + 0.01, 0.72],
          ]}
          width={0.035}
          active
          packets={nandHot ? 1 : 0}
          color={theme.copper}
          packetColor={theme.copperBright}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      </group>

      {/* SRAM cell: two cross-coupled inverters */}
      <group position={[2.85, 0, -0.15]}>
        <mesh position={[0, TOP, 0]}>
          <boxGeometry args={[2.2, 0.035, 2.15]} />
          <meshStandardMaterial color={theme.maskSunken} roughness={0.7} />
        </mesh>
        <SilkLabel position={[0, TOP + 0.02, -0.92]} fontSize={0.1} color={theme.silk}>
          6T SRAM CELL
        </SilkLabel>
        <Transistor position={[-0.5, 0, -0.3]} kind="p" on={sramHot} theme={theme} label="p1" />
        <Transistor position={[-0.5, 0, 0.3]} kind="n" on={sramHot} theme={theme} label="n1" />
        <Transistor position={[0.5, 0, -0.3]} kind="p" on={!sramHot} theme={theme} label="p2" />
        <Transistor position={[0.5, 0, 0.3]} kind="n" on={false} theme={theme} label="n2" />
        <TraceBus
          points={[
            [-0.18, TOP + 0.01, 0],
            [0.0, TOP + 0.01, 0.62],
            [0.32, TOP + 0.01, 0.5],
            [0.32, TOP + 0.01, 0],
          ]}
          width={0.035}
          active
          packets={sramHot ? 2 : 0}
          color={theme.copper}
          packetColor={theme.copperBright}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
        <TraceBus
          points={[
            [0.18, TOP + 0.01, 0],
            [0.0, TOP + 0.01, -0.62],
            [-0.32, TOP + 0.01, -0.5],
            [-0.32, TOP + 0.01, 0],
          ]}
          width={0.035}
          active
          packets={sramHot ? 2 : 0}
          color={theme.copper}
          packetColor={theme.copperBright}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
        <SilkLabel position={[-0.9, TOP + 0.02, 0.78]} fontSize={0.085} color={theme.silkDim}>
          BL
        </SilkLabel>
        <SilkLabel position={[0.9, TOP + 0.02, 0.78]} fontSize={0.085} color={theme.silkDim}>
          BL̄
        </SilkLabel>
      </group>

      {/* Clock tree */}
      <group position={[0.1, 0, 2.05]}>
        <ChipPackage
          width={1.5}
          height={0.2}
          depth={1.0}
          position={[-2.9, TOP, 0]}
          theme={theme}
          label="PLL"
          designator="REF → CORE CLK"
          active={clockHot}
          pins="qfp"
          emissiveColor={theme.copperBright}
        />
        <SilkLabel position={[-2.9, TOP + 0.3, -0.62]} fontSize={0.1} color={theme.silk}>
          CLOCK TREE
        </SilkLabel>
        <TraceBus
          points={[
            [-2.1, TOP + 0.01, 0],
            [-0.9, TOP + 0.01, 0],
            [-0.9, TOP + 0.01, 0.6],
            [2.3, TOP + 0.01, 0.6],
            [2.3, TOP + 0.01, 0],
          ]}
          width={0.04}
          active
          packets={clockHot ? 4 : 0}
          color={theme.copper}
          packetColor={clockHot ? theme.copperBright : theme.tin}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
        {[-1.9, -0.4, 1.1, 2.5].map((x) => (
          <group key={x} position={[x, TOP, 0.6]}>
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[0.34, 0.14, 0.34]} />
              <meshStandardMaterial
                color={clockHot ? theme.copperBright : theme.chip}
                emissive={clockHot ? theme.copperBright : '#000000'}
                emissiveIntensity={clockHot ? 0.5 : 0}
                roughness={0.4}
                metalness={0.3}
              />
            </mesh>
            <SilkLabel position={[0, 0.2, 0.24]} fontSize={0.08} color={theme.silkDim}>
              FF
            </SilkLabel>
          </group>
        ))}
        <SilkLabel position={[0.2, TOP + 0.02, 1.05]} fontSize={0.085} color={theme.silkDim}>
          CLK DISTRIBUTION → REGISTERS
        </SilkLabel>
      </group>

      {/* Power annotation pads */}
      <ViaPad position={[-5.0, TOP, -3.0]} color={theme.led} holeColor={theme.maskSunken} />
      <ViaPad position={[5.0, TOP, -3.0]} color={theme.led} holeColor={theme.maskSunken} />
      <ViaPad position={[-5.0, TOP, 3.0]} color={METALS.solder} holeColor={theme.maskSunken} />
      <ViaPad position={[5.0, TOP, 3.0]} color={METALS.solder} holeColor={theme.maskSunken} />
    </group>
  )
}

export default function CmosLogicScene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="From a transistor to a clocked logic gate"
      ariaLabel="Exploded silicon logic model showing an n-channel and p-channel transistor, a CMOS inverter, a four-transistor NAND gate, a six-transistor SRAM cell, a clock distribution tree and power rails"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={38}
      minDistance={3}
      maxDistance={18}
      shadowScale={14}
      renderScene={({ stepIndex, theme, playing, reducedMotion }) => (
        <LogicWorld stepIndex={stepIndex} theme={theme} playing={playing} reducedMotion={reducedMotion} />
      )}
    />
  )
}
