import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'HTML parser builds the DOM tree while CSS parser builds CSSOM',
  'DOM and CSSOM merge into the Render Tree (skipping hidden nodes)',
  'Layout computes exact (x, y, width, height) box geometry',
  'Paint rasterizes text, borders, and fills into layer bitmaps',
  'Compositor combines GPU layers into the final 60 fps frame',
] as const

export default function DomRender({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.dr-render, .dr-layout, .dr-paint, .dr-comp', { opacity: 0.25 })
      tl.set('.dr-box-wire, .dr-box-fill, .dr-frame-ok', { opacity: 0 })

      step(0, (t) => {
        t.to('.dr-parse', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.dr-p-dom', '<0.05', 0.4)
        pulseTrace(t, '.dr-p-css', '<0.08', 0.4)
      })

      step(1, (t) => {
        t.to('.dr-render', { opacity: 1, duration: 0.35 })
        pulseTrace(t, '.dr-p-lay', '>0.05', 0.4)
      })

      step(2, (t) => {
        t.to('.dr-layout', { opacity: 1, duration: 0.3 })
        t.to('.dr-box-wire', { opacity: 1, duration: 0.35 }, '<0.1')
        pulseTrace(t, '.dr-p-pnt', '>0.05', 0.4)
      })

      step(3, (t) => {
        t.to('.dr-paint', { opacity: 1, duration: 0.3 })
        t.to('.dr-box-fill', { opacity: 1, duration: 0.35 }, '<0.1')
        pulseTrace(t, '.dr-p-cmp', '>0.05', 0.4)
      })

      step(4, (t) => {
        t.to('.dr-comp', { opacity: 1, duration: 0.3 })
        t.to('.dr-frame-ok', { opacity: 1, duration: 0.35 }, '<0.1')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Browser critical rendering path from DOM and CSSOM to layout, paint, and composite"
      designator="U19"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Traces */}
      <Trace d={trace45(146, 72, 206, 118, 'hv')} pulseClassName="dr-p-dom" />
      <Trace d={trace45(146, 166, 206, 134, 'hv')} pulseClassName="dr-p-css" />
      <Trace d="M 314 126 L 346 126" pulseClassName="dr-p-lay" />
      <Trace d={trace45(396, 174, 396, 224)} pulseClassName="dr-p-pnt" />
      <Trace d="M 346 270 L 266 270" pulseClassName="dr-p-cmp" />

      {/* DOM & CSSOM */}
      <g className="dr-parse">
        <IcBox x={28} y={38} w={118} h={68} designator="HTML" label="DOM Tree" sublabel="div, h1, p" />
        <IcBox x={28} y={132} w={118} h={68} designator="CSS" label="CSSOM" sublabel="rules + cascade" />
      </g>

      {/* Render Tree */}
      <g className="dr-render">
        <IcBox x={206} y={80} w={108} h={94} designator="MERGE" label="Render Tree" sublabel="visible only" accent />
      </g>

      {/* Layout */}
      <g className="dr-layout">
        <IcBox x={346} y={80} w={104} h={94} designator="LAYOUT" sunken />
        <g className="dr-box-wire">
          <rect x={358} y={104} width={80} height={18} rx="2" fill="none" stroke="var(--copper-bright)" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x={358} y={128} width={36} height={34} rx="2" fill="none" stroke="var(--copper)" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x={400} y={128} width={38} height={34} rx="2" fill="none" stroke="var(--copper)" strokeWidth="1.2" strokeDasharray="3 2" />
        </g>
      </g>

      {/* Paint */}
      <g className="dr-paint">
        <IcBox x={346} y={224} w={104} h={94} designator="PAINT" sunken />
        <g className="dr-box-fill">
          <rect x={358} y={248} width={80} height={18} rx="2" fill="var(--copper)" opacity="0.7" />
          <rect x={358} y={272} width={36} height={34} rx="2" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.2" />
          <rect x={400} y={272} width={38} height={34} rx="2" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.2" />
        </g>
      </g>

      {/* Composite output */}
      <g className="dr-comp">
        <IcBox x={28} y={224} w={238} h={94} designator="COMPOSITOR (GPU)" accent />
        <text x={147} y={266} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11">
          Layer 0 + Layer 1 -&gt; Display
        </text>
        <g className="dr-frame-ok">
          <rect x={80} y={282} width={134} height={22} rx="2" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
          <text x={147} y={297} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
            60 FPS FRAME READY
          </text>
        </g>
      </g>

      <Via cx={206} cy={126} r={3.5} active />
      <Via cx={346} cy={126} r={3.5} active />
      <Via cx={396} cy={224} r={3.5} active />
      <Via cx={266} cy={270} r={3.5} soldered />
    </PcbStage>
  )
}
