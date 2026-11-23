import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Build phase hashes Users rows by join key id into memory buckets',
  'Probe order (uid=1, CPU) matches bucket #1 and emits joined row',
  'Probe order (uid=2, PCB) matches bucket #2 and emits joined row',
  'Probe order (uid=9, LED) misses hash table and is dropped',
  'INNER JOIN returns only rows with matching keys on both sides',
] as const

export default function SqlJoin({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.sj-hb1, .sj-hb2, .sj-out1, .sj-out2, .sj-drop', { opacity: 0 })

      step(0, (t) => {
        pulseTrace(t, '.sj-p-build', 0, 0.45)
        t.to('.sj-hb1, .sj-hb2', { opacity: 1, stagger: 0.12, duration: 0.3 }, '<0.15')
      })

      step(1, (t) => {
        pulseTrace(t, '.sj-p-pr1', 0, 0.45)
        pulseTrace(t, '.sj-p-emit', '>-0.1', 0.4)
        t.to('.sj-out1', { opacity: 1, duration: 0.35 }, '<0.15')
      })

      step(2, (t) => {
        pulseTrace(t, '.sj-p-pr2', 0, 0.45)
        pulseTrace(t, '.sj-p-emit', '>-0.1', 0.4)
        t.to('.sj-out2', { opacity: 1, duration: 0.35 }, '<0.15')
      })

      step(3, (t) => {
        pulseTrace(t, '.sj-p-pr3', 0, 0.45)
        t.to('.sj-drop', { opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.sj-out1, .sj-out2', { opacity: 1, duration: 0.25 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="SQL hash inner join matching Users and Orders tables on user id"
      designator="U23"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Traces */}
      <Trace d={trace45(150, 96, 188, 126, 'hv')} pulseClassName="sj-p-build" />
      <Trace d={trace45(330, 82, 294, 114, 'hv')} pulseClassName="sj-p-pr1" />
      <Trace d={trace45(330, 112, 294, 140, 'hv')} pulseClassName="sj-p-pr2" />
      <Trace d={trace45(330, 142, 294, 166, 'hv')} pulseClassName="sj-p-pr3" dim dashed />
      <Trace d="M 241 190 L 241 232" pulseClassName="sj-p-emit" width={2.4} />

      {/* Left: Users table */}
      <IcBox x={26} y={36} w={124} h={132} designator="USERS" sunken />
      <text x={38} y={66} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">id | name</text>
      <rect x={36} y={74} width={104} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1" />
      <text x={44} y={90} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">1  | Ada</text>
      <rect x={36} y={104} width={104} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1" />
      <text x={44} y={120} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">2  | Lin</text>
      <rect x={36} y={134} width={104} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1" />
      <text x={44} y={150} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">3  | Ken</text>

      {/* Center: Hash Table */}
      <IcBox x={188} y={68} w={106} h={122} designator="HASH(id)" accent />
      <g className="sj-hb1">
        <rect x={198} y={96} width={86} height={30} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={241} y={115} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5">
          #1 -&gt; Ada
        </text>
      </g>
      <g className="sj-hb2">
        <rect x={198} y={134} width={86} height={30} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={241} y={153} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5">
          #2 -&gt; Lin
        </text>
      </g>

      {/* Right: Orders table */}
      <IcBox x={330} y={36} w={124} h={132} designator="ORDERS" sunken />
      <text x={342} y={66} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">uid | item</text>
      <rect x={340} y={74} width={104} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1" />
      <text x={348} y={90} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">1   | CPU</text>
      <rect x={340} y={104} width={104} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1" />
      <text x={348} y={120} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">2   | PCB</text>
      <rect x={340} y={134} width={104} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--led)" strokeWidth="1" />
      <text x={348} y={150} fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9.5">9   | LED</text>

      {/* Dropped row notice */}
      <g className="sj-drop">
        <rect x={332} y={180} width={120} height={24} rx="2" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.2" />
        <text x={392} y={196} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
          uid=9 no match
        </text>
      </g>

      {/* Bottom: Joined Result */}
      <IcBox x={64} y={232} w={352} h={94} designator="INNER JOIN RESULT" sunken accent />
      <g className="sj-out1">
        <rect x={78} y={258} width={324} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={92} y={274} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          1  |  Ada  |  CPU
        </text>
      </g>
      <g className="sj-out2">
        <rect x={78} y={290} width={324} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={92} y={306} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          2  |  Lin  |  PCB
        </text>
      </g>

      <Via cx={241} cy={190} r={3.5} active />
      <Via cx={241} cy={232} r={3.5} soldered />
    </PcbStage>
  )
}
