import { useRef } from 'react'
import { IcBox, PcbStage } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Trigger locks rising edge at 0 V to stabilize the time-domain display',
  'Analog sine wave oscillates smoothly between +3.3 V and -3.3 V',
  'Digital square clock snaps crisply between logic LOW and HIGH',
  'PWM at 25% duty cycle delivers low average voltage to the load',
  'PWM at 75% duty cycle widens HIGH pulses to deliver 3x power',
] as const

export default function Oscilloscope({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.osc-sine, .osc-sq, .osc-pwm25, .osc-pwm75', { opacity: 0 })
      tl.set('.osc-lbl-0, .osc-lbl-1, .osc-lbl-2, .osc-lbl-3', { opacity: 0 })

      step(0, (t) => {
        t.to('.osc-trig', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        t.to('.osc-sq, .osc-pwm25, .osc-pwm75, .osc-lbl-1, .osc-lbl-2, .osc-lbl-3', { opacity: 0, duration: 0.2 })
        t.to('.osc-sine, .osc-lbl-0', { opacity: 1, duration: 0.35 }, '<')
      })

      step(2, (t) => {
        t.to('.osc-sine, .osc-lbl-0', { opacity: 0.14, duration: 0.2 })
        t.to('.osc-sq, .osc-lbl-1', { opacity: 1, duration: 0.35 }, '<')
      })

      step(3, (t) => {
        t.to('.osc-sine, .osc-sq, .osc-lbl-1', { opacity: 0, duration: 0.2 })
        t.to('.osc-pwm25, .osc-lbl-2', { opacity: 1, duration: 0.35 }, '<')
      })

      step(4, (t) => {
        t.to('.osc-pwm25, .osc-lbl-2', { opacity: 0.16, duration: 0.2 })
        t.to('.osc-pwm75, .osc-lbl-3', { opacity: 1, duration: 0.35 }, '<')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Bench oscilloscope graticule comparing analog sine, digital square clock, and PWM duty cycles"
      designator="U44"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Scope CRT / LCD bezel */}
      <IcBox x={28} y={34} w={424} h={226} designator="CH1  1V/div  1ms/div" sunken accent />

      {/* Graticule Grid */}
      {[106, 174, 242, 310, 378].map((x) => (
        <line key={`gx-${x}`} x1={x} y1={54} x2={x} y2={248} stroke="var(--line)" strokeWidth="1" />
      ))}
      {[92, 150, 208].map((y) => (
        <line
          key={`gy-${y}`}
          x1={38}
          y1={y}
          x2={442}
          y2={y}
          stroke={y === 150 ? 'var(--line-strong)' : 'var(--line)'}
          strokeWidth={y === 150 ? 1.3 : 1}
        />
      ))}

      {/* Trigger marker */}
      <g className="osc-trig">
        <polygon points="38,145 48,150 38,155" fill="var(--led)" />
        <text x={52} y={144} fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8">TRIG</text>
      </g>

      {/* Sine wave */}
      <path
        className="osc-sine"
        d="M 38 150 C 60 66, 84 66, 106 150 C 128 234, 152 234, 174 150 C 196 66, 220 66, 242 150 C 264 234, 288 234, 310 150 C 332 66, 356 66, 378 150 C 400 234, 420 234, 442 150"
        fill="none"
        stroke="var(--copper-bright)"
        strokeWidth="2.4"
      />

      {/* Square clock (50% duty) */}
      <path
        className="osc-sq"
        d="M 38 208 L 38 92 L 106 92 L 106 208 L 174 208 L 174 92 L 242 92 L 242 208 L 310 208 L 310 92 L 378 92 L 378 208 L 442 208"
        fill="none"
        stroke="var(--tin)"
        strokeWidth="2.4"
      />

      {/* PWM 25% */}
      <path
        className="osc-pwm25"
        d="M 38 208 L 38 92 L 72 92 L 72 208 L 174 208 L 174 92 L 208 92 L 208 208 L 310 208 L 310 92 L 344 92 L 344 208 L 442 208"
        fill="none"
        stroke="var(--copper)"
        strokeWidth="2.4"
      />

      {/* PWM 75% */}
      <path
        className="osc-pwm75"
        d="M 38 208 L 38 92 L 140 92 L 140 208 L 174 208 L 174 92 L 276 92 L 276 208 L 310 208 L 310 92 L 412 92 L 412 208 L 442 208"
        fill="none"
        stroke="var(--copper-bright)"
        strokeWidth="2.6"
      />

      {/* Bottom Telemetry Strip */}
      <IcBox x={28} y={272} w={424} h={52} designator="MEASURE" />
      <text className="osc-lbl-0" x={240} y={306} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="600">
        SINE  |  f = 500 Hz  |  Vpp = 6.6 V
      </text>
      <text className="osc-lbl-1" x={240} y={306} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="600">
        CLOCK |  50% duty  |  0 V / 3.3 V
      </text>
      <text className="osc-lbl-2" x={240} y={306} textAnchor="middle" fill="var(--copper)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="600">
        PWM   |  25% duty  |  Vavg = 0.83 V
      </text>
      <text className="osc-lbl-3" x={240} y={306} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
        PWM   |  75% duty  |  Vavg = 2.48 V
      </text>
    </PcbStage>
  )
}
