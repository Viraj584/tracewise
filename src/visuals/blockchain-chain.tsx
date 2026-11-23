import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Each block stores its payload plus the cryptographic hash of the previous block',
  'Valid chain: Block #102 prevHash matches #101 hash (a4f1)',
  'Block #103 prevHash matches #102 hash (7c9e) — chain verified',
  'Attacker tampers with Block #102 transaction amount (5 -> 500)',
  'Block #102 hash mutates to f00d, breaking the link to Block #103 immediately',
] as const

export default function BlockchainChain({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.bc-ok1, .bc-ok2, .bc-tamper, .bc-broken', { opacity: 0 })
      tl.set('.bc-b2-orig', { opacity: 1 })

      step(0, (t) => {
        t.to('.bc-blocks', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.bc-p12', 0, 0.45)
        t.to('.bc-ok1', { opacity: 1, duration: 0.3 }, '<0.18')
      })

      step(2, (t) => {
        pulseTrace(t, '.bc-p23', 0, 0.45)
        t.to('.bc-ok2', { opacity: 1, duration: 0.3 }, '<0.18')
      })

      step(3, (t) => {
        t.to('.bc-b2-orig', { opacity: 0, duration: 0.2 })
        t.to('.bc-tamper', { opacity: 1, duration: 0.35 }, '<')
      })

      step(4, (t) => {
        t.to('.bc-ok2', { opacity: 0, duration: 0.2 })
        t.to('.bc-broken', { opacity: 1, duration: 0.35 }, '<')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Hash-linked blockchain showing tamper-evident broken link when a historical block is edited"
      designator="U53"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Chain traces */}
      <Trace d="M 152 152 L 180 152" pulseClassName="bc-p12" width={2.6} />
      <Trace d="M 304 152 L 332 152" pulseClassName="bc-p23" width={2.6} />

      <g className="bc-blocks">
        {/* Block #101 */}
        <IcBox x={28} y={76} w={124} h={154} designator="BLOCK #101" sunken />
        <text x={40} y={110} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">prev: 0000</text>
        <text x={40} y={136} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">tx: A -&gt; B (2)</text>
        <text x={40} y={160} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">nonce: 4108</text>
        <rect x={38} y={182} width={104} height={28} rx="2" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.1" />
        <text x={90} y={200} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          hash: a4f1
        </text>

        {/* Block #102 */}
        <IcBox x={180} y={76} w={124} h={154} designator="BLOCK #102" sunken accent />
        <text x={192} y={110} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">prev: a4f1</text>

        {/* Original #102 state */}
        <g className="bc-b2-orig">
          <text x={192} y={136} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">tx: B -&gt; C (5)</text>
          <text x={192} y={160} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">nonce: 8821</text>
          <rect x={190} y={182} width={104} height={28} rx="2" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.2" />
          <text x={242} y={200} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
            hash: 7c9e
          </text>
        </g>

        {/* Tampered #102 state */}
        <g className="bc-tamper">
          <text x={192} y={136} fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">tx: B -&gt; C (500)</text>
          <text x={192} y={160} fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8.5">EDITED!</text>
          <rect x={190} y={182} width={104} height={28} rx="2" fill="var(--mask-raised)" stroke="var(--led)" strokeWidth="1.4" />
          <text x={242} y={200} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
            hash: f00d
          </text>
        </g>

        {/* Block #103 */}
        <IcBox x={332} y={76} w={124} h={154} designator="BLOCK #103" sunken />
        <text x={344} y={110} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">prev: 7c9e</text>
        <text x={344} y={136} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">tx: C -&gt; D (1)</text>
        <text x={344} y={160} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">nonce: 2049</text>
        <rect x={342} y={182} width={104} height={28} rx="2" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.1" />
        <text x={394} y={200} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
          hash: 3b2a
        </text>
      </g>

      {/* Valid Link Indicators */}
      <g className="bc-ok1">
        <Via cx={166} cy={152} r={5} soldered />
      </g>
      <g className="bc-ok2">
        <Via cx={318} cy={152} r={5} soldered />
      </g>

      {/* Broken Link Alarm */}
      <g className="bc-broken">
        <line x1={310} y1={140} x2={326} y2={164} stroke="var(--led)" strokeWidth="2.6" />
        <line x1={326} y1={140} x2={310} y2={164} stroke="var(--led)" strokeWidth="2.6" />
        <rect x={76} y={266} width={328} height={42} rx="3" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.4" />
        <text x={240} y={285} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          MISMATCH: hash(#102) f00d != prev(#103) 7c9e
        </text>
        <text x={240} y={300} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          consensus nodes reject tampered chain immediately
        </text>
      </g>
    </PcbStage>
  )
}
