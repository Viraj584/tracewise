import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Query searches B-Tree index for key 42',
  'Root page [30 | 60] compares: 30 < 42 < 60, choosing middle child',
  'Internal page [40 | 50] branches between 40 and 50',
  'Leaf page finds key 42 in O(log n) disk page reads',
  'Range scan follows horizontal leaf link to neighbor 45',
] as const

export default function DatabaseBtree({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.bt-cmp1, .bt-cmp2, .bt-hit, .bt-scan', { opacity: 0 })

      step(0, (t) => {
        t.to('.bt-query', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        t.to('.bt-cmp1', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.bt-p-root', '<0.1', 0.45)
      })

      step(2, (t) => {
        t.to('.bt-cmp2', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.bt-p-mid', '<0.1', 0.45)
      })

      step(3, (t) => {
        t.to('.bt-hit', { opacity: 1, duration: 0.35 })
      })

      step(4, (t) => {
        pulseTrace(t, '.bt-p-leaf', 0, 0.45)
        t.to('.bt-scan', { opacity: 1, duration: 0.35 }, '<0.15')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Balanced database B-Tree index descending root, internal, and linked leaf pages"
      designator="U22"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Query badge */}
      <g className="bt-query">
        <rect x={30} y={32} width={130} height={28} rx="3" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={95} y={50} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          FIND key = 42
        </text>
      </g>

      {/* Tree traces */}
      <Trace d={trace45(204, 92, 92, 148, 'vh')} dim />
      <Trace d="M 240 92 L 240 148" pulseClassName="bt-p-root" width={2.4} />
      <Trace d={trace45(276, 92, 388, 148, 'vh')} dim />

      <Trace d={trace45(216, 190, 174, 250, 'vh')} dim />
      <Trace d={trace45(240, 190, 256, 250, 'vh')} pulseClassName="bt-p-mid" width={2.4} />
      <Trace d={trace45(264, 190, 344, 250, 'vh')} dim />

      {/* Horizontal leaf links */}
      <Trace d="M 140 274 L 166 274" dim />
      <Trace d="M 288 274 L 320 274" pulseClassName="bt-p-leaf" width={2.2} />

      {/* Root Node */}
      <IcBox x={176} y={48} w={128} h={44} designator="ROOT" accent />
      <text x={240} y={78} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">
        30  |  60
      </text>
      <g className="bt-cmp1">
        <rect x={316} y={54} width={128} height={24} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1" />
        <text x={380} y={70} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9">
          30 &lt; 42 &lt; 60
        </text>
      </g>

      {/* Internal Nodes */}
      <IcBox x={36} y={148} w={112} h={42} label="10 | 20" />
      <IcBox x={184} y={148} w={112} h={42} label="40 | 50" accent />
      <IcBox x={332} y={148} w={112} h={42} label="70 | 80" />
      <g className="bt-cmp2">
        <rect x={312} y={198} width={132} height={24} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1" />
        <text x={378} y={214} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9">
          40 &lt; 42 &lt; 50
        </text>
      </g>

      {/* Leaf Pages */}
      <IcBox x={36} y={250} w={104} h={50} label="32 | 38" sublabel="leaf" sunken />
      <IcBox x={166} y={250} w={122} h={50} label="41 | 42 | 44" sublabel="row ptr" sunken accent />
      <IcBox x={320} y={250} w={122} h={50} label="45 | 48" sublabel="next leaf" sunken />

      {/* Found highlight */}
      <g className="bt-hit">
        <rect x={212} y={258} width={30} height={20} rx="2" fill="none" stroke="var(--tin)" strokeWidth="1.8" />
        <text x={227} y={318} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          FOUND (3 reads)
        </text>
      </g>

      <g className="bt-scan">
        <text x={381} y={318} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9">
          leaf link -&gt; 45
        </text>
      </g>

      <Via cx={240} cy={92} r={3.5} active />
      <Via cx={240} cy={148} r={3.5} active />
      <Via cx={256} cy={250} r={3.5} soldered />
    </PcbStage>
  )
}
