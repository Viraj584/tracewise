import { useRef } from 'react'
import { PcbStage } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Parameter theta starts high on the loss curve L(theta)',
  'Compute steep negative gradient and take a large step downhill',
  'Next iteration sees gentler slope; step size shrinks naturally',
  'Parameter nears the valley with tiny gradient updates',
  'Gradient reaches 0 at local minimum theta* (converged)',
] as const

export default function GradientDescent({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.gd-ball', { x: 0, y: 0 })
      tl.set('.gd-tan', { opacity: 0 })
      tl.set('.gd-s1, .gd-s2, .gd-s3, .gd-conv', { opacity: 0 })

      step(0, (t) => {
        t.to('.gd-tan-0', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        t.to('.gd-tan-0', { opacity: 0.2, duration: 0.2 })
        t.to('.gd-ball', { x: 62, y: 112, duration: 0.5, ease: 'power2.inOut' }, '<')
        t.to('.gd-s1, .gd-tan-1', { opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(2, (t) => {
        t.to('.gd-tan-1', { opacity: 0.2, duration: 0.2 })
        t.to('.gd-ball', { x: 108, y: 162, duration: 0.45, ease: 'power2.inOut' }, '<')
        t.to('.gd-s2, .gd-tan-2', { opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(3, (t) => {
        t.to('.gd-tan-2', { opacity: 0.2, duration: 0.2 })
        t.to('.gd-ball', { x: 142, y: 184, duration: 0.4, ease: 'power2.inOut' }, '<')
        t.to('.gd-s3', { opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.gd-ball', { x: 160, y: 188, duration: 0.35, ease: 'power2.out' })
        t.to('.gd-conv', { opacity: 1, duration: 0.35 }, '<0.15')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Gradient descent stepping down a convex loss function curve toward the minimum"
      designator="U28"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Plot axes */}
      <line x1={62} y1={42} x2={62} y2={294} stroke="var(--line-strong)" strokeWidth="1.5" />
      <line x1={62} y1={294} x2={440} y2={294} stroke="var(--line-strong)" strokeWidth="1.5" />
      <text x={52} y={52} textAnchor="end" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
        L(w)
      </text>
      <text x={436} y={312} textAnchor="end" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
        parameter w
      </text>

      {/* Calibrated grid lines */}
      {[100, 160, 220].map((y) => (
        <line key={y} x1={62} y1={y} x2={436} y2={y} stroke="var(--line)" strokeWidth="1" strokeDasharray="3 4" />
      ))}

      {/* Convex Loss Parabola: vertex at (260, 256) */}
      <path
        d="M 86 50 Q 260 462 434 50"
        fill="none"
        stroke="var(--copper)"
        strokeWidth="2.4"
      />

      {/* Minimum target crosshair */}
      <line x1={260} y1={256} x2={260} y2={294} stroke="var(--tin)" strokeWidth="1.2" strokeDasharray="3 3" />
      <text x={260} y={310} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
        w* (min)
      </text>

      {/* Tangent slope lines */}
      <line className="gd-tan gd-tan-0" x1={82} y1={32} x2={132} y2={136} stroke="var(--copper-bright)" strokeWidth="1.4" strokeDasharray="4 3" />
      <line className="gd-tan gd-tan-1" x1={132} y1={142} x2={196} y2={218} stroke="var(--copper-bright)" strokeWidth="1.4" strokeDasharray="4 3" />
      <line className="gd-tan gd-tan-2" x1={174} y1={212} x2={244} y2={246} stroke="var(--copper-bright)" strokeWidth="1.4" strokeDasharray="4 3" />

      {/* Ghost breadcrumb dots */}
      <circle cx={100} cy={68} r={4} fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1.2" />
      <circle className="gd-s1" cx={162} cy={180} r={4} fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1.2" />
      <circle className="gd-s2" cx={208} cy={230} r={4} fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1.2" />
      <circle className="gd-s3" cx={242} cy={252} r={4} fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1.2" />

      {/* Moving parameter marker (starts at 100, 68) */}
      <g className="gd-ball">
        <circle cx={100} cy={68} r={9} fill="var(--copper-bright)" stroke="var(--mask)" strokeWidth="2" />
      </g>

      {/* Formula & convergence readout */}
      <rect x={288} y={40} width={154} height={46} rx="3" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.2" />
      <text x={365} y={60} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
        w := w - a * dL/dw
      </text>
      <text x={365} y={76} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
        learning rate a = 0.15
      </text>

      <g className="gd-conv">
        <rect x={294} y={214} width={136} height={32} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={362} y={234} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          dL/dw = 0 (DONE)
        </text>
      </g>
    </PcbStage>
  )
}
