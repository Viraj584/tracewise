import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Client traffic enters the L7 load balancer on a single virtual IP',
  'Round-robin routes Req 1 -> S1 and Req 2 -> S2 evenly',
  'Health probe detects backend S2 stopped answering /healthz',
  'Load balancer opens S2 switch and marks it UNHEALTHY',
  'Subsequent requests reroute seamlessly to healthy S1 and S3',
] as const

export default function LoadBalancer({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.lb-fail, .lb-reroute', { opacity: 0 })
      tl.set('.lb-s2-box', { opacity: 1 })
      tl.set('.lb-s1-ok, .lb-s3-ok', { opacity: 1 })

      step(0, (t) => {
        pulseTrace(t, '.lb-p-in', 0, 0.45)
      })

      step(1, (t) => {
        pulseTrace(t, '.lb-p-s1', 0, 0.45)
        pulseTrace(t, '.lb-p-s2', 0.14, 0.45)
        pulseTrace(t, '.lb-p-s3', 0.28, 0.45)
      })

      step(2, (t) => {
        t.to('.lb-fail', { opacity: 1, duration: 0.3 })
      })

      step(3, (t) => {
        t.to('.lb-s2-box', { opacity: 0.32, duration: 0.35 })
      })

      step(4, (t) => {
        pulseTrace(t, '.lb-p-in', 0, 0.35)
        pulseTrace(t, '.lb-p-s1', '>-0.05', 0.45)
        pulseTrace(t, '.lb-p-s3', '<0.12', 0.45)
        t.to('.lb-reroute', { opacity: 1, duration: 0.35 }, '<0.15')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Layer 7 load balancer distributing traffic and failing over around an unhealthy backend"
      designator="U25"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Traces */}
      <Trace d="M 114 180 L 164 180" pulseClassName="lb-p-in" width={2.6} />
      <Trace d={trace45(282, 162, 342, 74, 'hvh')} pulseClassName="lb-p-s1" width={2.2} />
      <Trace d="M 282 180 L 342 180" pulseClassName="lb-p-s2" width={2.2} />
      <Trace d={trace45(282, 198, 342, 286, 'hvh')} pulseClassName="lb-p-s3" width={2.2} />

      {/* Incoming Clients */}
      <IcBox x={26} y={136} w={88} h={88} designator="IN" label="Clients" sublabel="HTTPS" sunken />

      {/* Load Balancer IC */}
      <IcBox x={164} y={118} w={118} h={124} designator="L7 LB" label="Proxy" sublabel="round-robin" accent notch />

      {/* Backend S1 */}
      <g className="lb-s1-ok">
        <IcBox x={342} y={42} w={110} h={64} designator="NODE 1" label="Server S1" sublabel="200 OK" />
        <Via cx={438} cy={54} r={4} soldered />
      </g>

      {/* Backend S2 (fails) */}
      <g className="lb-s2-box">
        <IcBox x={342} y={148} w={110} h={64} designator="NODE 2" label="Server S2" sublabel="/healthz" />
      </g>
      <g className="lb-fail">
        <circle cx={438} cy={160} r={5} fill="var(--led)" />
        <rect x={352} y={182} width={90} height={20} rx="2" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.2" />
        <text x={397} y={196} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
          503 DOWN
        </text>
      </g>

      {/* Backend S3 */}
      <g className="lb-s3-ok">
        <IcBox x={342} y={254} w={110} h={64} designator="NODE 3" label="Server S3" sublabel="200 OK" />
        <Via cx={438} cy={266} r={4} soldered />
      </g>

      {/* Failover status banner */}
      <g className="lb-reroute">
        <rect x={122} y={278} width={196} height={36} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={220} y={295} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          S2 drained -&gt; S1 &amp; S3
        </text>
        <text x={220} y={308} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          zero dropped client requests
        </text>
      </g>

      <Via cx={164} cy={180} r={3.5} active />
      <Via cx={282} cy={162} r={3.5} active />
      <Via cx={282} cy={180} r={3.5} />
      <Via cx={282} cy={198} r={3.5} active />
    </PcbStage>
  )
}
