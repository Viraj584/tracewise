import { useRef } from 'react'
import { IcBox, PcbStage, Trace, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'BFS starts at source node A (depth 0) and pushes A to the FIFO queue',
  'Pop A: enqueue and visit depth-1 neighbors B and C',
  'Pop B & C: expand frontier wave to depth-2 nodes D, E, and F',
  'Pop E: discover target node G at minimum distance 3',
  'Backtrack parent pointers to highlight shortest path A -> C -> E -> G',
] as const

export default function GraphTraversal({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.gt-va, .gt-vb, .gt-vc, .gt-vd, .gt-ve, .gt-vf, .gt-vg, .gt-path, .gt-q1, .gt-q2, .gt-q3', {
        opacity: 0,
      })

      step(0, (t) => {
        t.to('.gt-va, .gt-q1', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.gt-p-ab', 0, 0.4)
        pulseTrace(t, '.gt-p-ac', 0.08, 0.4)
        t.to('.gt-vb, .gt-vc, .gt-q2', { opacity: 1, stagger: 0.08, duration: 0.3 }, '<0.15')
      })

      step(2, (t) => {
        pulseTrace(t, '.gt-p-bd', 0, 0.4)
        pulseTrace(t, '.gt-p-ce', 0.06, 0.4)
        pulseTrace(t, '.gt-p-cf', 0.12, 0.4)
        t.to('.gt-vd, .gt-ve, .gt-vf, .gt-q3', { opacity: 1, stagger: 0.08, duration: 0.3 }, '<0.15')
      })

      step(3, (t) => {
        pulseTrace(t, '.gt-p-eg', 0, 0.45)
        t.to('.gt-vg', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.gt-path', { opacity: 1, duration: 0.4 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Breadth-first search expanding a graph frontier layer by layer to find the shortest path"
      designator="U51"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Graph edges */}
      <Trace d={trace45(76, 152, 166, 92, 'hv')} pulseClassName="gt-p-ab" dim />
      <Trace d={trace45(76, 152, 166, 208, 'hv')} pulseClassName="gt-p-ac" />
      <Trace d={trace45(184, 92, 286, 76, 'hv')} pulseClassName="gt-p-bd" dim />
      <Trace d={trace45(184, 208, 286, 152, 'hv')} pulseClassName="gt-p-ce" />
      <Trace d={trace45(184, 208, 286, 228, 'hv')} pulseClassName="gt-p-cf" dim />
      <Trace d={trace45(304, 152, 404, 152)} pulseClassName="gt-p-eg" />
      <Trace d={trace45(304, 76, 404, 152, 'hv')} dim dashed />

      {/* Shortest Path Highlight Overlay */}
      <g className="gt-path">
        <path d={trace45(76, 152, 166, 208, 'hv')} fill="none" stroke="var(--tin)" strokeWidth="3.2" />
        <path d={trace45(184, 208, 286, 152, 'hv')} fill="none" stroke="var(--tin)" strokeWidth="3.2" />
        <path d="M 304 152 L 404 152" fill="none" stroke="var(--tin)" strokeWidth="3.2" />
      </g>

      {/* Nodes */}
      <GraphNode cx={76} cy={152} label="A" depth="d=0" visCls="gt-va" />
      <GraphNode cx={175} cy={92} label="B" depth="d=1" visCls="gt-vb" />
      <GraphNode cx={175} cy={208} label="C" depth="d=1" visCls="gt-vc" />
      <GraphNode cx={295} cy={76} label="D" depth="d=2" visCls="gt-vd" />
      <GraphNode cx={295} cy={152} label="E" depth="d=2" visCls="gt-ve" />
      <GraphNode cx={295} cy={228} label="F" depth="d=2" visCls="gt-vf" />
      <GraphNode cx={404} cy={152} label="G" depth="d=3" visCls="gt-vg" target />

      {/* FIFO Queue Strip */}
      <IcBox x={30} y={266} w={420} h={58} designator="BFS FIFO QUEUE" sunken />
      <text className="gt-q1" x={50} y={304} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10">
        [ A ]
      </text>
      <text className="gt-q2" x={112} y={304} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10">
        -&gt; [ B, C ]
      </text>
      <text className="gt-q3" x={208} y={304} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10">
        -&gt; [ D, E, F ]
      </text>
      <text className="gt-path" x={324} y={304} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
        A-C-E-G (3)
      </text>
    </PcbStage>
  )
}

function GraphNode({
  cx,
  cy,
  label,
  depth,
  visCls,
  target = false,
}: {
  cx: number
  cy: number
  label: string
  depth: string
  visCls: string
  target?: boolean
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={18} fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.5" />
      <circle
        className={visCls}
        cx={cx}
        cy={cy}
        r={18}
        fill="none"
        stroke={target ? 'var(--tin)' : 'var(--copper-bright)'}
        strokeWidth="2.4"
      />
      <text x={cx} y={cy + 4} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">
        {label}
      </text>
      <text className={visCls} x={cx} y={cy - 23} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
        {depth}
      </text>
    </g>
  )
}
