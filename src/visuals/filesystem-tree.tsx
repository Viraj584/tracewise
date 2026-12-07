import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Step 1: Every Linux file path starts at one top root folder (/) — there are no C: or D: drives.',
  'Step 2: Opening /home/dev/app walks folder by folder down the tree: / → /home → dev/ → app.',
  'Step 3: The folder does not hold the file bytes — it maps the name "app" to ID card Inode #4821.',
  'Step 4: Inode #4821 stores permissions, owner, size, and pointers to raw 4 KiB disk blocks (b12, b13).',
  'Step 5: A symlink (sh @) is a shortcut: opening /bin/sh automatically redirects to /bin/dash.',
] as const

export default function FilesystemTree({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.fs-hi-home, .fs-hi-dev, .fs-hi-app, .fs-inode, .fs-blocks, .fs-sym-badge', {
        opacity: 0.25,
      })

      step(0, (t) => {
        t.to('.fs-root', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.fs-p-rh', 0, 0.4)
        t.to('.fs-hi-home', { opacity: 1, duration: 0.25 }, '<0.15')
        pulseTrace(t, '.fs-p-hd', '>-0.05', 0.4)
        t.to('.fs-hi-dev', { opacity: 1, duration: 0.25 }, '<0.15')
        pulseTrace(t, '.fs-p-da', '>-0.05', 0.4)
        t.to('.fs-hi-app', { opacity: 1, duration: 0.25 }, '<0.15')
      })

      step(2, (t) => {
        pulseTrace(t, '.fs-p-ino', 0, 0.45)
        t.to('.fs-inode', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(3, (t) => {
        pulseTrace(t, '.fs-p-blk', 0, 0.45)
        t.to('.fs-blocks', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(4, (t) => {
        pulseTrace(t, '.fs-p-sym', 0, 0.5)
        t.to('.fs-sym-badge', { opacity: 1, duration: 0.35 }, '<0.2')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Unix filesystem directory tree resolving a path to an inode and disk blocks"
      designator="U12"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Tree traces */}
      <Trace d={trace45(152, 66, 74, 114, 'vh')} dim />
      <Trace d={trace45(152, 66, 152, 114)} dim />
      <Trace d={trace45(152, 66, 232, 114, 'vh')} pulseClassName="fs-p-rh" />
      <Trace d="M 232 146 L 232 186" pulseClassName="fs-p-hd" />
      <Trace d="M 232 218 L 232 258" pulseClassName="fs-p-da" />
      {/* Symlink trace */}
      <Trace d={trace45(74, 146, 74, 186)} dim />
      <Trace d={trace45(108, 202, 148, 258, 'hv')} pulseClassName="fs-p-sym" dashed />
      {/* Inode & block traces */}
      <Trace d={trace45(268, 274, 314, 128, 'hvh')} pulseClassName="fs-p-ino" />
      <Trace d="M 382 184 L 382 232" pulseClassName="fs-p-blk" />

      {/* Root / */}
      <g className="fs-root">
        <IcBox x={118} y={32} w={68} h={34} label="/" accent />
      </g>

      {/* Level 1 dirs */}
      <IcBox x={40} y={114} w={68} h={32} label="/bin" />
      <IcBox x={118} y={114} w={68} h={32} label="/etc" />
      <g className="fs-hi-home">
        <IcBox x={198} y={114} w={68} h={32} label="/home" accent />
      </g>

      {/* Level 2 */}
      <IcBox x={36} y={186} w={76} h={32} label="sh @" sublabel="symlink" />
      <g className="fs-hi-dev">
        <IcBox x={198} y={186} w={68} h={32} label="dev/" accent />
      </g>

      {/* Level 3 */}
      <g className="fs-sym-badge">
        <IcBox x={106} y={258} w={74} h={32} label="dash" sublabel="target" sunken accent />
      </g>
      <g className="fs-hi-app">
        <IcBox x={194} y={258} w={76} h={32} label="app" sublabel="#4821" accent />
      </g>

      {/* Right side: Inode table */}
      <g className="fs-inode">
        <IcBox x={314} y={76} w={138} h={108} designator="INODE #4821" sunken accent />
        <text x={324} y={108} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
          mode: -rwxr-xr-x
        </text>
        <text x={324} y={126} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
          uid: 1000 (dev)
        </text>
        <text x={324} y={144} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
          size: 16,384 B
        </text>
        <text x={324} y={166} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5">
          ptrs: [b12, b13]
        </text>
      </g>

      {/* Disk data blocks */}
      <g className="fs-blocks">
        <IcBox x={314} y={232} w={138} h={84} designator="DISK BLOCKS" />
        <rect x={326} y={258} width={52} height={44} rx="2" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={352} y={278} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          b12
        </text>
        <text x={352} y={293} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          4 KiB
        </text>
        <rect x={388} y={258} width={52} height={44} rx="2" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={414} y={278} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          b13
        </text>
        <text x={414} y={293} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          4 KiB
        </text>
      </g>

      <Via cx={232} cy={146} r={3.5} active />
      <Via cx={232} cy={218} r={3.5} active />
      <Via cx={382} cy={184} r={3.5} active />
      <Via cx={382} cy={232} r={3.5} soldered />
    </PcbStage>
  )
}
