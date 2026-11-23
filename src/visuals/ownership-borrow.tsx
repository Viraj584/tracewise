import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  's1 exclusively owns heap string "hi" at 0x4A',
  'Move let s2 = s1 transfers ownership and invalidates s1',
  'Two immutable borrows &s2 (r1, r2) read concurrently',
  'Attempted &mut s2 while r1 is active triggers compile error',
  'Shared borrows end; &mut s2 gains exclusive write access',
  's2 leaves scope and deterministic drop() frees 0x4A',
] as const

export default function OwnershipBorrow({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.ob-s2, .ob-moved, .ob-r1, .ob-r2, .ob-err, .ob-mut, .ob-drop', { opacity: 0 })
      tl.set('.ob-s1', { opacity: 1 })
      tl.set('.ob-heap', { opacity: 1 })

      step(0, (t) => {
        pulseTrace(t, '.ob-p-s1', 0, 0.5)
      })

      step(1, (t) => {
        t.to('.ob-s1', { opacity: 0.25, duration: 0.3 })
        t.to('.ob-moved', { opacity: 1, duration: 0.25 }, '<')
        t.to('.ob-s2', { opacity: 1, duration: 0.3 }, '<0.05')
        pulseTrace(t, '.ob-p-s2', '<0.1', 0.5)
      })

      step(2, (t) => {
        t.to('.ob-r1, .ob-r2', { opacity: 1, stagger: 0.12, duration: 0.3 })
        pulseTrace(t, '.ob-p-r1', '<0.05', 0.45)
        pulseTrace(t, '.ob-p-r2', '<0.12', 0.45)
      })

      step(3, (t) => {
        t.to('.ob-mut', { opacity: 1, duration: 0.25 })
        t.to('.ob-err', { opacity: 1, duration: 0.25 }, '<0.1')
      })

      step(4, (t) => {
        t.to('.ob-r1, .ob-r2, .ob-err', { opacity: 0.18, duration: 0.3 })
        t.to('.ob-mut', { opacity: 1, duration: 0.25 }, '<')
        pulseTrace(t, '.ob-p-mut', '<0.05', 0.5)
      })

      step(5, (t) => {
        t.to('.ob-s2, .ob-mut, .ob-heap', { opacity: 0.2, duration: 0.35 })
        t.to('.ob-drop', { opacity: 1, duration: 0.35 }, '<0.1')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Rust ownership move, shared immutable borrows, exclusive mutable borrow, and drop"
      designator="U05"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Stack owners */}
      <g className="ob-s1">
        <IcBox x={30} y={40} w={116} h={52} designator="OWNER" label="s1: String" />
      </g>
      <g className="ob-moved">
        <rect x={38} y={64} width={100} height={18} rx="2" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1" />
        <text x={88} y={76} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
          MOVED (invalid)
        </text>
      </g>

      <g className="ob-s2">
        <IcBox x={30} y={114} w={116} h={54} designator="OWNER" label="s2: String" accent />
      </g>

      {/* Borrows */}
      <g className="ob-r1">
        <IcBox x={30} y={196} w={116} h={42} label="r1: &s2" sublabel="read-only" />
      </g>
      <g className="ob-r2">
        <IcBox x={30} y={246} w={116} h={42} label="r2: &s2" sublabel="read-only" />
      </g>
      <g className="ob-mut">
        <IcBox x={30} y={296} w={116} h={42} label="m1: &mut s2" sublabel="exclusive" accent />
      </g>

      {/* Traces to heap */}
      <Trace d={trace45(146, 66, 286, 134, 'hvh')} pulseClassName="ob-p-s1" />
      <Trace d={trace45(146, 141, 286, 152, 'hvh')} pulseClassName="ob-p-s2" />
      <Trace d={trace45(146, 217, 286, 174, 'hvh')} pulseClassName="ob-p-r1" dim />
      <Trace d={trace45(146, 267, 286, 190, 'hvh')} pulseClassName="ob-p-r2" dim />
      <Trace d={trace45(146, 317, 286, 206, 'hvh')} pulseClassName="ob-p-mut" />

      {/* Borrow checker gate */}
      <g className="ob-err">
        <rect x={162} y={272} width={114} height={36} rx="3" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.5" />
        <text x={219} y={288} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          E0502 CONFLICT
        </text>
        <text x={219} y={301} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          &amp;s2 still alive
        </text>
      </g>

      {/* Heap buffer */}
      <g className="ob-heap">
        <IcBox x={286} y={114} w={162} h={114} designator="HEAP 0x4A" sunken accent />
        <text x={367} y={158} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="600">
          &quot;hi!&quot;
        </text>
        <text x={367} y={182} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
          len: 3  cap: 8
        </text>
        <text x={367} y={204} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9">
          1 owner at a time
        </text>
      </g>

      {/* Deterministic drop badge */}
      <g className="ob-drop">
        <rect x={294} y={248} width={146} height={36} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={367} y={265} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          drop(s2) -&gt; free
        </text>
        <text x={367} y={278} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          zero GC overhead
        </text>
      </g>

      <Via cx={286} cy={152} r={4} active />
      <Via cx={286} cy={206} r={4} />
    </PcbStage>
  )
}
