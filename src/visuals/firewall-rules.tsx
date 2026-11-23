import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Firewall evaluates ordered rules top-to-bottom on first match',
  'Packet 1 (TCP :443 HTTPS) matches Rule 1 -> ALLOW to LAN',
  'Packet 2 (TCP :23 Telnet) hits Rule 3 -> explicit DENY',
  'Packet 3 (WAN -> :22 SSH) misses Rule 2 and falls to Rule 4',
  'Rule 4 (DEFAULT DENY) drops unmatched traffic safely',
] as const

export default function FirewallRules({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.fw-r1, .fw-r3, .fw-r4, .fw-allow, .fw-drop1, .fw-drop2', { opacity: 0 })

      step(0, (t) => {
        t.to('.fw-table', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.fw-p-in1', 0, 0.4)
        t.to('.fw-r1', { opacity: 1, duration: 0.25 }, '<0.15')
        pulseTrace(t, '.fw-p-allow', '>-0.05', 0.4)
        t.to('.fw-allow', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(2, (t) => {
        t.to('.fw-r1', { opacity: 0.25, duration: 0.2 })
        pulseTrace(t, '.fw-p-in2', '<', 0.4)
        t.to('.fw-r3', { opacity: 1, duration: 0.25 }, '<0.15')
        t.to('.fw-drop1', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(3, (t) => {
        t.to('.fw-r3', { opacity: 0.25, duration: 0.2 })
        pulseTrace(t, '.fw-p-in3', '<', 0.45)
        t.to('.fw-r4', { opacity: 1, duration: 0.25 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.fw-drop2', { opacity: 1, duration: 0.35 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Ordered firewall rule table permitting HTTPS and dropping Telnet and WAN SSH packets"
      designator="U36"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Traces */}
      <Trace d="M 116 96 L 154 96" pulseClassName="fw-p-in1" />
      <Trace d="M 116 176 L 154 176" pulseClassName="fw-p-in2" />
      <Trace d="M 116 256 L 154 256" pulseClassName="fw-p-in3" />
      <Trace d={trace45(352, 96, 386, 134, 'hv')} pulseClassName="fw-p-allow" width={2.4} />

      {/* Incoming packets */}
      <IcBox x={26} y={74} w={90} h={44} label="HTTPS :443" sublabel="from WAN" sunken />
      <IcBox x={26} y={154} w={90} h={44} label="Telnet :23" sublabel="from WAN" sunken />
      <IcBox x={26} y={234} w={90} h={44} label="SSH :22" sublabel="from WAN" sunken />

      {/* Rule Table */}
      <g className="fw-table">
        <IcBox x={154} y={42} w={198} h={272} designator="RULE CHAIN" accent />

        {/* Rule 1 */}
        <rect x={164} y={72} width={178} height={46} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
        <rect className="fw-r1" x={164} y={72} width={178} height={46} rx="2" fill="none" stroke="var(--tin)" strokeWidth="2" />
        <text x={174} y={91} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">1. ALLOW</text>
        <text x={174} y={107} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">tcp dport 443 any</text>

        {/* Rule 2 */}
        <rect x={164} y={128} width={178} height={46} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
        <text x={174} y={147} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">2. ALLOW</text>
        <text x={174} y={163} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">tcp dport 22 src LAN</text>

        {/* Rule 3 */}
        <rect x={164} y={184} width={178} height={46} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
        <rect className="fw-r3" x={164} y={184} width={178} height={46} rx="2" fill="none" stroke="var(--led)" strokeWidth="2" />
        <text x={174} y={203} fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">3. DENY</text>
        <text x={174} y={219} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5">tcp dport 23 (telnet)</text>

        {/* Rule 4 */}
        <rect x={164} y={240} width={178} height={52} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
        <rect className="fw-r4" x={164} y={240} width={178} height={52} rx="2" fill="none" stroke="var(--led)" strokeWidth="2" />
        <text x={174} y={261} fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">4. DEFAULT DENY</text>
        <text x={174} y={278} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">drop unmatched traffic</text>
      </g>

      {/* Internal LAN destination */}
      <IcBox x={386} y={92} w={70} h={84} designator="LAN" label="App" sublabel="safe" sunken />
      <g className="fw-allow">
        <Via cx={421} cy={160} r={4.5} soldered />
        <text x={421} y={190} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
          PASS :443
        </text>
      </g>

      {/* Drop indicators */}
      <g className="fw-drop1">
        <rect x={368} y={204} width={88} height={24} rx="2" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.2" />
        <text x={412} y={220} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
          DROP :23
        </text>
      </g>
      <g className="fw-drop2">
        <rect x={368} y={258} width={88} height={24} rx="2" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.2" />
        <text x={412} y={274} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
          DROP :22
        </text>
      </g>

      <Via cx={154} cy={96} r={3.5} active />
      <Via cx={154} cy={176} r={3.5} />
      <Via cx={154} cy={256} r={3.5} />
    </PcbStage>
  )
}
