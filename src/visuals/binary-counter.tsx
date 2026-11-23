import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Reset state: all four flip-flops hold 0000 (decimal 0)',
  'Clock pulse 1 toggles bit Q0 -> 0001 (decimal 1)',
  'Clock pulse 2 carries from Q0 into Q1 -> 0010 (decimal 2)',
  'Clock pulse 3 toggles Q0 -> 0011 (decimal 3)',
  'Clock pulse 4 ripples carry through Q0 and Q1 into Q2 -> 0100 (4)',
  'Clock pulse 5 sets Q0 again -> 0101 (decimal 5)',
] as const

const COUNTS = [
  { dec: '0', bits: [0, 0, 0, 0] },
  { dec: '1', bits: [0, 0, 0, 1] },
  { dec: '2', bits: [0, 0, 1, 0] },
  { dec: '3', bits: [0, 0, 1, 1] },
  { dec: '4', bits: [0, 1, 0, 0] },
  { dec: '5', bits: [0, 1, 0, 1] },
] as const

export default function BinaryCounter({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (_tl, { step }) => {
      COUNTS.forEach((c, stepIdx) => {
        step(stepIdx, (t) => {
          if (stepIdx > 0) {
            pulseTrace(t, '.bc-p-clk', 0, 0.35)
          }
          c.bits.forEach((bitVal, bitPos) => {
            t.to(`.bc-lit-${bitPos}`, { opacity: bitVal ? 1 : 0.08, duration: 0.25 }, '<')
            t.to(`.bc-one-${bitPos}`, { opacity: bitVal ? 1 : 0, duration: 0.2 }, '<')
            t.to(`.bc-zero-${bitPos}`, { opacity: bitVal ? 0 : 1, duration: 0.2 }, '<')
          })
          COUNTS.forEach((_, dIdx) => {
            t.to(`.bc-dec-${dIdx}`, { opacity: dIdx === stepIdx ? 1 : 0, duration: 0.2 }, '<')
          })
        }, stepIdx === COUNTS.length - 1 ? 1.0 : 0.7)
      })
    },
  })

  const weights = [8, 4, 2, 1]
  const names = ['Q3', 'Q2', 'Q1', 'Q0']

  return (
    <PcbStage
      title="Four-bit binary counter toggling flip-flop registers on each rising clock edge"
      designator="U42"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Clock rail along bottom */}
      <Trace d="M 38 286 L 424 286" pulseClassName="bc-p-clk" width={2.4} />
      <IcBox x={26} y={260} w={74} h={52} designator="OSC" label="CLK" sublabel="1 Hz" accent />

      {/* Four Flip-Flop stages */}
      {names.map((name, i) => {
        const x = 56 + i * 98
        return (
          <g key={name}>
            <Trace d={`M ${x + 36} 286 L ${x + 36} 214`} dim />
            <Via cx={x + 36} cy={286} r={3.5} active />

            <IcBox x={x} y={102} w={74} h={112} designator={name} sunken />
            <text x={x + 37} y={132} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
              2^{3 - i} = {weights[i]}
            </text>

            {/* Bit readout */}
            <text className={`bc-zero-${i}`} x={x + 37} y={176} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="28" fontWeight="700">
              0
            </text>
            <text className={`bc-one-${i}`} x={x + 37} y={176} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="28" fontWeight="700">
              1
            </text>

            {/* Top LED pad */}
            <circle cx={x + 37} cy={70} r={11} fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.4" />
            <circle className={`bc-lit-${i}`} cx={x + 37} cy={70} r={9} fill="var(--copper-bright)" />
            <line x1={x + 37} y1={81} x2={x + 37} y2={102} stroke="var(--copper)" strokeWidth="1.6" />
          </g>
        )
      })}

      {/* Decimal Readout */}
      <IcBox x={312} y={248} w={138} h={70} designator="DECIMAL" sunken accent />
      {COUNTS.map((c, idx) => (
        <text
          key={c.dec}
          className={`bc-dec-${idx}`}
          x={381}
          y={300}
          textAnchor="middle"
          fill="var(--tin)"
          fontFamily="var(--font-mono)"
          fontSize="30"
          fontWeight="700"
        >
          {c.dec}
        </text>
      ))}
    </PcbStage>
  )
}
