import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Ready queue holds P1, P2, and P3 waiting for CPU time',
  'Dispatcher loads P1 onto the CPU for its 4 ms quantum',
  'Timer interrupt preempts P1 and saves its registers to Ready',
  'P2 runs, then issues a disk read and moves to Blocked',
  'CPU switches to P3 so cycles are never wasted on I/O wait',
  'Disk IRQ completes; P2 wakes and re-enters the Ready queue',
] as const

export default function ProcessScheduler({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.ps-cpu-p1, .ps-cpu-p2, .ps-cpu-p3, .ps-blk-p2, .ps-irq, .ps-r-p1-back, .ps-r-p2-back', {
        opacity: 0,
      })
      tl.set('.ps-r-p1, .ps-r-p2, .ps-r-p3', { opacity: 1 })
      tl.set('.ps-bar', { scaleX: 0, transformOrigin: 'left center' })

      step(0, (t) => {
        t.to('.ps-r-p1, .ps-r-p2, .ps-r-p3', { opacity: 1, duration: 0.25 })
      })

      step(1, (t) => {
        pulseTrace(t, '.ps-p-disp', 0, 0.4)
        t.to('.ps-r-p1', { opacity: 0.2, duration: 0.25 }, '<0.15')
        t.to('.ps-cpu-p1', { opacity: 1, duration: 0.25 }, '<0.15')
        t.to('.ps-bar', { scaleX: 1, duration: 0.45 }, '<0.1')
      })

      step(2, (t) => {
        pulseTrace(t, '.ps-p-preempt', 0, 0.45)
        t.to('.ps-cpu-p1', { opacity: 0, duration: 0.2 }, '<0.15')
        t.to('.ps-bar', { scaleX: 0, duration: 0.15 }, '<')
        t.to('.ps-r-p1-back', { opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(3, (t) => {
        pulseTrace(t, '.ps-p-disp', 0, 0.35)
        t.to('.ps-r-p2', { opacity: 0.2, duration: 0.2 }, '<0.1')
        t.to('.ps-cpu-p2', { opacity: 1, duration: 0.25 }, '<0.1')
        t.to('.ps-bar', { scaleX: 0.45, duration: 0.25 }, '<0.1')
        pulseTrace(t, '.ps-p-io', '>0.05', 0.4)
        t.to('.ps-cpu-p2', { opacity: 0, duration: 0.2 }, '<0.15')
        t.to('.ps-blk-p2', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(4, (t) => {
        pulseTrace(t, '.ps-p-disp', 0, 0.35)
        t.to('.ps-r-p3', { opacity: 0.2, duration: 0.2 }, '<0.1')
        t.to('.ps-cpu-p3', { opacity: 1, duration: 0.25 }, '<0.1')
        t.to('.ps-bar', { scaleX: 0.85, duration: 0.4 }, '<0.1')
      })

      step(5, (t) => {
        t.to('.ps-irq', { opacity: 1, duration: 0.25 })
        pulseTrace(t, '.ps-p-wake', '<0.05', 0.5)
        t.to('.ps-blk-p2', { opacity: 0.2, duration: 0.25 }, '<0.2')
        t.to('.ps-r-p2-back', { opacity: 1, duration: 0.3 }, '<0.2')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Operating system preemptive process scheduler cycling tasks across Ready, Running, and Blocked"
      designator="U13"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Scheduling traces */}
      <Trace d="M 140 162 L 184 162" pulseClassName="ps-p-disp" />
      <Trace d="M 244 106 L 244 64 L 94 64 L 94 94" pulseClassName="ps-p-preempt" />
      <Trace d="M 304 162 L 348 162" pulseClassName="ps-p-io" />
      <Trace d={trace45(398, 224, 94, 294, 'vh')} pulseClassName="ps-p-wake" />

      {/* Ready Queue */}
      <IcBox x={30} y={94} w={110} h={172} designator="READY Q" sunken />
      <g className="ps-r-p1">
        <rect x={42} y={118} width={86} height={26} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={85} y={135} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">P1 (web)</text>
      </g>
      <g className="ps-r-p2">
        <rect x={42} y={152} width={86} height={26} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={85} y={169} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">P2 (disk)</text>
      </g>
      <g className="ps-r-p3">
        <rect x={42} y={186} width={86} height={26} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={85} y={203} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">P3 (calc)</text>
      </g>
      <g className="ps-r-p1-back">
        <rect x={42} y={220} width={40} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.1" />
        <text x={62} y={236} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5">P1</text>
      </g>
      <g className="ps-r-p2-back">
        <rect x={88} y={220} width={40} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.1" />
        <text x={108} y={236} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5">P2</text>
      </g>

      {/* CPU Core */}
      <IcBox x={184} y={106} w={120} h={114} designator="CPU CORE" accent notch />
      <text className="ps-cpu-p1" x={244} y={158} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700">
        P1 RUN
      </text>
      <text className="ps-cpu-p2" x={244} y={158} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700">
        P2 RUN
      </text>
      <text className="ps-cpu-p3" x={244} y={158} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700">
        P3 RUN
      </text>

      {/* Quantum progress meter */}
      <text x={196} y={190} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
        quantum 4ms
      </text>
      <rect x={196} y={196} width={96} height={8} rx="2" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1" />
      <rect className="ps-bar" x={197} y={197} width={94} height={6} rx="1" fill="var(--copper-bright)" />

      {/* Blocked I/O tray */}
      <IcBox x={348} y={106} w={104} h={118} designator="I/O WAIT" sunken />
      <g className="ps-blk-p2">
        <rect x={360} y={142} width={80} height={34} rx="2" fill="var(--mask-raised)" stroke="var(--led)" strokeWidth="1.3" />
        <text x={400} y={158} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">P2</text>
        <text x={400} y={170} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="8">disk wait</text>
      </g>
      <g className="ps-irq">
        <rect x={360} y={186} width={80} height={24} rx="2" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={400} y={202} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600">
          IRQ DONE
        </text>
      </g>

      {/* Trace legend labels */}
      <text x={170} y={56} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
        preempt (timer IRQ)
      </text>
      <text x={246} y={310} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
        wake on I/O complete
      </text>

      <Via cx={140} cy={162} r={3.5} active />
      <Via cx={304} cy={162} r={3.5} active />
      <Via cx={94} cy={266} r={3.5} />
    </PcbStage>
  )
}
