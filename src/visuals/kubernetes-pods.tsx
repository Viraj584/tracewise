import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Deployment specifies desired state: replicas = 3 across worker nodes',
  'Pod P2 on Node A crashes (OOMKilled LED alert)',
  'Control Plane reconciliation loop detects actual (2) != desired (3)',
  'Scheduler places fresh replacement Pod P2\' on Node B',
  'Service updates endpoints; traffic routes to all 3 healthy pods',
] as const

export default function KubernetesPods({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.k8-crash, .k8-diff, .k8-p2new, .k8-ok', { opacity: 0 })
      tl.set('.k8-p2', { opacity: 1 })

      step(0, (t) => {
        t.to('.k8-cp', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        t.to('.k8-p2', { opacity: 0.25, duration: 0.3 })
        t.to('.k8-crash', { opacity: 1, duration: 0.3 }, '<')
      })

      step(2, (t) => {
        pulseTrace(t, '.k8-p-watch', 0, 0.45)
        t.to('.k8-diff', { opacity: 1, duration: 0.3 }, '<0.18')
      })

      step(3, (t) => {
        pulseTrace(t, '.k8-p-sched', 0, 0.5)
        t.to('.k8-p2new', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.k8-diff', { opacity: 0, duration: 0.2 })
        t.to('.k8-ok', { opacity: 1, duration: 0.35 }, '<0.1')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Kubernetes control plane reconciling a crashed pod by scheduling a replacement on another node"
      designator="U39"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Control plane */}
      <g className="k8-cp">
        <IcBox x={56} y={32} w={368} h={66} designator="CONTROL PLANE" sunken accent />
        <text x={74} y={64} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">
          API + Scheduler
        </text>
        <text x={74} y={82} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
          spec.replicas = 3
        </text>

        <g className="k8-diff">
          <rect x={256} y={50} width={154} height={32} rx="2" fill="var(--mask-raised)" stroke="var(--led)" strokeWidth="1.3" />
          <text x={333} y={70} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
            DRIFT: 2 / 3 ready
          </text>
        </g>

        <g className="k8-ok">
          <rect x={256} y={50} width={154} height={32} rx="2" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.3" />
          <text x={333} y={70} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
            SYNCED: 3 / 3 ready
          </text>
        </g>
      </g>

      {/* Control traces */}
      <Trace d={trace45(132, 166, 132, 98)} pulseClassName="k8-p-watch" />
      <Trace d={trace45(348, 98, 348, 166)} pulseClassName="k8-p-sched" />

      {/* Node A */}
      <IcBox x={30} y={142} w={196} h={178} designator="WORKER NODE A" />
      <rect x={44} y={172} width={76} height={64} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.3" />
      <text x={82} y={200} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="600">Pod P1</text>
      <text x={82} y={218} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8.5">Running</text>

      <g className="k8-p2">
        <rect x={134} y={172} width={76} height={64} rx="3" fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1.3" />
        <text x={172} y={200} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="600">Pod P2</text>
        <text x={172} y={218} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">Running</text>
      </g>
      <g className="k8-crash">
        <rect x={134} y={172} width={76} height={64} rx="3" fill="none" stroke="var(--led)" strokeWidth="1.6" strokeDasharray="4 3" />
        <circle cx={198} cy={184} r="4" fill="var(--led)" />
        <text x={172} y={258} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="700">
          OOMKilled
        </text>
      </g>

      {/* Node B */}
      <IcBox x={254} y={142} w={196} h={178} designator="WORKER NODE B" />
      <rect x={268} y={172} width={76} height={64} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.3" />
      <text x={306} y={200} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="600">Pod P3</text>
      <text x={306} y={218} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8.5">Running</text>

      <g className="k8-p2new">
        <rect x={358} y={172} width={76} height={64} rx="3" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.6" />
        <text x={396} y={200} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">Pod P2&apos;</text>
        <text x={396} y={218} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8.5">Scheduled</text>
      </g>

      <Via cx={132} cy={98} r={3.5} active />
      <Via cx={348} cy={98} r={3.5} active />
      <Via cx={348} cy={142} r={3.5} soldered />
    </PcbStage>
  )
}
