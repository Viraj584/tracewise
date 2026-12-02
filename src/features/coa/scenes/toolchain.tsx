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

interface ToolStep extends SceneStep {
  active: readonly string[]
  segments: readonly string[]
}

const STEPS: readonly ToolStep[] = [
  {
    id: 'source',
    title: 'The front end reads source and builds a syntax tree',
    metric: 'lex → parse → type-check',
    caption:
      'The compiler does not translate text straight to machine code. It tokenizes the source, parses it into an abstract syntax tree, and checks names, types and scopes. Syntax errors stop here, before any code is generated.',
    camera: [-3.8, 5.0, 6.3],
    target: [-3.3, 0.2, -1.7],
    durationMs: 5400,
    active: ['source', 'frontend'],
    segments: ['source-frontend'],
  },
  {
    id: 'ir',
    title: 'Lower to an intermediate representation and optimize',
    metric: 'SSA form · inlining · constant folding',
    caption:
      'The syntax tree is lowered into an intermediate representation, often static single assignment form. Optimizations inline small functions, fold constants, remove dead code and hoist loop-invariant work while preserving observable behaviour.',
    camera: [-1.2, 5.1, 6.7],
    target: [-1.2, 0.2, -1.75],
    durationMs: 5600,
    active: ['frontend', 'ir'],
    segments: ['frontend-ir'],
  },
  {
    id: 'backend',
    title: 'The back end selects instructions and allocates registers',
    metric: 'target ISA · register allocation · scheduling',
    caption:
      'The back end maps IR operations onto real instructions, assigns registers and schedules operations for the target pipeline. It must respect instruction latency, execution-port constraints and the calling convention, then the assembler encodes the result.',
    camera: [1.0, 5.0, 6.4],
    target: [0.7, 0.2, -1.7],
    durationMs: 5400,
    active: ['ir', 'backend'],
    segments: ['ir-backend'],
  },
  {
    id: 'link',
    title: 'The linker resolves symbols and lays out segments',
    metric: 'relocations · sections · program headers',
    caption:
      'Object files contain code, data, symbols and relocation records. The linker merges sections, resolves external references and assigns virtual addresses. It groups read-only code, writable data and zero-initialized data into the segments the loader will map.',
    camera: [3.4, 5.2, 6.8],
    target: [2.6, 0.2, -0.5],
    durationMs: 5600,
    active: ['backend', 'object', 'linker'],
    segments: ['backend-object', 'object-linker'],
  },
  {
    id: 'load',
    title: 'The loader maps the ELF image, lazily',
    metric: 'execve · ASLR · demand paging',
    caption:
      'execve replaces the process image with the ELF file. The kernel maps file-backed pages and sets the entry point; read-only code pages can be shared between processes. A page is not copied into physical RAM until the program first touches it.',
    camera: [0.4, 5.3, 7.0],
    target: [-0.2, 0.2, 0.4],
    durationMs: 5600,
    active: ['linker', 'elf', 'loader'],
    segments: ['linker-elf', 'elf-loader'],
  },
  {
    id: 'process',
    title: 'A process is code, data, heap, libraries and stack',
    metric: 'text · data · heap ↓ · mmap · stack ↑',
    caption:
      'The mapped program becomes a virtual address space with separate permissions. The heap grows upward, the stack grows downward, and shared libraries sit in their own mappings. The first instruction runs in user mode, and the first touch of a new page traps into the kernel to supply a frame.',
    camera: [-1.4, 5.8, 8.0],
    target: [-1.4, 0.2, 1.4],
    durationMs: 5800,
    active: ['loader', 'process', 'run'],
    segments: ['loader-process', 'process-run'],
  },
]

const TOP = 0.09

interface ModuleSpec {
  id: string
  label: string
  detail: string
  position: Vec3
  width?: number
  depth?: number
}

