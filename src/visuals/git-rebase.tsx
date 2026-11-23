import { useRef } from 'react'
import { IcBox, PcbStage, Trace, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'feat branched off B while main advanced through C to D',
  'git rebase main extracts diffs for E and F into a patch buffer',
  'Patch E replays cleanly onto D, producing new hash E\'',
  'Patch F replays onto E\', producing new hash F\'',
  'Branch pointer feat moves to F\'; old E and F become orphaned',
] as const

export default function GitRebase({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.gr-patch, .gr-ep, .gr-fp, .gr-feat-new', { opacity: 0 })
      tl.set('.gr-old-branch', { opacity: 1 })
      tl.set('.gr-feat-old', { opacity: 1 })

      step(0, (t) => {
        t.to('.gr-main', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.gr-p-ext', 0, 0.45)
        t.to('.gr-patch', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(2, (t) => {
        pulseTrace(t, '.gr-p-ap1', 0, 0.45)
        t.to('.gr-ep', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(3, (t) => {
        pulseTrace(t, '.gr-p-ap2', 0, 0.45)
        t.to('.gr-fp', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.gr-old-branch, .gr-feat-old', { opacity: 0.24, duration: 0.35 })
        t.to('.gr-feat-new', { opacity: 1, duration: 0.35 }, '<0.1')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Git rebase extracting branch commits as patches and replaying them atop main"
      designator="U18"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Main commit line */}
      <g className="gr-main">
        <Trace d="M 58 124 L 266 124" width={2.4} />
        {[
          { x: 58, l: 'A' },
          { x: 128, l: 'B' },
          { x: 196, l: 'C' },
          { x: 266, l: 'D' },
        ].map((n) => (
          <g key={n.l}>
            <circle cx={n.x} cy={124} r={14} fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.8" />
            <text x={n.x} y={128} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">
              {n.l}
            </text>
          </g>
        ))}
        <rect x={238} y={76} width={56} height={20} rx="2" fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1" />
        <text x={266} y={90} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9">
          main
        </text>
      </g>

      {/* Old feat branch */}
      <g className="gr-old-branch">
        <Trace d={trace45(128, 138, 174, 212, 'vh', 14)} width={2} dim />
        <Trace d="M 174 212 L 246 212" width={2} dim />
        <circle cx={174} cy={212} r={14} fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.6" />
        <text x={174} y={216} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="10.5">E</text>
        <circle cx={246} cy={212} r={14} fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.6" />
        <text x={246} y={216} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="10.5">F</text>
      </g>
      <g className="gr-feat-old">
        <rect x={218} y={238} width={56} height={20} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
        <text x={246} y={252} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">feat</text>
      </g>

      {/* Patch extraction buffer */}
      <Trace d={trace45(210, 226, 210, 276)} pulseClassName="gr-p-ext" dashed />
      <g className="gr-patch">
        <IcBox x={112} y={276} w={196} h={46} designator="PATCHES" sunken accent />
        <text x={210} y={307} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10">
          diff(E)  +  diff(F)
        </text>
      </g>

      {/* Replayed commits atop D */}
      <Trace d="M 280 124 L 342 124" pulseClassName="gr-p-ap1" width={2.4} />
      <Trace d="M 356 124 L 414 124" pulseClassName="gr-p-ap2" width={2.4} />

      <g className="gr-ep">
        <circle cx={342} cy={124} r={15} fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="2" />
        <text x={342} y={128} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          E&apos;
        </text>
      </g>
      <g className="gr-fp">
        <circle cx={414} cy={124} r={15} fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="2" />
        <text x={414} y={128} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          F&apos;
        </text>
      </g>

      <g className="gr-feat-new">
        <rect x={374} y={76} width={78} height={22} rx="2" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.3" />
        <text x={413} y={91} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          HEAD -&gt; feat
        </text>
      </g>
    </PcbStage>
  )
}
