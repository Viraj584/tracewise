import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Client resolves api.dev to 93.184.216.34 via DNS',
  'TCP 3-way handshake (SYN / SYN-ACK / ACK) opens socket',
  'Client sends HTTP GET /users/42 with Accept header',
  'Server routes request and fetches user record',
  'Server replies 200 OK with JSON payload over keep-alive',
] as const

export default function HttpLifecycle({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.hl-m1, .hl-m2, .hl-m3, .hl-srv-work, .hl-m4', { opacity: 0 })

      step(0, (t) => {
        pulseTrace(t, '.hl-p1', 0, 0.45)
        t.to('.hl-m1', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(1, (t) => {
        pulseTrace(t, '.hl-p2', 0, 0.45)
        t.to('.hl-m2', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(2, (t) => {
        pulseTrace(t, '.hl-p3', 0, 0.5)
        t.to('.hl-m3', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(3, (t) => {
        t.to('.hl-srv-work', { opacity: 1, duration: 0.35 })
      })

      step(4, (t) => {
        pulseTrace(t, '.hl-p4', 0, 0.5)
        t.to('.hl-m4', { opacity: 1, duration: 0.35 }, '<0.15')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="HTTP request lifecycle from DNS lookup and TCP handshake to GET request and 200 OK response"
      designator="U20"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Endpoints */}
      <IcBox x={32} y={32} w={106} h={42} designator="CLIENT" label="Browser" accent />
      <IcBox x={342} y={32} w={106} h={42} designator="SERVER" label="API :443" accent />

      {/* Vertical timeline rails */}
      <line x1={85} y1={74} x2={85} y2={326} stroke="var(--line-strong)" strokeWidth="2" />
      <line x1={395} y1={74} x2={395} y2={326} stroke="var(--line-strong)" strokeWidth="2" />

      {/* Sequence copper traces */}
      <Trace d="M 85 112 L 395 112" pulseClassName="hl-p1" dim />
      <Trace d="M 85 162 L 395 162" pulseClassName="hl-p2" />
      <Trace d="M 85 216 L 395 216" pulseClassName="hl-p3" width={2.4} />
      <Trace d="M 395 292 L 85 292" pulseClassName="hl-p4" width={2.4} />

      {/* Packet labels */}
      <g className="hl-m1">
        <rect x={144} y={96} width={192} height={24} rx="3" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.1" />
        <text x={240} y={112} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
          DNS api.dev -&gt; 93.184.216.34
        </text>
      </g>

      <g className="hl-m2">
        <rect x={152} y={146} width={176} height={24} rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={240} y={162} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5">
          TCP SYN / SYN-ACK / ACK
        </text>
      </g>

      <g className="hl-m3">
        <rect x={136} y={200} width={208} height={26} rx="3" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.3" />
        <text x={240} y={217} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          GET /users/42  HTTP/1.1 -&gt;
        </text>
      </g>

      <g className="hl-srv-work">
        <rect x={338} y={238} width={112} height={32} rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={394} y={258} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9">
          handler + DB
        </text>
      </g>

      <g className="hl-m4">
        <rect x={130} y={276} width={220} height={28} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={240} y={294} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          &lt;- 200 OK  {`{"id":42,"ok":true}`}
        </text>
      </g>

      {[112, 162, 216, 292].map((y) => (
        <g key={y}>
          <Via cx={85} cy={y} r={3.5} active />
          <Via cx={395} cy={y} r={3.5} active />
        </g>
      ))}
    </PcbStage>
  )
}
