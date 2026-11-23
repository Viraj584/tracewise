import { useRef } from 'react'
import { IcBox, PcbStage, Trace, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Tokens "The cat sat on it" project into Query, Key, and Value vectors',
  'Focus token "it" broadcasts its Query vector against every Key',
  'Dot-product scores reveal strong similarity between "it" and "cat"',
  'Softmax normalizes scores into attention weights peaking at 0.72',
  'Weighted sum of Value vectors outputs contextualized meaning for "it"',
] as const

const TOKENS = [
  { word: 'The', x: 56, weight: 0.04, barH: 8 },
  { word: 'cat', x: 146, weight: 0.72, barH: 58 },
  { word: 'sat', x: 236, weight: 0.08, barH: 14 },
  { word: 'on', x: 326, weight: 0.06, barH: 10 },
  { word: 'it', x: 416, weight: 0.10, barH: 16 },
] as const

export default function Attention({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.att-bar', { scaleY: 0, transformOrigin: 'bottom center' })
      tl.set('.att-peak, .att-out', { opacity: 0 })

      step(0, (t) => {
        t.to('.att-tok', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.att-pq', 0, 0.5)
      })

      step(2, (t) => {
        t.to('.att-peak', { opacity: 1, duration: 0.35 })
      })

      step(3, (t) => {
        t.to('.att-bar', { scaleY: 1, stagger: 0.07, duration: 0.4, ease: 'power2.out' })
      })

      step(4, (t) => {
        pulseTrace(t, '.att-pv', 0, 0.45)
        t.to('.att-out', { opacity: 1, duration: 0.35 }, '<0.18')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Transformer self-attention mechanism resolving pronoun 'it' to 'cat' via Q, K, V weights"
      designator="U31"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Query fan-out traces from "it" (416) to each token Key */}
      {TOKENS.map((tk) => (
        <Trace
          key={`tr-${tk.word}`}
          d={trace45(416, 86, tk.x, 128, 'vh', 12)}
          pulseClassName="att-pq"
          width={tk.word === 'cat' ? 2.4 : 1.2}
          dim={tk.word !== 'cat'}
        />
      ))}

      {/* Output aggregation trace from cat (146) to output */}
      <Trace d={trace45(146, 224, 240, 266, 'vh')} pulseClassName="att-pv" width={2.5} />

      {/* Token row */}
      <g className="att-tok">
        {TOKENS.map((tk) => (
          <g key={tk.word}>
            <IcBox
              x={tk.x - 32}
              y={42}
              w={64}
              h={44}
              label={tk.word}
              sublabel={tk.word === 'it' ? 'Query Q' : 'Key K'}
              accent={tk.word === 'it' || tk.word === 'cat'}
            />
          </g>
        ))}
      </g>

      {/* Softmax Weight Bars */}
      <IcBox x={24} y={128} w={432} h={98} designator="SOFTMAX(Q * K^T / sqrt(d))" sunken />
      {TOKENS.map((tk) => (
        <g key={`bar-${tk.word}`}>
          <rect
            className="att-bar"
            x={tk.x - 16}
            y={204 - tk.barH}
            width={32}
            height={tk.barH}
            rx="2"
            fill={tk.word === 'cat' ? 'var(--copper-bright)' : 'var(--tin)'}
            opacity={tk.word === 'cat' ? 1 : 0.45}
          />
          <text
            x={tk.x}
            y={218}
            textAnchor="middle"
            fill={tk.word === 'cat' ? 'var(--copper-bright)' : 'var(--silk-dim)'}
            fontFamily="var(--font-mono)"
            fontSize="9"
            fontWeight={tk.word === 'cat' ? '700' : '400'}
          >
            {tk.weight.toFixed(2)}
          </text>
        </g>
      ))}

      <g className="att-peak">
        <rect x={182} y={146} width={116} height={22} rx="2" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.1" />
        <text x={240} y={161} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600">
          &quot;it&quot; attends -&gt; &quot;cat&quot;
        </text>
      </g>

      {/* Weighted Value Sum Output */}
      <g className="att-out">
        <IcBox x={84} y={266} w={312} h={58} designator="CONTEXT VECTOR" accent />
        <text x={240} y={295} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          out(&quot;it&quot;) = 0.72 * V(cat) + ...
        </text>
        <text x={240} y={313} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          pronoun disambiguated in one layer
        </text>
      </g>
    </PcbStage>
  )
}
