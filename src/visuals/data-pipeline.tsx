import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Extract reads raw records from CSV, REST API, and OLTP DB',
  'Validation catches malformed null rows and routes to Dead-Letter',
  'Transform normalizes timestamps, types, and deduplicates keys',
  'Aggregate rolls events into daily metric partitions',
  'Load commits clean Parquet tables into the analytics warehouse',
] as const

export default function DataPipeline({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.dp-dlq, .dp-clean, .dp-agg, .dp-wh-ok', { opacity: 0 })

      step(0, (t) => {
        pulseTrace(t, '.dp-p-s1', 0, 0.4)
        pulseTrace(t, '.dp-p-s2', 0.08, 0.4)
        pulseTrace(t, '.dp-p-s3', 0.16, 0.4)
      })

      step(1, (t) => {
        pulseTrace(t, '.dp-p-dlq', 0, 0.45)
        t.to('.dp-dlq', { opacity: 1, duration: 0.3 }, '<0.18')
      })

      step(2, (t) => {
        pulseTrace(t, '.dp-p-tr', 0, 0.45)
        t.to('.dp-clean', { opacity: 1, duration: 0.3 }, '<0.18')
      })

      step(3, (t) => {
        pulseTrace(t, '.dp-p-ag', 0, 0.45)
        t.to('.dp-agg', { opacity: 1, duration: 0.3 }, '<0.18')
      })

      step(4, (t) => {
        pulseTrace(t, '.dp-p-ld', 0, 0.45)
        t.to('.dp-wh-ok', { opacity: 1, duration: 0.35 }, '<0.18')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="ETL data engineering pipeline from raw sources through validation and transformation to warehouse"
      designator="U29"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Traces */}
      <Trace d={trace45(104, 72, 146, 142, 'hv')} pulseClassName="dp-p-s1" />
      <Trace d="M 104 152 L 146 152" pulseClassName="dp-p-s2" />
      <Trace d={trace45(104, 232, 146, 162, 'hv')} pulseClassName="dp-p-s3" />
      <Trace d="M 196 196 L 196 254" pulseClassName="dp-p-dlq" dashed dim />
      <Trace d="M 246 152 L 278 152" pulseClassName="dp-p-tr" />
      <Trace d="M 332 196 L 332 232" pulseClassName="dp-p-ag" />
      <Trace d="M 386 272 L 414 272" pulseClassName="dp-p-ld" />

      {/* Sources */}
      <IcBox x={26} y={46} w={78} h={52} label="CSV" sublabel="logs" sunken />
      <IcBox x={26} y={126} w={78} h={52} label="API" sublabel="JSON" sunken />
      <IcBox x={26} y={206} w={78} h={52} label="OLTP" sublabel="rows" sunken />

      {/* Ingest + Validate */}
      <IcBox x={146} y={108} w={100} h={88} designator="CLEAN" label="Validate" sublabel="schema check" accent />
      <g className="dp-dlq">
        <IcBox x={136} y={254} w={120} h={56} designator="DLQ" sunken />
        <circle cx={150} cy={292} r="3.5" fill="var(--led)" />
        <text x={160} y={295} fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600">
          bad rows (3)
        </text>
      </g>

      {/* Transform */}
      <IcBox x={278} y={108} w={110} h={88} designator="TRANSFORM" label="Normalize" sublabel="dedupe + UTC" accent />
      <g className="dp-clean">
        <rect x={286} y={64} width={96} height={24} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1" />
        <text x={334} y={80} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5">
          types verified
        </text>
      </g>

      {/* Aggregate */}
      <g className="dp-agg">
        <IcBox x={278} y={232} w={108} h={78} designator="AGG" label="Rollup" sublabel="GROUP BY day" />
      </g>

      {/* Warehouse */}
      <IcBox x={400} y={108} w={54} h={202} designator="WH" sunken accent />
      <text x={427} y={176} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5" transform="rotate(-90 427 176)">
        WAREHOUSE
      </text>
      <g className="dp-wh-ok">
        <Via cx={427} cy={272} r={6} soldered />
        <text x={427} y={298} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8" fontWeight="700">
          READY
        </text>
      </g>

      <Via cx={146} cy={152} r={3.5} active />
      <Via cx={246} cy={152} r={3.5} active />
      <Via cx={278} cy={152} r={3.5} active />
    </PcbStage>
  )
}
