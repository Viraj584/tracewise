import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'CPU issues 32-bit address 0x0A42C, split into Tag, Index, and Offset',
  'Index bits (10) select Set 2 in the direct-mapped L1 cache',
  'Comparator checks Valid == 1 and Stored Tag (0x0A4) == Addr Tag',
  'Tags match -> CACHE HIT returns word in 1 ns (RAM untouched)',
  'Next lookup has Tag 0x1F8 != 0x0A4 -> CACHE MISS triggers RAM fill',
  'Main RAM streams 64-byte cache line back into Set 2 and updates tag',
] as const

export default function CacheHit({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.ch-set-hi, .ch-cmp-hit, .ch-cmp-miss, .ch-fill-ok', { opacity: 0 })

      step(0, (t) => {
        t.to('.ch-addr', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.ch-p-idx', 0, 0.45)
        t.to('.ch-set-hi', { opacity: 1, duration: 0.3 }, '<0.18')
      })

      step(2, (t) => {
        pulseTrace(t, '.ch-p-tag', 0, 0.45)
      })

      step(3, (t) => {
        t.to('.ch-cmp-hit', { opacity: 1, duration: 0.35 })
      })

      step(4, (t) => {
        t.to('.ch-cmp-hit', { opacity: 0, duration: 0.2 })
        t.to('.ch-cmp-miss', { opacity: 1, duration: 0.3 }, '<')
        pulseTrace(t, '.ch-p-ram', '<0.08', 0.45)
      })

      step(5, (t) => {
        pulseTrace(t, '.ch-p-fill', 0, 0.5)
        t.to('.ch-fill-ok', { opacity: 1, duration: 0.35 }, '<0.2')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Direct-mapped CPU cache splitting an address into tag, index, and offset for hit and miss paths"
      designator="U47"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Top 32-bit Address Splitter */}
      <g className="ch-addr">
        <IcBox x={30} y={28} w={420} h={52} designator="32-BIT ADDRESS" sunken />
        <rect x={44} y={48} width={172} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={130} y={64} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          TAG: 0x0A4 (20b)
        </text>
        <rect x={222} y={48} width={116} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={280} y={64} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          INDEX: 2 (8b)
        </text>
        <rect x={344} y={48} width={94} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1" />
        <text x={391} y={64} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
          OFF: 0xC
        </text>
      </g>

      {/* Routing traces */}
      <Trace d={trace45(280, 80, 148, 122, 'vh')} pulseClassName="ch-p-idx" />
      <Trace d={trace45(130, 80, 356, 174, 'vh')} pulseClassName="ch-p-tag" />
      <Trace d="M 356 232 L 356 266" pulseClassName="ch-p-ram" />
      <Trace d={trace45(288, 294, 150, 266, 'hv')} pulseClassName="ch-p-fill" dashed />

      {/* Direct-Mapped L1 Cache Lines */}
      <IcBox x={28} y={122} w={236} h={144} designator="L1 CACHE (SETS)" sunken />
      <text x={40} y={148} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
        Set | V | Tag   | Data (64B)
      </text>
      {[
        { set: '0', v: '1', tag: '0x01C', data: '3A 90...' },
        { set: '1', v: '0', tag: '-----', data: 'empty' },
        { set: '2', v: '1', tag: '0x0A4', data: '4F 12...' },
        { set: '3', v: '1', tag: '0x2B0', data: '88 E1...' },
      ].map((row, idx) => (
        <g key={row.set}>
          <rect
            x={38}
            y={156 + idx * 25}
            width={216}
            height={21}
            rx="2"
            fill="var(--mask-raised)"
            stroke="var(--line-strong)"
            strokeWidth="1"
          />
          <text x={46} y={170 + idx * 25} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9">
            {row.set}   | {row.v} | {row.tag} | {row.data}
          </text>
        </g>
      ))}
      <rect className="ch-set-hi" x={38} y={206} width={216} height={21} rx="2" fill="none" stroke="var(--copper-bright)" strokeWidth="2" />

      {/* Tag Comparator */}
      <IcBox x={294} y={148} w={156} h={84} designator="TAG CMP" accent />
      <g className="ch-cmp-hit">
        <text x={372} y={186} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="700">
          CACHE HIT
        </text>
        <text x={372} y={208} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          0x0A4 == 0x0A4 (1 ns)
        </text>
      </g>
      <g className="ch-cmp-miss">
        <text x={372} y={186} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="700">
          CACHE MISS
        </text>
        <text x={372} y={208} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          0x1F8 != 0x0A4 -&gt; RAM
        </text>
      </g>

      {/* Main RAM */}
      <IcBox x={288} y={266} w={162} h={58} designator="MAIN RAM (80 ns)" sunken />
      <text x={369} y={304} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">
        Block 0x1F820
      </text>

      {/* Fill confirmation */}
      <g className="ch-fill-ok">
        <rect x={44} y={282} width={196} height={32} rx="3" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={142} y={302} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          Line filled: Set 2 &lt;- 0x1F8
        </text>
      </g>

      <Via cx={280} cy={80} r={3.5} active />
      <Via cx={356} cy={232} r={3.5} active />
      <Via cx={356} cy={266} r={3.5} />
    </PcbStage>
  )
}
