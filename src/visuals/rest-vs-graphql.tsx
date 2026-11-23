import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Goal: display user name and post titles on one screen',
  'REST round-trip 1 fetches /users/1 (plus unused fields)',
  'REST round-trip 2 fetches /users/1/posts separately',
  'GraphQL sends one typed query requesting exact fields',
  'GraphQL returns a single compact payload with zero over-fetch',
] as const

export default function RestVsGraphql({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.rg-r1, .rg-r2, .rg-over, .rg-gql-q, .rg-gql-res', { opacity: 0 })

      step(0, (t) => {
        t.to('.rg-head', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.rg-p-r1', 0, 0.45)
        t.to('.rg-r1', { opacity: 1, duration: 0.3 }, '<0.18')
      })

      step(2, (t) => {
        pulseTrace(t, '.rg-p-r2', 0, 0.45)
        t.to('.rg-r2, .rg-over', { opacity: 1, duration: 0.3 }, '<0.18')
      })

      step(3, (t) => {
        pulseTrace(t, '.rg-p-g1', 0, 0.45)
        t.to('.rg-gql-q', { opacity: 1, duration: 0.3 }, '<0.18')
      })

      step(4, (t) => {
        pulseTrace(t, '.rg-p-g2', 0, 0.45)
        t.to('.rg-gql-res', { opacity: 1, duration: 0.35 }, '<0.18')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Comparison of multi-endpoint REST requests versus a single exact GraphQL query"
      designator="U21"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Center divider */}
      <line x1={240} y1={32} x2={240} y2={332} stroke="var(--line-strong)" strokeWidth="1.2" strokeDasharray="4 4" />

      {/* Left: REST */}
      <g className="rg-head">
        <IcBox x={28} y={34} w={194} h={38} designator="REST" label="Multiple endpoints" />
      </g>
      <Trace d="M 52 72 L 52 146" pulseClassName="rg-p-r1" />
      <Trace d="M 52 146 L 52 224" pulseClassName="rg-p-r2" />

      <g className="rg-r1">
        <IcBox x={64} y={90} w={158} h={58} sunken />
        <text x={74} y={108} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5">
          1. GET /users/1
        </text>
        <text x={74} y={124} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">
          name: &quot;Ada&quot;
        </text>
        <text x={74} y={138} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          + bio, addr, role (unused)
        </text>
      </g>

      <g className="rg-r2">
        <IcBox x={64} y={166} w={158} h={58} sunken />
        <text x={74} y={184} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5">
          2. GET /users/1/posts
        </text>
        <text x={74} y={200} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">
          title: &quot;PCB Guide&quot;
        </text>
        <text x={74} y={214} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          + body, tags, likes (unused)
        </text>
      </g>

      <g className="rg-over">
        <rect x={36} y={248} width={186} height={58} rx="3" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.2" />
        <text x={129} y={271} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          2 round-trips
        </text>
        <text x={129} y={291} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          over-fetched fields
        </text>
      </g>

      {/* Right: GraphQL */}
      <g className="rg-head">
        <IcBox x={258} y={34} w={194} h={38} designator="GRAPHQL" label="Single /graphql" accent />
      </g>
      <Trace d="M 282 72 L 282 150" pulseClassName="rg-p-g1" />
      <Trace d="M 282 150 L 282 248" pulseClassName="rg-p-g2" />

      <g className="rg-gql-q">
        <IcBox x={294} y={90} w={158} h={82} sunken accent />
        <text x={304} y={108} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9">
          POST /graphql
        </text>
        <text x={304} y={124} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">
          {`user(id:1) {`}
        </text>
        <text x={312} y={138} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">
          {`name`}
        </text>
        <text x={312} y={152} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">
          {`posts { title }`}
        </text>
        <text x={304} y={165} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">
          {`}`}
        </text>
      </g>

      <g className="rg-gql-res">
        <IcBox x={264} y={200} w={188} h={106} accent />
        <text x={358} y={224} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          1 round-trip — exact fit
        </text>
        <text x={278} y={248} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9">
          {`{ "name": "Ada",`}
        </text>
        <text x={278} y={266} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9">
          {`  "posts": ["PCB Guide"] }`}
        </text>
        <text x={358} y={292} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          zero extra payload
        </text>
      </g>

      <Via cx={52} cy={146} r={3.5} active />
      <Via cx={282} cy={150} r={3.5} active />
      <Via cx={282} cy={248} r={3.5} soldered />
    </PcbStage>
  )
}
