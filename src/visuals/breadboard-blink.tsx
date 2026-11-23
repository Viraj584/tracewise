import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'MCU GPIO13 drives LOW (0 V): circuit idle, zero current flows',
  'Firmware writes digitalWrite(13, HIGH): pin rises to 3.3 V',
  '330 ohm series resistor limits forward current to ~4 mA',
  'Forward current crosses the diode junction and lights the LED',
  'Return path completes loop to GND rail; pin toggles LOW again',
] as const

export default function BreadboardBlink({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.bb-led-on, .bb-halo, .bb-hi', { opacity: 0 })
      tl.set('.bb-lo', { opacity: 1 })

      step(0, (t) => {
        t.to('.bb-led-on, .bb-halo, .bb-hi', { opacity: 0, duration: 0.25 })
        t.to('.bb-lo', { opacity: 1, duration: 0.25 }, '<')
      })

      step(1, (t) => {
        t.to('.bb-lo', { opacity: 0, duration: 0.2 })
        t.to('.bb-hi', { opacity: 1, duration: 0.25 }, '<')
        pulseTrace(t, '.bb-p1', '<', 0.45)
      })

      step(2, (t) => {
        pulseTrace(t, '.bb-p2', 0, 0.45)
      })

      step(3, (t) => {
        t.to('.bb-led-on', { opacity: 1, duration: 0.25 })
        t.to('.bb-halo', { opacity: 0.35, duration: 0.3 }, '<')
        pulseTrace(t, '.bb-p3', '<0.05', 0.45)
      })

      step(4, (t) => {
        t.to('.bb-led-on, .bb-halo, .bb-hi', { opacity: 0, duration: 0.35 })
        t.to('.bb-lo', { opacity: 1, duration: 0.3 }, '<')
      }, 1.0)
    },
  })

  return (
    <PcbStage
      title="Microcontroller GPIO driving a current-limiting resistor and LED to ground"
      designator="U43"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Circuit traces */}
      <Trace d="M 134 128 L 194 128" pulseClassName="bb-p1" width={2.5} />
      <Trace d="M 278 128 L 366 128 L 366 164" pulseClassName="bb-p2" width={2.5} />
      <Trace d={trace45(366, 212, 134, 246, 'vh')} pulseClassName="bb-p3" width={2.5} />

      {/* MCU Package */}
      <IcBox x={28} y={84} w={106} h={196} designator="MCU" label="RP2040" sublabel="3.3 V logic" accent notch />
      <text x={126} y={132} textAnchor="end" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600">
        GP13
      </text>
      <text x={126} y={250} textAnchor="end" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
        GND
      </text>

      {/* Pin state indicator */}
      <g className="bb-lo">
        <rect x={40} y={208} width={82} height={22} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
        <text x={81} y={223} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
          LOW (0.0V)
        </text>
      </g>
      <g className="bb-hi">
        <rect x={40} y={208} width={82} height={22} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={81} y={223} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="700">
          HIGH (3.3V)
        </text>
      </g>

      {/* 330 Ohm Resistor schematic zig-zag */}
      <g>
        <path
          d="M 194 128 L 204 128 L 210 116 L 222 140 L 234 116 L 246 140 L 258 116 L 266 128 L 278 128"
          fill="none"
          stroke="var(--tin)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <text x={236} y={104} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          R1: 330 ohm
        </text>
        <text x={236} y={158} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          I = (3.3 - 2.0) / 330 = 3.9 mA
        </text>
      </g>

      {/* LED Component */}
      <g>
        <circle className="bb-halo" cx={366} cy={188} r={34} fill="var(--led)" />
        <circle cx={366} cy={188} r={20} fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.5" />
        <polygon points="354,178 378,178 366,198" fill="var(--mask-sunken)" stroke="var(--silk-dim)" strokeWidth="1.5" />
        <polygon className="bb-led-on" points="354,178 378,178 366,198" fill="var(--led)" stroke="var(--led)" strokeWidth="1.5" />
        <line x1={354} y1={199} x2={378} y2={199} stroke="var(--silk)" strokeWidth="1.8" />
        <text x={402} y={185} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">D1</text>
        <text x={402} y={199} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">Vf = 2V</text>
      </g>

      {/* Ground symbol */}
      <g>
        <line x1={236} y1={246} x2={236} y2={264} stroke="var(--copper)" strokeWidth="1.8" />
        <line x1={222} y1={264} x2={250} y2={264} stroke="var(--tin)" strokeWidth="2" />
        <line x1={227} y1={270} x2={245} y2={270} stroke="var(--tin)" strokeWidth="1.6" />
        <line x1={232} y1={276} x2={240} y2={276} stroke="var(--tin)" strokeWidth="1.3" />
        <text x={236} y={292} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
          GND (0 V)
        </text>
      </g>

      <Via cx={134} cy={128} r={3.5} active />
      <Via cx={134} cy={246} r={3.5} />
      <Via cx={366} cy={128} r={3.5} active />
    </PcbStage>
  )
}
