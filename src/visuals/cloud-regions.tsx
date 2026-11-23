import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'GeoDNS resolves user request to nearest region us-east',
  'Primary traffic serves from isolated datacenter AZ-a',
  'Power fault takes AZ-a offline (health probe LED alert)',
  'Regional load balancer fails over traffic immediately to AZ-b',
  'Async replication trace keeps eu-west standby region warm',
] as const

export default function CloudRegions({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.cr-outage, .cr-failover, .cr-repl', { opacity: 0 })
      tl.set('.cr-aza', { opacity: 1 })

      step(0, (t) => {
        pulseTrace(t, '.cr-p-geo', 0, 0.45)
      })

      step(1, (t) => {
        pulseTrace(t, '.cr-p-aza', 0, 0.45)
      })

      step(2, (t) => {
        t.to('.cr-aza', { opacity: 0.3, duration: 0.3 })
        t.to('.cr-outage', { opacity: 1, duration: 0.3 }, '<')
      })

      step(3, (t) => {
        pulseTrace(t, '.cr-p-azb', 0, 0.5)
        t.to('.cr-failover', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(4, (t) => {
        pulseTrace(t, '.cr-p-eu', 0, 0.55)
        t.to('.cr-repl', { opacity: 1, duration: 0.35 }, '<0.2')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Multi-region cloud topology with availability zone failover and cross-region replication"
      designator="U40"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Traces */}
      <Trace d="M 118 64 L 182 64" pulseClassName="cr-p-geo" width={2.4} />
      <Trace d={trace45(232, 92, 114, 156, 'vh')} pulseClassName="cr-p-aza" />
      <Trace d={trace45(232, 92, 232, 156)} pulseClassName="cr-p-azb" width={2.4} />
      <Trace d="M 284 210 L 336 210" pulseClassName="cr-p-eu" dashed />

      {/* User & GeoDNS */}
      <IcBox x={26} y={38} w={92} h={52} designator="EDGE" label="User" sublabel="PoP" sunken />
      <IcBox x={182} y={38} w={118} h={54} designator="ROUTING" label="GeoDNS" sublabel="14 ms" accent />

      {/* Region 1: us-east */}
      <IcBox x={26} y={126} w={258} h={184} designator="REGION: us-east" />

      <g className="cr-aza">
        <IcBox x={42} y={156} w={106} h={94} designator="AZ-a" label="Primary" sublabel="datacenter 1" sunken />
      </g>
      <g className="cr-outage">
        <circle cx={136} cy={168} r="4.5" fill="var(--led)" />
        <rect x={52} y={214} width={86} height={22} rx="2" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.2" />
        <text x={95} y={229} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
          AZ-a DOWN
        </text>
      </g>

      <IcBox x={164} y={156} w={106} h={94} designator="AZ-b" label="Standby" sublabel="datacenter 2" sunken accent />
      <g className="cr-failover">
        <rect x={172} y={214} width={90} height={22} rx="2" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={217} y={229} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
          ACTIVE NOW
        </text>
      </g>

      <text x={155} y={288} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
        independent power + fiber per AZ
      </text>

      {/* Region 2: eu-west */}
      <IcBox x={336} y={126} w={118} h={184} designator="REGION: eu-west" sunken />
      <IcBox x={350} y={168} w={90} h={84} designator="AZ-a" label="Replica" sublabel="warm DR" />
      <g className="cr-repl">
        <text x={395} y={284} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
          async sync ok
        </text>
      </g>

      <Via cx={232} cy={92} r={3.5} active />
      <Via cx={232} cy={156} r={3.5} soldered />
      <Via cx={336} cy={210} r={3.5} active />
    </PcbStage>
  )
}
