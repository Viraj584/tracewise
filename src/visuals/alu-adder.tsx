import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Operands A = 0101 (5) and B = 0011 (3) enter 4 full adders',
  'Bit 0 (LSB): 1 + 1 + 0 = sum 0, carry C1 = 1 ripples left',
  'Bit 1: 0 + 1 + C1(1) = sum 0, carry C2 = 1 ripples left',
  'Bit 2: 1 + 0 + C2(1) = sum 0, carry C3 = 1 ripples left',
  'Bit 3 (MSB): 0 + 0 + C3(1) = sum 1 -> final 1000 (decimal 8)',
] as const

const BITS = [
  { name: 'FA3', a: '0', b: '0', s: '1', cls: 'aa-s3', x: 46 },
  { name: 'FA2', a: '1', b: '0', s: '0', cls: 'aa-s2', x: 146 },
  { name: 'FA1', a: '0', b: '1', s: '0', cls: 'aa-s1', x: 246 },
  { name: 'FA0', a: '1', b: '1', s: '0', cls: 'aa-s0', x: 346 },
] as const

export default function AluAdder({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.aa-s0, .aa-s1, .aa-s2, .aa-s3, .aa-c1, .aa-c2, .aa-c3, .aa-res', { opacity: 0 })

      step(0, (t) => {
        t.to('.aa-in', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        t.to('.aa-s0', { opacity: 1, duration: 0.25 })
        pulseTrace(t, '.aa-p-c1', '<0.05', 0.45)
        t.to('.aa-c1', { opacity: 1, duration: 0.25 }, '<0.2')
      })

      step(2, (t) => {
        t.to('.aa-s1', { opacity: 1, duration: 0.25 })
        pulseTrace(t, '.aa-p-c2', '<0.05', 0.45)
        t.to('.aa-c2', { opacity: 1, duration: 0.25 }, '<0.2')
      })

      step(3, (t) => {
        t.to('.aa-s2', { opacity: 1, duration: 0.25 })
        pulseTrace(t, '.aa-p-c3', '<0.05', 0.45)
        t.to('.aa-c3', { opacity: 1, duration: 0.25 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.aa-s3, .aa-res', { opacity: 1, duration: 0.35 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Four-bit ripple-carry ALU adder summing binary 0101 plus 0011 to 1000"
      designator="U49"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Header equation */}
      <g className="aa-in">
        <text x={240} y={44} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">
          A = 0101 (5)   +   B = 0011 (3)
        </text>
      </g>

      {/* Ripple Carry Traces right-to-left */}
      <Trace d="M 346 168 L 324 168" pulseClassName="aa-p-c1" width={2.6} />
      <Trace d="M 246 168 L 224 168" pulseClassName="aa-p-c2" width={2.6} />
      <Trace d="M 146 168 L 124 168" pulseClassName="aa-p-c3" width={2.6} />

      {/* Carry badges */}
      <text className="aa-c1" x={335} y={156} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">C=1</text>
      <text className="aa-c2" x={235} y={156} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">C=1</text>
      <text className="aa-c3" x={135} y={156} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">C=1</text>

      {/* Four Full Adder Blocks */}
      {BITS.map((b) => (
        <g key={b.name}>
          {/* Input bit pins A and B */}
          <rect x={b.x + 6} y={64} width={28} height={26} rx="2" fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1" />
          <text x={b.x + 20} y={81} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">{b.a}</text>
          <line x1={b.x + 20} y1={90} x2={b.x + 20} y2={122} stroke="var(--copper)" strokeWidth="1.4" />

          <rect x={b.x + 44} y={64} width={28} height={26} rx="2" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1" />
          <text x={b.x + 58} y={81} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">{b.b}</text>
          <line x1={b.x + 58} y1={90} x2={b.x + 58} y2={122} stroke="var(--tin)" strokeWidth="1.4" />

          {/* Full Adder IC */}
          <IcBox x={b.x} y={122} w={78} h={90} designator={b.name} label="A ^ B ^ C" sublabel="carry out" accent={b.name === 'FA0'} />

          {/* Output Sum line & pad */}
          <line x1={b.x + 39} y1={212} x2={b.x + 39} y2={244} stroke="var(--line-strong)" strokeWidth="1.8" />
          <Via cx={b.x + 39} cy={244} r={3.5} active />
          <rect x={b.x + 17} y={248} width={44} height={36} rx="3" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.2" />
          <text className={b.cls} x={b.x + 39} y={272} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="18" fontWeight="700">
            {b.s}
          </text>
        </g>
      ))}

      {/* Final decimal result bar */}
      <g className="aa-res">
        <rect x={92} y={300} width={296} height={30} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={240} y={319} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
          SUM = 1000 (binary) = 8 (decimal)
        </text>
      </g>
    </PcbStage>
  )
}
