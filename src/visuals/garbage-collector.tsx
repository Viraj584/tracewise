import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Heap holds live objects and an unreachable reference cycle',
  'Mark phase starts from GC roots (stack and globals)',
  'Reachable graph A -> B -> D and E solder as live',
  'Island C <-> F and orphan G receive no mark pulse',
  'Sweep arm scans heap slots and flags unmarked blocks',
  'Unreachable objects are reclaimed to the free list',
] as const

export default function GarbageCollector({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.gc-mark', { scale: 0.2, opacity: 0, transformOrigin: 'center' })
      tl.set('.gc-dead-ring', { opacity: 0 })
      tl.set('.gc-dead-node', { opacity: 1 })
      tl.set('.gc-sweep-arm', { x: 0, opacity: 0 })
      tl.set('.gc-reclaimed', { opacity: 0 })

      step(0, (t) => {
        t.to('.gc-root', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.gc-p-ra', 0, 0.4)
        pulseTrace(t, '.gc-p-re', 0.1, 0.4)
        t.to('.gc-m-a, .gc-m-e', { scale: 1, opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(2, (t) => {
        pulseTrace(t, '.gc-p-ab', 0, 0.4)
        t.to('.gc-m-b', { scale: 1, opacity: 1, duration: 0.28 }, '<0.2')
        pulseTrace(t, '.gc-p-bd', '>-0.1', 0.4)
        t.to('.gc-m-d', { scale: 1, opacity: 1, duration: 0.28 }, '<0.2')
      })

      step(3, (t) => {
        t.to('.gc-dead-ring', { opacity: 1, duration: 0.35 })
      })

      step(4, (t) => {
        t.set('.gc-sweep-arm', { opacity: 1, x: 0 })
        t.to('.gc-sweep-arm', { x: 376, duration: 0.9, ease: 'none' })
        t.to('.gc-dead-node', { opacity: 0.35, duration: 0.35 }, '<0.45')
      })

      step(5, (t) => {
        t.to('.gc-sweep-arm', { opacity: 0, duration: 0.25 })
        t.to('.gc-dead-node', { opacity: 0.12, duration: 0.35 }, '<')
        t.to('.gc-reclaimed', { opacity: 1, duration: 0.35 }, '<0.1')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Mark-and-sweep garbage collector tracing roots and reclaiming unreachable heap objects"
      designator="U04"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Root Set Bar */}
      <g className="gc-root">
        <IcBox x={38} y={32} w={172} h={42} designator="GC ROOTS" accent />
        <text x={96} y={61} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">
          SP frame
        </text>
        <text x={166} y={61} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">
          global
        </text>
      </g>

      {/* Free list indicator */}
      <g className="gc-reclaimed">
        <IcBox x={260} y={32} w={184} h={42} designator="FREE LIST" sunken accent />
        <text x={352} y={61} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10">
          +3 blocks (C, F, G)
        </text>
      </g>

      {/* Heap area */}
      <IcBox x={38} y={98} w={406} h={226} designator="MANAGED HEAP" sunken />

      {/* Reference Traces */}
      <Trace d={trace45(96, 74, 102, 148, 'vh')} pulseClassName="gc-p-ra" />
      <Trace d={trace45(166, 74, 214, 148, 'vh')} pulseClassName="gc-p-re" />
      <Trace d={trace45(102, 174, 102, 232)} pulseClassName="gc-p-ab" />
      <Trace d={trace45(126, 252, 214, 252)} pulseClassName="gc-p-bd" />

      {/* Unreachable cycle traces */}
      <g className="gc-dead-node">
        <Trace d={trace45(332, 152, 394, 198, 'hv')} dim dashed />
        <Trace d={trace45(394, 212, 332, 166, 'hv')} dim dashed />
      </g>

      {/* Live nodes: A, B, D, E */}
      <HeapObj cx={102} cy={158} name="A" markClass="gc-m-a" />
      <HeapObj cx={102} cy={252} name="B" markClass="gc-m-b" />
      <HeapObj cx={214} cy={252} name="D" markClass="gc-m-d" />
      <HeapObj cx={214} cy={158} name="E" markClass="gc-m-e" />

      {/* Unreachable nodes: C, F (cycle), G (orphan) */}
      <g className="gc-dead-node">
        <HeapObj cx={322} cy={158} name="C" dead />
        <HeapObj cx={394} cy={208} name="F" dead />
        <HeapObj cx={322} cy={272} name="G" dead />
      </g>

      {/* Sweep arm */}
      <g className="gc-sweep-arm">
        <line x1={52} y1={106} x2={52} y2={316} stroke="var(--copper-bright)" strokeWidth="2.2" />
        <rect x={44} y={100} width={16} height={10} rx="2" fill="var(--copper-bright)" />
      </g>

      <Via cx={96} cy={74} r={3.5} active />
      <Via cx={166} cy={74} r={3.5} active />
    </PcbStage>
  )
}

function HeapObj({
  cx,
  cy,
  name,
  markClass,
  dead = false,
}: {
  cx: number
  cy: number
  name: string
  markClass?: string
  dead?: boolean
}) {
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={22}
        fill="var(--mask-raised)"
        stroke={dead ? 'var(--line-strong)' : 'var(--copper)'}
        strokeWidth="1.5"
      />
      {dead && (
        <circle
          className="gc-dead-ring"
          cx={cx}
          cy={cy}
          r={25}
          fill="none"
          stroke="var(--led)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
      )}
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fill="var(--silk)"
        fontFamily="var(--font-mono)"
        fontSize="12"
        fontWeight="600"
      >
        {name}
      </text>
      {markClass && (
        <circle
          className={`gc-mark ${markClass}`}
          cx={cx + 16}
          cy={cy - 16}
          r={6}
          fill="var(--tin)"
          stroke="var(--mask)"
          strokeWidth="1.5"
        />
      )}
    </g>
  )
}
