import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Request 1 (cold) misses Browser and CDN edge caches',
  'Request misses Redis in-memory store and queries Origin DB',
  'Origin DB responds in 45 ms and backfills Redis + CDN',
  'Request 2 arrives from another user at the CDN Edge',
  'CDN Edge serves warm cached response in 12 ms (origin idle)',
] as const

export default function CacheLayers({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.cl-m1, .cl-m2, .cl-m3, .cl-warm, .cl-hit-badge', { opacity: 0 })

      step(0, (t) => {
        pulseTrace(t, '.cl-p-12', 0, 0.4)
        t.to('.cl-m1, .cl-m2', { opacity: 1, stagger: 0.15, duration: 0.25 }, '<0.1')
      })

      step(1, (t) => {
        pulseTrace(t, '.cl-p-23', 0, 0.4)
        t.to('.cl-m3', { opacity: 1, duration: 0.25 }, '<0.1')
        pulseTrace(t, '.cl-p-34', '>-0.05', 0.4)
      })

      step(2, (t) => {
        pulseTrace(t, '.cl-p-back', 0, 0.65)
        t.to('.cl-warm', { opacity: 1, duration: 0.35 }, '<0.25')
      })

      step(3, (t) => {
        t.to('.cl-m1, .cl-m2, .cl-m3', { opacity: 0.15, duration: 0.25 })
        pulseTrace(t, '.cl-p-12', '<0.05', 0.4)
      })

      step(4, (t) => {
        t.to('.cl-hit-badge', { opacity: 1, duration: 0.35 })
      }, 1.1)
    },
  })

  const tiers = [
    { y: 40, name: 'Browser Cache', lat: '0.1 ms', cls: 'cl-m1', des: 'L1' },
    { y: 112, name: 'CDN Edge PoP', lat: '12 ms', cls: 'cl-m2', des: 'L2' },
    { y: 184, name: 'Redis Cluster', lat: '1 ms', cls: 'cl-m3', des: 'L3' },
    { y: 256, name: 'Origin Database', lat: '45 ms', cls: '', des: 'DB' },
  ]

  return (
    <PcbStage
      title="Multi-tier web caching hierarchy from browser and CDN edge to Redis and origin database"
      designator="U24"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Downward miss cascade */}
      <Trace d="M 184 94 L 184 112" pulseClassName="cl-p-12" width={2.4} />
      <Trace d="M 184 166 L 184 184" pulseClassName="cl-p-23" width={2.4} />
      <Trace d="M 184 238 L 184 256" pulseClassName="cl-p-34" width={2.4} />
      {/* Upward backfill trace */}
      <Trace d="M 336 283 L 386 283 L 396 273 L 396 149 L 386 139 L 336 139" pulseClassName="cl-p-back" width={2.2} />

      {tiers.map((tier, idx) => (
        <g key={tier.name}>
          <IcBox
            x={48}
            y={tier.y}
            w={288}
            h={54}
            designator={tier.des}
            sunken={idx === 3}
            accent={idx === 1 || idx === 3}
          />
          <text x={86} y={tier.y + 32} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="600">
            {tier.name}
          </text>
          <text x={324} y={tier.y + 32} textAnchor="end" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10">
            {tier.lat}
          </text>
          {tier.cls && (
            <g className={tier.cls}>
              <rect x={352} y={tier.y + 15} width={54} height={22} rx="2" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1" />
              <text x={379} y={tier.y + 30} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
                MISS
              </text>
            </g>
          )}
        </g>
      ))}

      {/* Warmed state badge */}
      <g className="cl-warm">
        <text x={406} y={214} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5">
          fill
        </text>
        <Via cx={336} cy={139} r={4.5} soldered />
        <Via cx={336} cy={211} r={4.5} soldered />
      </g>

      {/* Fast edge HIT badge */}
      <g className="cl-hit-badge">
        <rect x={346} y={120} width={104} height={36} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.5" />
        <text x={398} y={136} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          EDGE HIT!
        </text>
        <text x={398} y={149} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
          12 ms (cached)
        </text>
      </g>

      <Via cx={184} cy={94} r={3.5} active />
      <Via cx={184} cy={166} r={3.5} active />
      <Via cx={184} cy={238} r={3.5} active />
    </PcbStage>
  )
}