const MODULES: readonly ModuleSpec[] = [
  { id: 'source', label: 'SOURCE', detail: '.c / .rs / .ts', position: [-4.4, TOP, -2.35], width: 1.5, depth: 1.05 },
  { id: 'frontend', label: 'FRONT END', detail: 'lex · parse · types', position: [-2.2, TOP, -2.35], width: 1.55, depth: 1.05 },
  { id: 'ir', label: 'IR + OPT', detail: 'SSA · inline · fold', position: [0.0, TOP, -2.35], width: 1.55, depth: 1.05 },
  { id: 'backend', label: 'BACK END', detail: 'isel · regalloc', position: [2.2, TOP, -2.35], width: 1.55, depth: 1.05 },
  { id: 'object', label: 'OBJECT', detail: '.o + relocations', position: [4.3, TOP, -2.35], width: 1.5, depth: 1.05 },
  { id: 'linker', label: 'LINKER', detail: 'symbols → addresses', position: [4.3, TOP, -0.3], width: 1.5, depth: 1.05 },
  { id: 'elf', label: 'ELF', detail: 'phdrs · sections', position: [2.2, TOP, -0.3], width: 1.45, depth: 1.05 },
  { id: 'loader', label: 'LOADER', detail: 'execve · mmap', position: [0.0, TOP, -0.3], width: 1.5, depth: 1.05 },
  { id: 'process', label: 'PROCESS', detail: 'VM + permissions', position: [-2.2, TOP, -0.3], width: 1.55, depth: 1.05 },
  { id: 'run', label: 'RUN', detail: 'entry · fault-in', position: [-4.4, TOP, -0.3], width: 1.45, depth: 1.05 },
]

const SEGMENTS: Record<string, readonly Vec3[]> = {
  'source-frontend': [
    [-3.62, TOP + 0.02, -2.35],
    [-3.0, TOP + 0.02, -2.35],
  ],
  'frontend-ir': [
    [-1.4, TOP + 0.02, -2.35],
    [-0.8, TOP + 0.02, -2.35],
  ],
  'ir-backend': [
    [0.8, TOP + 0.02, -2.35],
    [1.4, TOP + 0.02, -2.35],
  ],
  'backend-object': [
    [3.0, TOP + 0.02, -2.35],
    [3.54, TOP + 0.02, -2.35],
  ],
  'object-linker': [
    [4.3, TOP + 0.02, -1.8],
    [4.3, TOP + 0.02, -0.85],
  ],
  'linker-elf': [
    [3.54, TOP + 0.02, -0.3],
    [2.95, TOP + 0.02, -0.3],
  ],
  'elf-loader': [
    [1.48, TOP + 0.02, -0.3],
    [0.77, TOP + 0.02, -0.3],
  ],
  'loader-process': [
    [-0.74, TOP + 0.02, -0.3],
    [-1.4, TOP + 0.02, -0.3],
  ],
  'process-run': [
    [-2.96, TOP + 0.02, -0.3],
    [-3.64, TOP + 0.02, -0.3],
  ],
}

function Module({ spec, hot, theme }: { spec: ModuleSpec; hot: boolean; theme: SceneTheme }) {
  return (
    <group>
      <ChipPackage
        width={spec.width ?? 1.5}
        height={hot ? 0.3 : 0.2}
        depth={spec.depth ?? 1.05}
        position={spec.position}
        theme={theme}
        label={spec.label}
        designator={spec.detail}
        active={hot}
        pins="qfp"
        emissiveColor={theme.copperBright}
        emissiveIntensity={hot ? 0.5 : 0}
      />
      <SilkLabel
        position={[spec.position[0], spec.position[1] + 0.02, spec.position[2] + (spec.depth ?? 1.05) / 2 + 0.2]}
        fontSize={0.085}
        color={hot ? theme.copperBright : theme.silkDim}
        maxWidth={1.8}
      >
        {spec.detail}
      </SilkLabel>
    </group>
  )
}

