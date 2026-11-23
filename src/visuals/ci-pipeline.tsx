import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'git push triggers the CI runner webhook automatically',
  'Build compiles source and verifies zero type errors',
  'Lint and Unit Tests execute in parallel quality gates',
  'Artifact stage signs and pushes immutable container image',
  'Deploy rolls out to production and verifies health checks',
] as const

export default function CiPipeline({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.ci-pad', { scale: 0.2, opacity: 0, transformOrigin: 'center' })
      tl.set('.ci-live', { opacity: 0 })

      step(0, (t) => {
        pulseTrace(t, '.ci-p0', 0, 0.45)
        t.to('.ci-d0', { scale: 1, opacity: 1, duration: 0.25 }, '<0.2')
      })

      step(1, (t) => {
        pulseTrace(t, '.ci-p1', 0, 0.45)
        t.to('.ci-d1', { scale: 1, opacity: 1, duration: 0.25 }, '<0.2')
      })

      step(2, (t) => {
        pulseTrace(t, '.ci-p2a', 0, 0.45)
        pulseTrace(t, '.ci-p2b', 0.06, 0.45)
        t.to('.ci-d2a, .ci-d2b', { scale: 1, opacity: 1, stagger: 0.08, duration: 0.25 }, '<0.22')
      })

      step(3, (t) => {
        pulseTrace(t, '.ci-p3a', 0, 0.4)
        pulseTrace(t, '.ci-p3b', 0.04, 0.4)
        t.to('.ci-d3', { scale: 1, opacity: 1, duration: 0.25 }, '<0.2')
      })

      step(4, (t) => {
        pulseTrace(t, '.ci-p4', 0, 0.45)
        t.to('.ci-d4', { scale: 1, opacity: 1, duration: 0.25 }, '<0.2')
        t.to('.ci-live', { opacity: 1, duration: 0.35 }, '<0.1')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="CI/CD automated pipeline with parallel lint and test gates leading to production deploy"
      designator="U38"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Pipeline copper rails */}
      <Trace d="M 100 166 L 130 166" pulseClassName="ci-p0" />
      <Trace d={trace45(204, 152, 240, 108, 'hv')} pulseClassName="ci-p1" />
      <Trace d={trace45(204, 180, 240, 224, 'hv')} pulseClassName="ci-p2b" />
      <Trace d="M 204 166 L 240 108" pulseClassName="ci-p2a" dim />
      <Trace d={trace45(334, 108, 366, 152, 'hv')} pulseClassName="ci-p3a" />
      <Trace d={trace45(334, 224, 366, 180, 'hv')} pulseClassName="ci-p3b" />
      <Trace d={trace45(408, 200, 408, 266)} pulseClassName="ci-p4" />

      {/* Trigger */}
      <IcBox x={24} y={136} w={76} h={60} designator="GIT" label="push" sublabel="sha 8f2a" sunken />

      {/* Build */}
      <IcBox x={130} y={136} w={74} h={60} designator="01" label="Build" sublabel="tsc + vite" />

      {/* Parallel gates */}
      <IcBox x={240} y={76} w={94} h={64} designator="02A" label="Lint" sublabel="oxlint ok" accent />
      <IcBox x={240} y={192} w={94} h={64} designator="02B" label="Tests" sublabel="142 pass" accent />

      {/* Package */}
      <IcBox x={366} y={136} w={86} h={64} designator="03" label="Image" sublabel="signed OCI" />

      {/* Prod Deploy */}
      <IcBox x={172} y={266} w={280} h={58} designator="04 DEPLOY" sunken accent />
      <text x={244} y={302} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">
        prod rollout
      </text>
      <g className="ci-live">
        <rect x={346} y={282} width={92} height={26} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={392} y={299} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          HEALTHY
        </text>
      </g>

      {/* Soldered stage checkpoint pads */}
      {[
        { cx: 90, cy: 146, cls: 'ci-d0' },
        { cx: 194, cy: 146, cls: 'ci-d1' },
        { cx: 324, cy: 86, cls: 'ci-d2a' },
        { cx: 324, cy: 202, cls: 'ci-d2b' },
        { cx: 442, cy: 146, cls: 'ci-d3' },
        { cx: 184, cy: 278, cls: 'ci-d4' },
      ].map((p) => (
        <g key={p.cls}>
          <Via cx={p.cx} cy={p.cy} r={4} />
          <circle className={`ci-pad ${p.cls}`} cx={p.cx} cy={p.cy} r={3.2} fill="var(--tin)" />
        </g>
      ))}
    </PcbStage>
  )
}
