import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'fact(3) pushes frame 1 and waits on fact(2)',
  'fact(2) pushes frame 2 and waits on fact(1)',
  'fact(1) hits base case n == 1 and returns 1',
  'Frame 2 resumes: computes 2 * 1 = 2 and pops',
  'Frame 1 resumes: computes 3 * 2 = 6 and returns final result',
] as const

export default function RecursionStack({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.rs-f3, .rs-f2, .rs-f1, .rs-ret1, .rs-ret2, .rs-ret3, .rs-out', { opacity: 0 })
      tl.set('.rs-f3, .rs-f2, .rs-f1', { y: 12 })

      step(0, (t) => {
        t.to('.rs-f3', { opacity: 1, y: 0, duration: 0.35 })
        pulseTrace(t, '.rs-p-32', '<0.1', 0.4)
      })

      step(1, (t) => {
        t.to('.rs-f2', { opacity: 1, y: 0, duration: 0.35 })
        pulseTrace(t, '.rs-p-21', '<0.1', 0.4)
      })

      step(2, (t) => {
        t.to('.rs-f1', { opacity: 1, y: 0, duration: 0.35 })
        t.to('.rs-ret1', { opacity: 1, duration: 0.3 }, '<0.15')
        pulseTrace(t, '.rs-p-u12', '<0.1', 0.45)
      })

      step(3, (t) => {
        t.to('.rs-f1', { opacity: 0.2, duration: 0.3 })
        t.to('.rs-ret2', { opacity: 1, duration: 0.3 }, '<0.1')
        pulseTrace(t, '.rs-p-u23', '<0.1', 0.45)
      })

      step(4, (t) => {
        t.to('.rs-f2', { opacity: 0.2, duration: 0.3 })
        t.to('.rs-ret3, .rs-out', { opacity: 1, duration: 0.35 }, '<0.1')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Recursive factorial call stack pushing frames and unwinding return values"
      designator="U09"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Left call direction trace, right return unwind trace */}
      <text x={54} y={50} fill="var(--copper)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
        PUSH CALLS
      </text>
      <text x={356} y={50} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
        UNWIND
      </text>

      <Trace d={trace45(100, 260, 100, 184)} pulseClassName="rs-p-32" />
      <Trace d={trace45(100, 180, 100, 106)} pulseClassName="rs-p-21" />
      <Trace d={trace45(366, 106, 366, 180)} pulseClassName="rs-p-u12" />
      <Trace d={trace45(366, 184, 366, 260)} pulseClassName="rs-p-u23" />

      {/* Stack frame container */}
      <IcBox x={128} y={56} w={210} h={246} designator="CALL STACK" sunken />

      {/* Top frame: fact(1) base case */}
      <g className="rs-f1">
        <rect x={140} y={76} width={186} height={58} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.5" />
        <text x={152} y={97} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">
          fact(1)  [base]
        </text>
        <text x={152} y={118} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
          n == 1 -&gt; return 1
        </text>
      </g>

      {/* Middle frame: fact(2) */}
      <g className="rs-f2">
        <rect x={140} y={152} width={186} height={58} rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.4" />
        <text x={152} y={173} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">
          fact(2)
        </text>
        <text x={152} y={194} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
          return 2 * fact(1)
        </text>
      </g>

      {/* Bottom frame: fact(3) */}
      <g className="rs-f3">
        <rect x={140} y={228} width={186} height={58} rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.4" />
        <text x={152} y={249} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">
          fact(3)
        </text>
        <text x={152} y={270} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
          return 3 * fact(2)
        </text>
      </g>

      {/* Unwind return badges on right */}
      <g className="rs-ret1">
        <rect x={378} y={92} width={72} height={26} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={414} y={109} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          ret = 1
        </text>
      </g>
      <g className="rs-ret2">
        <rect x={378} y={168} width={72} height={26} rx="3" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={414} y={185} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          2*1 = 2
        </text>
      </g>
      <g className="rs-ret3">
        <rect x={378} y={244} width={72} height={26} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={414} y={261} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          3*2 = 6
        </text>
      </g>

      {/* Caller output */}
      <g className="rs-out">
        <rect x={156} y={312} width={154} height={26} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.3" />
        <text x={233} y={329} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">
          result = 6
        </text>
      </g>

      <Via cx={100} cy={258} r={3.5} active />
      <Via cx={100} cy={180} r={3.5} active />
      <Via cx={100} cy={104} r={3.5} soldered />
      <Via cx={366} cy={104} r={3.5} soldered />
      <Via cx={366} cy={258} r={3.5} active />
    </PcbStage>
  )
}