function ProcessMap({ active, theme }: { active: boolean; theme: SceneTheme }) {
  const rows = [
    ['TEXT', 'r-x · shared code'],
    ['DATA', 'rw- · globals'],
    ['HEAP', 'rw- · grows ↓'],
    ['LIBS', 'r-x · shared objects'],
    ['STACK', 'rw- · grows ↑'],
  ] as const
  return (
    <group position={[0.1, TOP, 2.35]}>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[9.2, 0.04, 2.0]} />
        <meshStandardMaterial color={theme.maskSunken} roughness={0.68} />
      </mesh>
      <SilkLabel position={[0, 0.05, -0.82]} fontSize={0.11} color={active ? theme.copperBright : theme.silk}>
        VIRTUAL ADDRESS SPACE OF THE NEW PROCESS
      </SilkLabel>
      {rows.map(([name, note], i) => (
        <group key={name} position={[-3.7 + (i % 5) * 1.85, 0.03, 0.05]}>
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[1.65, 0.02, 0.72]} />
            <meshStandardMaterial
              color={active ? theme.maskRaised : theme.mask}
              emissive={active ? theme.copper : '#000000'}
              emissiveIntensity={active ? 0.1 : 0}
              roughness={0.6}
            />
          </mesh>
          <SilkLabel position={[0, 0.04, -0.12]} fontSize={0.1} color={active ? theme.copperBright : theme.silk}>
            {name}
          </SilkLabel>
          <SilkLabel position={[0, 0.04, 0.16]} fontSize={0.065} color={theme.silkDim} maxWidth={1.5}>
            {note}
          </SilkLabel>
        </group>
      ))}
      <SilkLabel position={[0, 0.05, 0.62]} fontSize={0.075} color={theme.silkDim}>
        NOT ALL OF IT IS IN PHYSICAL RAM YET
      </SilkLabel>
    </group>
  )
}

function ToolchainWorld({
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
  const step = STEPS[stepIndex] ?? STEPS[0]
  const active = new Set(step.active)
  const activeSegments = new Set(step.segments)
  return (
    <group>
      <PcbBoard
        width={12}
        depth={7.4}
        thickness={0.12}
        theme={theme}
        designator="TOOLCHAIN · SOURCE → COMPILER → LINKER → LOADER → PROCESS"
      />

      {MODULES.map((m) => (
        <Module key={m.id} spec={m} hot={active.has(m.id)} theme={theme} />
      ))}

      {Object.entries(SEGMENTS).map(([id, points]) => (
        <TraceBus
          key={id}
          points={points}
          width={0.04}
          active={activeSegments.has(id)}
          packets={activeSegments.has(id) ? 2 : 0}
          color={theme.copper}
          packetColor={theme.copperBright}
          holeColor={theme.maskSunken}
          reducedMotion={reducedMotion}
          playing={playing}
        />
      ))}

      {/* Source snippet slab */}
      <group position={[-4.4, TOP, -1.25]}>
        <mesh position={[0, 0.012, 0]}>
          <boxGeometry args={[1.5, 0.02, 0.56]} />
          <meshStandardMaterial color={theme.mask} roughness={0.6} />
        </mesh>
        <SilkLabel position={[0, 0.04, -0.17]} fontSize={0.07} color={theme.silkDim}>
          int main(void)
        </SilkLabel>
        <SilkLabel position={[0, 0.04, 0.04]} fontSize={0.07} color={theme.silkDim}>
          {'{ puts("hi"); }'}
        </SilkLabel>
      </group>

      {/* Object file note */}
      <group position={[4.3, TOP, -1.25]}>
        <mesh position={[0, 0.012, 0]}>
          <boxGeometry args={[1.5, 0.02, 0.56]} />
          <meshStandardMaterial color={theme.mask} roughness={0.6} />
        </mesh>
        <SilkLabel position={[0, 0.04, -0.13]} fontSize={0.07} color={theme.silkDim}>
          .text .data .symtab
        </SilkLabel>
        <SilkLabel position={[0, 0.04, 0.1]} fontSize={0.07} color={theme.silkDim}>
          R_X86_64_PLT32
        </SilkLabel>
      </group>

      <ProcessMap active={active.has('process') || active.has('run')} theme={theme} />

      <SilkLabel position={[-4.7, TOP + 0.02, 3.28]} fontSize={0.075} color={METALS.solder}>
        SOURCE CODE IS NOT THE PROGRAM
      </SilkLabel>
    </group>
  )
}

export default function ToolchainScene({ compact, className }: SceneProps) {
  return (
    <SceneShell
      title="From source file to running process"
      ariaLabel="Hardware-style model of a compiler toolchain: source file, front end, intermediate representation, back end, object file with relocations, linker, ELF program headers, loader, process memory map and entry point"
      steps={STEPS}
      compact={compact}
      className={className}
      fov={38}
      minDistance={3.2}
      maxDistance={20}
      shadowScale={14}
      renderScene={({ stepIndex, theme, playing, reducedMotion }) => (
        <ToolchainWorld stepIndex={stepIndex} theme={theme} playing={playing} reducedMotion={reducedMotion} />
      )}
    />
  )
}
