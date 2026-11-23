import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Launch initializes process and renders initial UI into Active state',
  'System alert or call pauses interaction in Inactive (still visible)',
  'User switches apps: Background persists drafts and releases GPU',
  'OS freezes process in Suspended to conserve mobile battery',
  'User taps app icon: OS resumes directly back to Active state',
] as const

export default function MobileLifecycle({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.ml-hi-act, .ml-hi-ina, .ml-hi-bg, .ml-hi-sus, .ml-resumed', { opacity: 0 })

      step(0, (t) => {
        pulseTrace(t, '.ml-p-launch', 0, 0.4)
        t.to('.ml-hi-act', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(1, (t) => {
        t.to('.ml-hi-act', { opacity: 0.25, duration: 0.2 })
        pulseTrace(t, '.ml-p-inact', '<', 0.4)
        t.to('.ml-hi-ina', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(2, (t) => {
        t.to('.ml-hi-ina', { opacity: 0.25, duration: 0.2 })
        pulseTrace(t, '.ml-p-bg', '<', 0.45)
        t.to('.ml-hi-bg', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(3, (t) => {
        t.to('.ml-hi-bg', { opacity: 0.25, duration: 0.2 })
        pulseTrace(t, '.ml-p-sus', '<', 0.45)
        t.to('.ml-hi-sus', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(4, (t) => {
        t.to('.ml-hi-sus', { opacity: 0.25, duration: 0.2 })
        pulseTrace(t, '.ml-p-res', '<', 0.55)
        t.to('.ml-hi-act, .ml-resumed', { opacity: 1, duration: 0.35 }, '<0.2')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Mobile application lifecycle state machine from Launch through Active, Background, Suspended, and Resume"
      designator="U54"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* State transition traces */}
      <Trace d="M 104 82 L 154 82" pulseClassName="ml-p-launch" />
      <Trace d="M 278 82 L 328 82" pulseClassName="ml-p-inact" />
      <Trace d="M 388 118 L 388 184" pulseClassName="ml-p-bg" />
      <Trace d="M 328 220 L 278 220" pulseClassName="ml-p-sus" />
      <Trace d={trace45(216, 184, 216, 118)} pulseClassName="ml-p-res" width={2.4} />
      <Trace d="M 154 220 L 104 220" dim dashed />

      {/* Launch */}
      <IcBox x={26} y={50} w={78} h={64} designator="BOOT" label="Launch" sublabel="cold start" sunken />

      {/* Active */}
      <IcBox x={154} y={46} w={124} h={72} designator="FG" label="Active" sublabel="60fps + touch" accent />
      <rect className="ml-hi-act" x={154} y={46} width={124} height={72} rx="3" fill="none" stroke="var(--tin)" strokeWidth="2.4" />

      {/* Inactive */}
      <IcBox x={328} y={46} w={124} h={72} designator="PAUSE" label="Inactive" sublabel="call / overlay" />
      <rect className="ml-hi-ina" x={328} y={46} width={124} height={72} rx="3" fill="none" stroke="var(--copper-bright)" strokeWidth="2.4" />

      {/* Background */}
      <IcBox x={328} y={184} w={124} h={72} designator="SAVE" label="Background" sublabel="flush state" />
      <rect className="ml-hi-bg" x={328} y={184} width={124} height={72} rx="3" fill="none" stroke="var(--copper-bright)" strokeWidth="2.4" />

      {/* Suspended */}
      <IcBox x={154} y={184} w={124} h={72} designator="SLEEP" label="Suspended" sublabel="0% CPU (RAM)" sunken />
      <rect className="ml-hi-sus" x={154} y={184} width={124} height={72} rx="3" fill="none" stroke="var(--copper-bright)" strokeWidth="2.4" />

      {/* Terminated */}
      <IcBox x={26} y={188} w={78} h={64} designator="OOM" label="Killed" sublabel="reclaimed" sunken />

      {/* Resume label */}
      <text x={226} y={154} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
        resume
      </text>

      {/* Resume footer */}
      <g className="ml-resumed">
        <rect x={84} y={286} width={312} height={32} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.3" />
        <text x={240} y={306} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          Restored instantly from RAM — state preserved
        </text>
      </g>

      <Via cx={154} cy={82} r={3.5} active />
      <Via cx={328} cy={82} r={3.5} active />
      <Via cx={388} cy={184} r={3.5} active />
      <Via cx={216} cy={118} r={3.5} soldered />
    </PcbStage>
  )
}
