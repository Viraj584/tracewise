import { useRef } from 'react'
import { PcbStage, Trace, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Initial commits C0 and C1 form the linear main history',
  'Feature branch feat forks at 45 degrees from C1 (F1 -> F2)',
  'Meanwhile main advances independently to commit C2',
  'Merge commit M joins both parent histories (C2 + F2)',
  'Rebase alternative replays F1\' and F2\' linearly atop C2',
  'Linear history advances HEAD without a merge diamond',
] as const

export default function GitGraph({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.gg-c0, .gg-c1, .gg-c2, .gg-f1, .gg-f2, .gg-merge, .gg-rebase, .gg-head-m, .gg-head-r', {
        opacity: 0,
      })

      step(0, (t) => {
        t.to('.gg-c0', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.gg-p-01', '<0.05', 0.4)
        t.to('.gg-c1', { opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(1, (t) => {
        pulseTrace(t, '.gg-p-fork', 0, 0.45)
        t.to('.gg-f1', { opacity: 1, duration: 0.3 }, '<0.2')
        pulseTrace(t, '.gg-p-f12', '>-0.05', 0.35)
        t.to('.gg-f2', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(2, (t) => {
        pulseTrace(t, '.gg-p-12', 0, 0.4)
        t.to('.gg-c2', { opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(3, (t) => {
        pulseTrace(t, '.gg-p-m1', 0, 0.4)
        pulseTrace(t, '.gg-p-m2', 0.08, 0.4)
        t.to('.gg-merge, .gg-head-m', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.gg-merge, .gg-head-m', { opacity: 0.2, duration: 0.3 })
        t.to('.gg-f1, .gg-f2', { opacity: 0.32, duration: 0.3 }, '<')
        pulseTrace(t, '.gg-p-reb', '<0.1', 0.5)
        t.to('.gg-rebase', { opacity: 1, stagger: 0.14, duration: 0.3 }, '<0.2')
      })

      step(5, (t) => {
        t.to('.gg-head-r', { opacity: 1, duration: 0.35 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Git commit graph showing branching, merge commit, and linear rebase replay"
      designator="U16"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Lane silkscreen labels */}
      <text x={32} y={120} fill="var(--copper)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
        main
      </text>
      <text x={32} y={222} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
        feat
      </text>
      <text x={32} y={294} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
        rebased
      </text>

      {/* Main copper rail */}
      <Trace d="M 88 116 L 160 116" pulseClassName="gg-p-01" width={2.4} />
      <Trace d="M 160 116 L 260 116" pulseClassName="gg-p-12" width={2.4} />
      <Trace d="M 260 116 L 352 116" pulseClassName="gg-p-m1" width={2.4} />

      {/* Feature branch 45-degree fork */}
      <Trace d={trace45(160, 116, 212, 216, 'vh', 18)} pulseClassName="gg-p-fork" width={2.2} />
      <Trace d="M 212 216 L 292 216" pulseClassName="gg-p-f12" width={2.2} />
      <Trace d={trace45(292, 216, 352, 116, 'hv', 18)} pulseClassName="gg-p-m2" width={2.2} />

      {/* Rebase replay lane */}
      <Trace d={trace45(260, 116, 336, 290, 'vh', 16)} pulseClassName="gg-p-reb" dashed width={2} />
      <Trace d="M 336 290 L 416 290" width={2.4} />

      {/* Commits */}
      <CommitNode cx={88} cy={116} label="C0" cls="gg-c0" />
      <CommitNode cx={160} cy={116} label="C1" cls="gg-c1" />
      <CommitNode cx={260} cy={116} label="C2" cls="gg-c2" />

      <CommitNode cx={212} cy={216} label="F1" cls="gg-f1" />
      <CommitNode cx={292} cy={216} label="F2" cls="gg-f2" />

      <CommitNode cx={352} cy={116} label="M" cls="gg-merge" soldered />

      <CommitNode cx={336} cy={290} label="F1'" cls="gg-rebase" soldered />
      <CommitNode cx={416} cy={290} label="F2'" cls="gg-rebase" soldered />

      {/* Ref pointer badges */}
      <g className="gg-head-m">
        <rect x={318} y={62} width={68} height={24} rx="3" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.3" />
        <text x={352} y={78} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          HEAD -&gt; M
        </text>
      </g>
      <g className="gg-head-r">
        <rect x={368} y={236} width={86} height={24} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={411} y={252} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          feat (linear)
        </text>
      </g>
    </PcbStage>
  )
}

function CommitNode({
  cx,
  cy,
  label,
  cls,
  soldered = false,
}: {
  cx: number
  cy: number
  label: string
  cls: string
  soldered?: boolean
}) {
  return (
    <g className={cls}>
      <circle
        cx={cx}
        cy={cy}
        r={15}
        fill="var(--mask-raised)"
        stroke={soldered ? 'var(--tin)' : 'var(--copper-bright)'}
        strokeWidth="2"
      />
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fill="var(--silk)"
        fontFamily="var(--font-mono)"
        fontSize="10"
        fontWeight="700"
      >
        {label}
      </text>
    </g>
  )
}
