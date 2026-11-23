import { useRef } from 'react'
import { IcBox, PcbStage } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Unsorted array [5, 2, 6, 1, 4, 3] sits in contiguous memory slots',
  'Pass 1 compares (5, 2) and swaps smaller 2 into slot 0',
  'Next key 1 shifts leftward past 6, 5, and 2 into slot 0',
  'Key 4 inserts between 2 and 5, shifting 5 and 6 rightward',
  'Final key 3 drops between 2 and 4 — array sorted [1, 2, 3, 4, 5, 6]',
] as const

// Slot X positions for indices 0..5
const SLOTS = [68, 134, 200, 266, 332, 398] as const

export default function Sorting({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      // Initial order: [5, 2, 6, 1, 4, 3]
      // Bar ids: b5(slot 0), b2(slot 1), b6(slot 2), b1(slot 3), b4(slot 4), b3(slot 5)
      tl.set('.so-b5, .so-b2, .so-b6, .so-b1, .so-b4, .so-b3', { x: 0 })
      tl.set('.so-done', { opacity: 0 })

      step(0, (t) => {
        t.to('.so-bar', { opacity: 1, duration: 0.25 })
      })

      // Step 1: [2, 5, 6, 1, 4, 3]
      step(1, (t) => {
        t.to('.so-b2', { x: -66, duration: 0.45, ease: 'power2.inOut' })
        t.to('.so-b5', { x: 66, duration: 0.45, ease: 'power2.inOut' }, '<')
      })

      // Step 2: [1, 2, 5, 6, 4, 3]
      step(2, (t) => {
        t.to('.so-b1', { x: -198, duration: 0.5, ease: 'power2.inOut' })
        t.to('.so-b2', { x: 0, duration: 0.45, ease: 'power2.inOut' }, '<')
        t.to('.so-b5', { x: 132, duration: 0.45, ease: 'power2.inOut' }, '<')
        t.to('.so-b6', { x: 66, duration: 0.45, ease: 'power2.inOut' }, '<')
      })

      // Step 3: [1, 2, 4, 5, 6, 3]
      step(3, (t) => {
        t.to('.so-b4', { x: -132, duration: 0.5, ease: 'power2.inOut' })
        t.to('.so-b5', { x: 198, duration: 0.45, ease: 'power2.inOut' }, '<')
        t.to('.so-b6', { x: 132, duration: 0.45, ease: 'power2.inOut' }, '<')
      })

      // Step 4: [1, 2, 3, 4, 5, 6]
      step(4, (t) => {
        t.to('.so-b3', { x: -198, duration: 0.5, ease: 'power2.inOut' })
        t.to('.so-b4', { x: -66, duration: 0.45, ease: 'power2.inOut' }, '<')
        t.to('.so-b5', { x: 264, duration: 0.45, ease: 'power2.inOut' }, '<')
        t.to('.so-b6', { x: 198, duration: 0.45, ease: 'power2.inOut' }, '<')
        t.to('.so-done', { opacity: 1, duration: 0.35 }, '>-0.1')
      }, 1.1)
    },
  })

  const bars = [
    { val: 5, cls: 'so-b5', slot: 0, h: 140 },
    { val: 2, cls: 'so-b2', slot: 1, h: 68 },
    { val: 6, cls: 'so-b6', slot: 2, h: 164 },
    { val: 1, cls: 'so-b1', slot: 3, h: 44 },
    { val: 4, cls: 'so-b4', slot: 4, h: 116 },
    { val: 3, cls: 'so-b3', slot: 5, h: 92 },
  ]

  return (
    <PcbStage
      title="In-place insertion sort reordering six numeric columns into ascending order"
      designator="U50"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Calibrated meter bay */}
      <IcBox x={30} y={36} w={420} h={244} designator="IN-PLACE INSERTION SORT" sunken />

      {/* Slot index markers */}
      {SLOTS.map((cx, idx) => (
        <text
          key={cx}
          x={cx}
          y={270}
          textAnchor="middle"
          fill="var(--silk-dim)"
          fontFamily="var(--font-mono)"
          fontSize="9"
        >
          [{idx}]
        </text>
      ))}

      {/* Baseline */}
      <line x1={46} y1={250} x2={434} y2={250} stroke="var(--line-strong)" strokeWidth="1.4" />

      {/* Movable column bars */}
      {bars.map((b) => {
        const cx = SLOTS[b.slot]
        return (
          <g key={b.val} className={`so-bar ${b.cls}`}>
            <rect
              x={cx - 20}
              y={250 - b.h}
              width={40}
              height={b.h}
              rx="3"
              fill="var(--mask-raised)"
              stroke="var(--copper)"
              strokeWidth="1.6"
            />
            <rect
              x={cx - 20}
              y={250 - b.h}
              width={40}
              height={6}
              rx="2"
              fill="var(--copper-bright)"
            />
            <text
              x={cx}
              y={250 - b.h + 24}
              textAnchor="middle"
              fill="var(--silk)"
              fontFamily="var(--font-mono)"
              fontSize="13"
              fontWeight="700"
            >
              {b.val}
            </text>
          </g>
        )
      })}

      {/* Sorted confirmation strip */}
      <g className="so-done">
        <rect x={86} y={294} width={308} height={32} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={240} y={314} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          SORTED: [1, 2, 3, 4, 5, 6]  O(1) space
        </text>
      </g>
    </PcbStage>
  )
}
