import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Application data wraps sequentially in TCP, IP, and Ethernet headers',
  'Ethernet frame transmits from Host NIC to Router 1',
  'Router 1 strips L2 MAC, decrements IP TTL, and rewrites next-hop MAC',
  'Frame crosses WAN link to destination Server NIC',
  'Server decapsulates ETH -> IP -> TCP and delivers HTTP payload',
] as const

export default function PacketJourney({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.pj-h-tcp, .pj-h-ip, .pj-h-eth, .pj-r1-op, .pj-decap', { opacity: 0 })

      step(0, (t) => {
        t.to('.pj-h-tcp, .pj-h-ip, .pj-h-eth', { opacity: 1, stagger: 0.14, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.pj-p1', 0, 0.5)
      })

      step(2, (t) => {
        t.to('.pj-r1-op', { opacity: 1, duration: 0.35 })
      })

      step(3, (t) => {
        pulseTrace(t, '.pj-p2', 0, 0.5)
      })

      step(4, (t) => {
        t.to('.pj-decap', { opacity: 1, duration: 0.35 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Network packet encapsulation across TCP/IP layers, router hop, and decapsulation"
      designator="U33"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Top: Nested Encapsulation Frame */}
      <IcBox x={30} y={32} w={420} h={84} designator="FRAME ENCAPSULATION" sunken />
      <g className="pj-h-eth">
        <rect x={44} y={56} width={392} height={46} rx="3" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.2" />
        <text x={54} y={83} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">ETH</text>
      </g>
      <g className="pj-h-ip">
        <rect x={100} y={62} width={324} height={34} rx="2" fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={110} y={83} fill="var(--copper)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">IP (TTL)</text>
      </g>
      <g className="pj-h-tcp">
        <rect x={182} y={67} width={232} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={192} y={83} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">TCP :443</text>
      </g>
      <rect x={264} y={70} width={142} height={18} rx="2" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
      <text x={335} y={83} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
        HTTP Payload
      </text>

      {/* Network Hop Traces */}
      <Trace d="M 122 198 L 190 198" pulseClassName="pj-p1" width={2.6} />
      <Trace d="M 290 198 L 358 198" pulseClassName="pj-p2" width={2.6} />

      {/* Host -> Router -> Server */}
      <IcBox x={30} y={160} w={92} h={76} designator="SRC" label="Host" sublabel="10.0.0.5" />
      <IcBox x={190} y={160} w={100} h={76} designator="L3 HOP" label="Router" sublabel="lookup route" accent />
      <IcBox x={358} y={160} w={92} h={76} designator="DST" label="Server" sublabel="93.184.x.x" />

      {/* Router L2/TTL transform callout */}
      <g className="pj-r1-op">
        <rect x={156} y={256} width={168} height={46} rx="3" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={240} y={276} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          TTL: 64 -&gt; 63
        </text>
        <text x={240} y={293} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          rewrite L2 MAC header
        </text>
      </g>

      {/* Server Decapsulation */}
      <g className="pj-decap">
        <rect x={342} y={256} width={116} height={46} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={400} y={276} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          HTTP Delivered
        </text>
        <text x={400} y={293} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          headers stripped
        </text>
      </g>

      <Via cx={122} cy={198} r={3.5} active />
      <Via cx={190} cy={198} r={3.5} active />
      <Via cx={290} cy={198} r={3.5} active />
      <Via cx={358} cy={198} r={3.5} soldered />
    </PcbStage>
  )
}
