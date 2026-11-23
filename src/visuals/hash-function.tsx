import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Input "trace" enters the SHA-256 compression core',
  'Mixing rounds produce fixed 256-bit digest 4f9a...c21b',
  'Flip a single bit in input: "trace" becomes "tracd"',
  'Avalanche cascades through 64 rounds of bit rotations',
  'Digest shifts completely to e812...7a04 (~50% bits flipped)',
] as const

export default function HashFunction({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.hf-d1, .hf-in2, .hf-d2, .hf-diff', { opacity: 0 })

      step(0, (t) => {
        pulseTrace(t, '.hf-p-in1', 0, 0.45)
      })

      step(1, (t) => {
        pulseTrace(t, '.hf-p-out1', 0, 0.45)
        t.to('.hf-d1', { opacity: 1, duration: 0.35 }, '<0.18')
      })

      step(2, (t) => {
        t.to('.hf-in2', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.hf-p-in2', '<0.08', 0.45)
      })

      step(3, (t) => {
        pulseTrace(t, '.hf-p-mix', 0, 0.5)
      })

      step(4, (t) => {
        pulseTrace(t, '.hf-p-out2', 0, 0.45)
        t.to('.hf-d2, .hf-diff', { opacity: 1, duration: 0.35 }, '<0.18')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Cryptographic SHA-256 hash function demonstrating the avalanche effect from a 1-bit input change"
      designator="U34"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Traces */}
      <Trace d="M 136 96 L 182 96" pulseClassName="hf-p-in1" />
      <Trace d="M 136 188 L 182 188" pulseClassName="hf-p-in2" />
      <Trace d="M 294 96 L 336 96" pulseClassName="hf-p-out1" />
      <Trace d="M 294 188 L 336 188" pulseClassName="hf-p-out2" />
      {/* Internal mixing zigzag */}
      <Trace d="M 196 106 L 278 138 L 196 168 L 278 192" pulseClassName="hf-p-mix" dim />

      {/* Input 1 */}
      <IcBox x={26} y={64} w={110} h={64} designator="INPUT 1" sunken />
      <text x={81} y={102} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="600">
        &quot;trace&quot;
      </text>
      <text x={81} y={118} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
        ...01100101
      </text>

      {/* Input 2 (1-bit flip) */}
      <g className="hf-in2">
        <IcBox x={26} y={156} w={110} h={64} designator="1-BIT FLIP" sunken accent />
        <text x={81} y={194} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="700">
          &quot;tracd&quot;
        </text>
        <text x={81} y={210} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8" fontWeight="600">
          ...01100100
        </text>
      </g>

      {/* SHA-256 Core IC */}
      <IcBox x={182} y={56} w={112} h={176} designator="SHA-256" label="64 Rounds" sublabel="one-way" accent notch />

      {/* Digest 1 */}
      <g className="hf-d1">
        <IcBox x={336} y={64} w={118} h={64} designator="DIGEST 1" sunken />
        <text x={395} y={98} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          4f9a...c21b
        </text>
        <text x={395} y={115} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          256 bits fixed
        </text>
      </g>

      {/* Digest 2 */}
      <g className="hf-d2">
        <IcBox x={336} y={156} w={118} h={64} designator="DIGEST 2" sunken accent />
        <text x={395} y={190} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          e812...7a04
        </text>
        <text x={395} y={207} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          unrelated output
        </text>
      </g>

      {/* Avalanche summary bar */}
      <g className="hf-diff">
        <IcBox x={46} y={258} w={388} h={62} designator="AVALANCHE METRIC" sunken />
        <text x={240} y={291} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">
          1 input bit changed -&gt; 129 / 256 output bits flipped
        </text>
        <text x={240} y={309} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          deterministic, collision-resistant, non-invertible
        </text>
      </g>

      <Via cx={182} cy={96} r={3.5} active />
      <Via cx={182} cy={188} r={3.5} active />
      <Via cx={294} cy={96} r={3.5} soldered />
      <Via cx={294} cy={188} r={3.5} active />
    </PcbStage>
  )
}
