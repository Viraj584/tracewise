import { useRef } from 'react'
import { PcbStage } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Unlabelled data points scatter across a 2D feature plane',
  'Initialize K = 3 centroids at starting probe coordinates',
  'Assignment step links each point to its nearest centroid',
  'Update step moves each centroid to its cluster mean',
  'Clusters converge with clean decision boundaries',
] as const

const C1_PTS = [
  [104, 106], [126, 92], [116, 134], [146, 118], [94, 128],
] as const
const C2_PTS = [
  [330, 96], [358, 112], [344, 138], [376, 104], [322, 126],
] as const
const C3_PTS = [
  [218, 250], [244, 268], [268, 246], [234, 232], [254, 282],
] as const

export default function Clustering({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.km-c1, .km-c2, .km-c3, .km-assign, .km-hull', { opacity: 0 })
      tl.set('.km-c1', { x: 46, y: 42 })
      tl.set('.km-c2', { x: -48, y: 38 })
      tl.set('.km-c3', { x: -34, y: -36 })

      step(0, (t) => {
        t.to('.km-pt', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        t.to('.km-c1, .km-c2, .km-c3', { opacity: 1, stagger: 0.1, duration: 0.35 })
      })

      step(2, (t) => {
        t.to('.km-assign', { opacity: 0.85, duration: 0.4 })
      })

      step(3, (t) => {
        t.to('.km-c1', { x: 0, y: 0, duration: 0.55, ease: 'power2.inOut' })
        t.to('.km-c2', { x: 0, y: 0, duration: 0.55, ease: 'power2.inOut' }, '<')
        t.to('.km-c3', { x: 0, y: 0, duration: 0.55, ease: 'power2.inOut' }, '<')
      })

      step(4, (t) => {
        t.to('.km-hull', { opacity: 1, duration: 0.4 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="K-means clustering assigning 2D points and shifting three centroids to convergence"
      designator="U30"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Coordinate plane */}
      <rect x={44} y={36} width={392} height={284} rx="3" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.2" />
      <text x={54} y={52} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
        feature x2
      </text>
      <text x={426} y={310} textAnchor="end" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
        feature x1
      </text>

      {/* Cluster boundary hulls */}
      <g className="km-hull">
        <circle cx={118} cy={115} r={46} fill="none" stroke="var(--copper)" strokeWidth="1.4" strokeDasharray="5 4" />
        <circle cx={346} cy={115} r={46} fill="none" stroke="var(--tin)" strokeWidth="1.4" strokeDasharray="5 4" />
        <circle cx={244} cy={256} r={46} fill="none" stroke="var(--copper-bright)" strokeWidth="1.4" strokeDasharray="5 4" />
        <text x={118} y={62} textAnchor="middle" fill="var(--copper)" fontFamily="var(--font-mono)" fontSize="8.5">Cluster 1</text>
        <text x={346} y={62} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8.5">Cluster 2</text>
        <text x={244} y={314} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5">Cluster 3</text>
      </g>

      {/* Assignment rays from converged means */}
      <g className="km-assign">
        {C1_PTS.map(([x, y]) => (
          <line key={`a1-${x}-${y}`} x1={x} y1={y} x2={118} y2={115} stroke="var(--copper)" strokeWidth="1" opacity="0.55" />
        ))}
        {C2_PTS.map(([x, y]) => (
          <line key={`a2-${x}-${y}`} x1={x} y1={y} x2={346} y2={115} stroke="var(--tin)" strokeWidth="1" opacity="0.55" />
        ))}
        {C3_PTS.map(([x, y]) => (
          <line key={`a3-${x}-${y}`} x1={x} y1={y} x2={244} y2={256} stroke="var(--copper-bright)" strokeWidth="1" opacity="0.55" />
        ))}
      </g>

      {/* Data points */}
      <g className="km-pt">
        {C1_PTS.map(([x, y]) => (
          <circle key={`p1-${x}-${y}`} cx={x} cy={y} r={4.5} fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.6" />
        ))}
        {C2_PTS.map(([x, y]) => (
          <circle key={`p2-${x}-${y}`} cx={x} cy={y} r={4.5} fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.6" />
        ))}
        {C3_PTS.map(([x, y]) => (
          <circle key={`p3-${x}-${y}`} cx={x} cy={y} r={4.5} fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.6" />
        ))}
      </g>

      {/* Moving Centroids */}
      <g className="km-c1">
        <polygon points="118,107 126,115 118,123 110,115" fill="var(--copper)" stroke="var(--mask)" strokeWidth="1.5" />
      </g>
      <g className="km-c2">
        <polygon points="346,107 354,115 346,123 338,115" fill="var(--tin)" stroke="var(--mask)" strokeWidth="1.5" />
      </g>
      <g className="km-c3">
        <polygon points="244,248 252,256 244,264 236,256" fill="var(--copper-bright)" stroke="var(--mask)" strokeWidth="1.5" />
      </g>
    </PcbStage>
  )
}
