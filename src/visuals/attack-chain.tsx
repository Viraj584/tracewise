import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Reconnaissance probe scans exposed ports on the perimeter',
  'Phishing payload bypasses perimeter and lands on a workstation',
  'Attacker attempts lateral movement toward the internal database',
  'EDR and SIEM telemetry correlate anomalous token activity',
  'Automated isolation switch severs the trace before exfiltration',
] as const

export default function AttackChain({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.ac-alert, .ac-cut, .ac-safe', { opacity: 0 })
      tl.set('.ac-s1, .ac-s2, .ac-s3', { opacity: 0.35 })

      step(0, (t) => {
        t.to('.ac-s1', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.ac-p1', '<0.05', 0.45)
      })

      step(1, (t) => {
        t.to('.ac-s2', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.ac-p2', '<0.05', 0.45)
      })

      step(2, (t) => {
        t.to('.ac-s3', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.ac-p3', '<0.05', 0.45)
      })

      step(3, (t) => {
        pulseTrace(t, '.ac-p-siem', 0, 0.45)
        t.to('.ac-alert', { opacity: 1, duration: 0.35 }, '<0.15')
      })

      step(4, (t) => {
        t.to('.ac-cut, .ac-safe', { opacity: 1, duration: 0.35 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Cyber attack kill chain intercepted by SIEM telemetry and host isolation before exfiltration"
      designator="U35"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Attack chain copper path */}
      <Trace d="M 116 112 L 154 112" pulseClassName="ac-p1" />
      <Trace d="M 250 112 L 288 112" pulseClassName="ac-p2" />
      <Trace d="M 384 112 L 420 112" pulseClassName="ac-p3" dashed dim />
      {/* Telemetry trace down to SIEM */}
      <Trace d={trace45(202, 148, 202, 232)} pulseClassName="ac-p-siem" />
      <Trace d={trace45(336, 148, 286, 232, 'vh')} pulseClassName="ac-p-siem" />

      {/* Stages */}
      <g className="ac-s1">
        <IcBox x={26} y={76} w={90} h={72} designator="01" label="Recon" sublabel="port scan" />
      </g>
      <g className="ac-s2">
        <IcBox x={154} y={76} w={96} h={72} designator="02" label="Foothold" sublabel="workstation" accent />
      </g>
      <g className="ac-s3">
        <IcBox x={288} y={76} w={96} h={72} designator="03" label="Lateral" sublabel="priv esc" accent />
      </g>

      {/* Protected Vault */}
      <IcBox x={410} y={76} w={46} h={72} designator="DB" sunken />
      <text x={433} y={122} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
        DATA
      </text>

      {/* Isolation Breaker */}
      <g className="ac-cut">
        <line x1={392} y1={98} x2={404} y2={126} stroke="var(--led)" strokeWidth="2.4" />
        <line x1={404} y1={98} x2={392} y2={126} stroke="var(--led)" strokeWidth="2.4" />
        <text x={398} y={64} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
          ISOLATED
        </text>
      </g>

      {/* SIEM / EDR Defense Console */}
      <IcBox x={96} y={232} w={288} h={86} designator="DEFENSE / SIEM + EDR" sunken accent />
      <g className="ac-alert">
        <circle cx={116} cy={272} r="5" fill="var(--led)" />
        <text x={128} y={276} fill="var(--led)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          ALERT: Lateral token replay detected
        </text>
      </g>
      <g className="ac-safe">
        <text x={240} y={302} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          Host quarantined — exfiltration blocked
        </text>
      </g>

      <Via cx={154} cy={112} r={3.5} active />
      <Via cx={288} cy={112} r={3.5} active />
      <Via cx={202} cy={232} r={3.5} active />
    </PcbStage>
  )
}
