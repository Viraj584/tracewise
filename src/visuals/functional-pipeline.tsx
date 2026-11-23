import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Immutable input list [1, 2, 3, 4] stays untouched at source',
  'filter(even) diverts odd elements 1 and 3 to ground',
  'Even values [2, 4] advance to the map stage',
  'map(x => x * 3) produces new values [6, 12]',
  'reduce(+) folds 6 + 12 into final scalar output 18',
] as const

export default function FunctionalPipeline({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.fp-dropped, .fp-even, .fp-mapped, .fp-acc1, .fp-acc2', { opacity: 0 })

      step(0, (t) => {
        t.to('.fp-src', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.fp-p0', '<0.05', 0.45)
      })

      step(1, (t) => {
        t.to('.fp-dropped', { opacity: 1, duration: 0.35 })
        pulseTrace(t, '.fp-p-gnd', '<0.05', 0.4)
      })

      step(2, (t) => {
        pulseTrace(t, '.fp-p1', 0, 0.45)
        t.to('.fp-even', { opacity: 1, duration: 0.35 }, '<0.18')
      })

      step(3, (t) => {
        pulseTrace(t, '.fp-p2', 0, 0.45)
        t.to('.fp-mapped', { opacity: 1, duration: 0.35 }, '<0.18')
      })

      step(4, (t) => {
        pulseTrace(t, '.fp-p3', 0, 0.45)
        t.to('.fp-acc1', { opacity: 1, duration: 0.25 }, '<0.15')
        t.to('.fp-acc2', { opacity: 1, duration: 0.35 }, '>0.1')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Functional programming pipeline with filter, map, and reduce stages"
      designator="U10"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Main copper rail */}
      <Trace d="M 102 128 L 142 128" pulseClassName="fp-p0" />
      <Trace d="M 244 128 L 284 128" pulseClassName="fp-p1" />
      <Trace d={trace45(338, 166, 338, 224)} pulseClassName="fp-p2" />
      <Trace d="M 274 264 L 222 264" pulseClassName="fp-p3" />
      {/* Ground drop trace from filter */}
      <Trace d={trace45(193, 166, 193, 212)} pulseClassName="fp-p-gnd" dim dashed />

      {/* Immutable source array */}
      <g className="fp-src">
        <IcBox x={26} y={76} w={76} h={104} designator="INPUT" sunken />
        {[1, 2, 3, 4].map((n, i) => (
          <g key={n}>
            <rect
              x={38}
              y={96 + i * 19}
              width={52}
              height={15}
              rx="2"
              fill="var(--mask-raised)"
              stroke={n % 2 === 0 ? 'var(--copper)' : 'var(--line-strong)'}
              strokeWidth="1"
            />
            <text
              x={64}
              y={107 + i * 19}
              textAnchor="middle"
              fill="var(--silk)"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
            >
              {n}
            </text>
          </g>
        ))}
        <text x={64} y={196} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          immutable
        </text>
      </g>

      {/* Stage 1: Filter */}
      <IcBox x={142} y={90} w={102} h={76} designator="FILTER" label="x % 2 == 0" sublabel="predicate" accent />
      {/* Ground symbol for dropped odds */}
      <g className="fp-dropped">
        <line x1={181} y1={212} x2={205} y2={212} stroke="var(--silk-dim)" strokeWidth="1.5" />
        <line x1={185} y1={217} x2={201} y2={217} stroke="var(--silk-dim)" strokeWidth="1.3" />
        <line x1={189} y1={222} x2={197} y2={222} stroke="var(--silk-dim)" strokeWidth="1.1" />
        <text x={193} y={236} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
          dropped: 1, 3
        </text>
      </g>

      {/* Intermediate [2, 4] */}
      <g className="fp-even">
        <rect x={247} y={102} width={34} height={18} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1" />
        <text x={264} y={114} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9">
          2, 4
        </text>
      </g>

      {/* Stage 2: Map */}
      <IcBox x={284} y={90} w={110} h={76} designator="MAP" label="x * 3" sublabel="pure transform" accent />

      {/* Intermediate [6, 12] */}
      <g className="fp-mapped">
        <rect x={350} y={184} width={54} height={22} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.1" />
        <text x={377} y={199} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          [6, 12]
        </text>
      </g>

      {/* Stage 3: Reduce */}
      <IcBox x={274} y={224} w={132} h={80} designator="REDUCE" label="(acc, x) => +" sublabel="init = 0" accent />
      <text className="fp-acc1" x={340} y={295} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5">
        0 + 6 + 12
      </text>

      {/* Final scalar output */}
      <IcBox x={84} y={230} w={138} h={68} designator="OUTPUT" sunken />
      <text className="fp-acc2" x={153} y={276} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="22" fontWeight="700">
        18
      </text>

      <Via cx={102} cy={128} r={3.5} active />
      <Via cx={244} cy={128} r={3.5} active />
      <Via cx={338} cy={166} r={3.5} active />
      <Via cx={222} cy={264} r={3.5} soldered />
    </PcbStage>
  )
}
