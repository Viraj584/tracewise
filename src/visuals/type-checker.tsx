import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Signature declares add(a: i32, b: i32) -> i32',
  'Leaf literals infer types bottom-up: x is i32, "5" is &str',
  'Unification checks arg 2 (&str) against expected i32',
  'Type checker raises compile-time mismatch before execution',
  'Fix argument to literal 5 (i32) and re-run inference',
  'All constraints unify; expression resolves cleanly to i32',
] as const

export default function TypeChecker({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.tc-t1, .tc-t2-bad, .tc-t2-ok, .tc-err, .tc-ok-badge, .tc-arg-ok', { opacity: 0 })
      tl.set('.tc-arg-bad', { opacity: 1 })

      step(0, (t) => {
        t.to('.tc-sig', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.tc-p-left', 0, 0.45)
        pulseTrace(t, '.tc-p-right', 0.1, 0.45)
        t.to('.tc-t1, .tc-t2-bad', { opacity: 1, stagger: 0.12, duration: 0.3 }, '<0.15')
      })

      step(2, (t) => {
        pulseTrace(t, '.tc-p-up-l', 0, 0.4)
        pulseTrace(t, '.tc-p-up-r', 0.08, 0.4)
      })

      step(3, (t) => {
        t.to('.tc-err', { opacity: 1, duration: 0.3 })
      })

      step(4, (t) => {
        t.to('.tc-arg-bad, .tc-t2-bad, .tc-err', { opacity: 0, duration: 0.25 })
        t.to('.tc-arg-ok, .tc-t2-ok', { opacity: 1, duration: 0.3 }, '<0.1')
        pulseTrace(t, '.tc-p-up-r', '<0.1', 0.45)
      })

      step(5, (t) => {
        t.to('.tc-ok-badge', { opacity: 1, duration: 0.35 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Static type checker inferring AST leaf types and catching a type mismatch"
      designator="U08"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Signature header */}
      <g className="tc-sig">
        <IcBox x={56} y={32} w={368} h={40} designator="FN SIG" sunken accent />
        <text x={240} y={59} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11.5">
          fn add(a: i32, b: i32) -&gt; i32
        </text>
      </g>

      {/* Call node */}
      <IcBox x={162} y={108} w={156} h={52} designator="CALL" label="add(a, b)" accent />

      {/* Traces */}
      <Trace d={trace45(126, 226, 204, 160, 'vh')} pulseClassName="tc-p-up-l" />
      <Trace d={trace45(354, 226, 276, 160, 'vh')} pulseClassName="tc-p-up-r" />
      <Trace d="M 126 276 L 126 296" pulseClassName="tc-p-left" dim />
      <Trace d="M 354 276 L 354 296" pulseClassName="tc-p-right" dim />

      {/* Arg 1 */}
      <IcBox x={64} y={226} w={124} h={50} designator="ARG 1" label="x = 12" />
      <g className="tc-t1">
        <rect x={82} y={294} width={88} height={24} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.3" />
        <text x={126} y={310} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="600">
          type: i32
        </text>
      </g>

      {/* Arg 2: bad vs ok */}
      <g className="tc-arg-bad">
        <IcBox x={292} y={226} w={124} h={50} designator="ARG 2" label='lit "5"' />
      </g>
      <g className="tc-arg-ok">
        <IcBox x={292} y={226} w={124} h={50} designator="ARG 2" label="lit 5" accent />
      </g>

      <g className="tc-t2-bad">
        <rect x={306} y={294} width={96} height={24} rx="3" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.4" />
        <text x={354} y={310} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="600">
          type: &amp;str
        </text>
      </g>
      <g className="tc-t2-ok">
        <rect x={310} y={294} width={88} height={24} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.3" />
        <text x={354} y={310} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="600">
          type: i32
        </text>
      </g>

      {/* Error alert */}
      <g className="tc-err">
        <rect x={286} y={176} width={164} height={36} rx="3" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.5" />
        <text x={368} y={192} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          TYPE ERROR
        </text>
        <text x={368} y={205} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          expected i32, got &amp;str
        </text>
      </g>

      {/* Unified OK badge */}
      <g className="tc-ok-badge">
        <rect x={152} y={178} width={176} height={32} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.5" />
        <text x={240} y={198} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          UNIFIED -&gt; i32 OK
        </text>
      </g>

      <Via cx={204} cy={160} r={3.5} active />
      <Via cx={276} cy={160} r={3.5} active />
    </PcbStage>
  )
}
