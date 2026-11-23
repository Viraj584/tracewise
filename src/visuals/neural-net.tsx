import { useRef } from 'react'
import { IcBox, PcbStage, Trace, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Input features x1, x2, x3 enter the input layer pads',
  'Forward pass multiplies inputs by weights into hidden neurons',
  'Hidden activations combine to produce prediction y_hat = 0.72',
  'Loss module compares y_hat against target y = 1.0 (error = -0.28)',
  'Backpropagation sends gradient pulses backward to update weights',
] as const

const IN_Y = [108, 178, 248]
const HID_Y = [84, 146, 208, 270]
const OUT_Y = [142, 214]

export default function NeuralNet({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.nn-hid-lit, .nn-out-lit, .nn-loss, .nn-upd', { opacity: 0 })

      step(0, (t) => {
        t.to('.nn-in-node', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.nn-pf1', 0, 0.5)
        t.to('.nn-hid-lit', { opacity: 1, stagger: 0.06, duration: 0.3 }, '<0.2')
      })

      step(2, (t) => {
        pulseTrace(t, '.nn-pf2', 0, 0.5)
        t.to('.nn-out-lit', { opacity: 1, stagger: 0.08, duration: 0.3 }, '<0.2')
      })

      step(3, (t) => {
        t.to('.nn-loss', { opacity: 1, duration: 0.35 })
      })

      step(4, (t) => {
        pulseTrace(t, '.nn-pb2', 0, 0.45)
        pulseTrace(t, '.nn-pb1', '>-0.1', 0.45)
        t.to('.nn-upd', { opacity: 1, duration: 0.35 }, '<0.15')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Three-layer neural network performing forward activations, loss calculation, and backpropagation"
      designator="U27"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Layer headers */}
      <text x={78} y={50} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">INPUT (x)</text>
      <text x={208} y={50} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">HIDDEN (h)</text>
      <text x={328} y={50} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">OUTPUT (y)</text>

      {/* Forward edges: Input -> Hidden */}
      {IN_Y.map((y1, i) =>
        HID_Y.map((y2, j) => (
          <Trace
            key={`ih-${i}-${j}`}
            d={`M 94 ${y1} L 192 ${y2}`}
            pulseClassName={(i + j) % 2 === 0 ? 'nn-pf1' : undefined}
            width={1.2}
            dim
          />
        )),
      )}

      {/* Forward edges: Hidden -> Output */}
      {HID_Y.map((y1, i) =>
        OUT_Y.map((y2, j) => (
          <Trace
            key={`ho-${i}-${j}`}
            d={`M 224 ${y1} L 312 ${y2}`}
            pulseClassName={(i + j) % 2 === 0 ? 'nn-pf2' : undefined}
            width={1.3}
            dim
          />
        )),
      )}

      {/* Backward gradient return traces (highlighted on backprop) */}
      <Trace d="M 312 142 L 224 146" pulseClassName="nn-pb2" width={2} dim />
      <Trace d="M 312 214 L 224 208" pulseClassName="nn-pb2" width={2} dim />
      <Trace d="M 192 146 L 94 178" pulseClassName="nn-pb1" width={2} dim />
      <Trace d="M 192 208 L 94 248" pulseClassName="nn-pb1" width={2} dim />

      {/* Input nodes */}
      {IN_Y.map((y, idx) => (
        <g key={`in-${y}`} className="nn-in-node">
          <circle cx={78} cy={y} r={16} fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.6" />
          <text x={78} y={y + 4} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">
            x{idx + 1}
          </text>
        </g>
      ))}

      {/* Hidden nodes */}
      {HID_Y.map((y, idx) => (
        <g key={`hid-${y}`}>
          <circle cx={208} cy={y} r={15} fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.4" />
          <circle className="nn-hid-lit" cx={208} cy={y} r={15} fill="none" stroke="var(--copper-bright)" strokeWidth="2" />
          <text x={208} y={y + 4} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
            h{idx + 1}
          </text>
        </g>
      ))}

      {/* Output nodes */}
      {OUT_Y.map((y, idx) => (
        <g key={`out-${y}`}>
          <circle cx={328} cy={y} r={16} fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.4" />
          <circle className="nn-out-lit" cx={328} cy={y} r={16} fill="none" stroke="var(--tin)" strokeWidth="2" />
          <text x={328} y={y + 4} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
            y{idx + 1}
          </text>
        </g>
      ))}

      {/* Loss comparison box */}
      <g className="nn-loss">
        <IcBox x={368} y={132} w={84} h={92} designator="LOSS" sunken />
        <text x={410} y={168} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
          y_hat 0.72
        </text>
        <text x={410} y={185} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
          target 1.0
        </text>
        <text x={410} y={208} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          dL = -0.28
        </text>
      </g>

      {/* Backprop weight update bar */}
      <g className="nn-upd">
        <rect x={86} y={306} width={308} height={26} rx="3" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={240} y={323} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          &lt;- backprop: w = w - lr * dL/dw
        </text>
      </g>
    </PcbStage>
  )
}
