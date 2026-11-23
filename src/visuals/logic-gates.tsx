import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Inputs A=0, B=0: AND=0, OR=0, XOR=0, NOT(A)=1',
  'Inputs A=0, B=1: OR and XOR output HIGH (1), AND stays 0',
  'Inputs A=1, B=0: OR and XOR output HIGH (1), NOT(A) drops to 0',
  'Inputs A=1, B=1: AND and OR output HIGH (1), XOR cancels to 0',
] as const

export default function LogicGates({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (_tl, { step }) => {
      // State 0: A=0, B=0 -> AND=0, OR=0, XOR=0, NOT=1
      step(0, (t) => {
        t.to('.lg-a1, .lg-b1, .lg-and1, .lg-or1, .lg-xor1', { opacity: 0.15, duration: 0.25 })
        t.to('.lg-not1', { opacity: 1, duration: 0.25 }, '<')
        t.to('.lg-row-hi', { y: 0, duration: 0.25 }, '<')
      })

      // State 1: A=0, B=1 -> AND=0, OR=1, XOR=1, NOT=1
      step(1, (t) => {
        t.to('.lg-a1, .lg-and1', { opacity: 0.15, duration: 0.25 })
        t.to('.lg-b1, .lg-or1, .lg-xor1, .lg-not1', { opacity: 1, duration: 0.25 }, '<')
        t.to('.lg-row-hi', { y: 20, duration: 0.25 }, '<')
      })

      // State 2: A=1, B=0 -> AND=0, OR=1, XOR=1, NOT=0
      step(2, (t) => {
        t.to('.lg-b1, .lg-and1, .lg-not1', { opacity: 0.15, duration: 0.25 })
        t.to('.lg-a1, .lg-or1, .lg-xor1', { opacity: 1, duration: 0.25 }, '<')
        t.to('.lg-row-hi', { y: 40, duration: 0.25 }, '<')
      })

      // State 3: A=1, B=1 -> AND=1, OR=1, XOR=0, NOT=0
      step(3, (t) => {
        t.to('.lg-xor1, .lg-not1', { opacity: 0.15, duration: 0.25 })
        t.to('.lg-a1, .lg-b1, .lg-and1, .lg-or1', { opacity: 1, duration: 0.25 }, '<')
        t.to('.lg-row-hi', { y: 60, duration: 0.25 }, '<')
      }, 1.0)
    },
  })

  return (
    <PcbStage
      title="Boolean logic gates (AND, OR, XOR, NOT) evaluating all four binary input states"
      designator="U41"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Input Buses A & B */}
      <text x={52} y={44} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">A</text>
      <text x={88} y={44} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">B</text>
      <line x1={52} y1={54} x2={52} y2={302} stroke="var(--line-strong)" strokeWidth="2.2" />
      <line className="lg-a1" x1={52} y1={54} x2={52} y2={302} stroke="var(--copper-bright)" strokeWidth="2.8" />
      <line x1={88} y1={54} x2={88} y2={244} stroke="var(--line-strong)" strokeWidth="2.2" />
      <line className="lg-b1" x1={88} y1={54} x2={88} y2={244} stroke="var(--copper-bright)" strokeWidth="2.8" />

      {/* Input taps to gates */}
      {[72, 140, 208].map((gy) => (
        <g key={gy}>
          <Trace d={`M 52 ${gy} L 136 ${gy}`} dim />
          <Trace d={`M 88 ${gy + 20} L 136 ${gy + 20}`} dim />
          <Via cx={52} cy={gy} r={3} active />
          <Via cx={88} cy={gy + 20} r={3} active />
        </g>
      ))}
      <Trace d="M 52 290 L 136 290" dim />
      <Via cx={52} cy={290} r={3} active />

      {/* IEEE Gate Symbols */}
      {/* AND */}
      <path d="M 136 62 L 166 62 A 20 20 0 0 1 166 102 L 136 102 Z" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.6" />
      <text x={157} y={86} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">AND</text>
      <line x1={186} y1={82} x2={228} y2={82} stroke="var(--line-strong)" strokeWidth="2" />
      <circle cx={236} cy={82} r={8} fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.4" />
      <circle className="lg-and1" cx={236} cy={82} r={7} fill="var(--copper-bright)" />

      {/* OR */}
      <path d="M 134 130 Q 146 150 134 170 L 162 170 Q 182 170 190 150 Q 182 130 162 130 Z" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.6" />
      <text x={161} y={154} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">OR</text>
      <line x1={190} y1={150} x2={228} y2={150} stroke="var(--line-strong)" strokeWidth="2" />
      <circle cx={236} cy={150} r={8} fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.4" />
      <circle className="lg-or1" cx={236} cy={150} r={7} fill="var(--copper-bright)" />

      {/* XOR */}
      <path d="M 128 198 Q 140 218 128 238" fill="none" stroke="var(--copper)" strokeWidth="1.5" />
      <path d="M 134 198 Q 146 218 134 238 L 162 238 Q 182 238 190 218 Q 182 198 162 198 Z" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.6" />
      <text x={161} y={222} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">XOR</text>
      <line x1={190} y1={218} x2={228} y2={218} stroke="var(--line-strong)" strokeWidth="2" />
      <circle cx={236} cy={218} r={8} fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.4" />
      <circle className="lg-xor1" cx={236} cy={218} r={7} fill="var(--copper-bright)" />

      {/* NOT */}
      <polygon points="136,272 136,308 176,290" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.6" />
      <circle cx={181} cy={290} r={4.5} fill="var(--mask)" stroke="var(--copper)" strokeWidth="1.5" />
      <text x={151} y={293} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">!A</text>
      <line x1={186} y1={290} x2={228} y2={290} stroke="var(--line-strong)" strokeWidth="2" />
      <circle cx={236} cy={290} r={8} fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.4" />
      <circle className="lg-not1" cx={236} cy={290} r={7} fill="var(--tin)" />

      {/* Truth Table Panel */}
      <IcBox x={274} y={64} w={178} h={168} designator="TRUTH TABLE" sunken />
      <text x={288} y={96} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600">
        A B | &amp;  |  ^  !A
      </text>
      <line x1={284} y1={104} x2={442} y2={104} stroke="var(--line)" strokeWidth="1" />

      {/* Active Row Highlight */}
      <rect className="lg-row-hi" x={282} y={110} width={162} height={18} rx="2" fill="var(--copper)" opacity="0.24" />

      {[
        '0 0 | 0  0  0   1',
        '0 1 | 0  1  1   1',
        '1 0 | 0  1  1   0',
        '1 1 | 1  1  0   0',
      ].map((row, idx) => (
        <text
          key={row}
          x={288}
          y={123 + idx * 20}
          fill="var(--silk)"
          fontFamily="var(--font-mono)"
          fontSize="10"
        >
          {row}
        </text>
      ))}

      <text x={363} y={264} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
        lit pad = logic HIGH (1)
      </text>
    </PcbStage>
  )
}
