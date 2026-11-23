import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Threads T1 and T2 run in parallel on separate CPU cores',
  'T1 acquires the Mutex lock and enters the critical section',
  'T2 requests the same lock and blocks in the wait queue',
  'T1 reads cnt = 0, increments, and writes cnt = 1 safely',
  'T1 releases the Mutex; scheduler wakes blocked T2',
  'T2 acquires the lock and increments cnt to 2 without races',
] as const

export default function ConcurrencyThreads({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.ct-lock-t1, .ct-lock-t2, .ct-wait-led, .ct-v1, .ct-v2', { opacity: 0 })
      tl.set('.ct-v0', { opacity: 1 })
      tl.set('.ct-open', { opacity: 1 })

      step(0, (t) => {
        t.to('.ct-core', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.ct-p-t1', 0, 0.45)
        t.to('.ct-open', { opacity: 0, duration: 0.15 }, '<0.25')
        t.to('.ct-lock-t1', { opacity: 1, duration: 0.25 }, '<')
      })

      step(2, (t) => {
        pulseTrace(t, '.ct-p-t2', 0, 0.45)
        t.to('.ct-wait-led', { opacity: 1, duration: 0.25 }, '<0.25')
      })

      step(3, (t) => {
        pulseTrace(t, '.ct-p-mem', 0, 0.45)
        t.to('.ct-v0', { opacity: 0, duration: 0.15 }, '<0.25')
        t.to('.ct-v1', { opacity: 1, duration: 0.25 }, '<')
      })

      step(4, (t) => {
        t.to('.ct-lock-t1', { opacity: 0, duration: 0.25 })
        t.to('.ct-open', { opacity: 1, duration: 0.2 }, '<0.1')
        t.to('.ct-wait-led', { opacity: 0.25, duration: 0.25 }, '<0.15')
      })

      step(5, (t) => {
        t.to('.ct-open, .ct-wait-led', { opacity: 0, duration: 0.15 })
        t.to('.ct-lock-t2', { opacity: 1, duration: 0.25 }, '<')
        pulseTrace(t, '.ct-p-t2', '<', 0.4)
        pulseTrace(t, '.ct-p-mem', '>-0.1', 0.4)
        t.to('.ct-v1', { opacity: 0, duration: 0.15 }, '<0.2')
        t.to('.ct-v2', { opacity: 1, duration: 0.25 }, '<')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Two CPU threads synchronizing access to shared memory with a mutex lock"
      designator="U06"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Cores */}
      <g className="ct-core">
        <IcBox x={36} y={40} w={164} h={66} designator="CORE 0" label="Thread T1" sublabel="cnt++" notch />
        <IcBox x={280} y={40} w={164} h={66} designator="CORE 1" label="Thread T2" sublabel="cnt++" notch />
      </g>

      {/* Blocked wait badge on T2 */}
      <g className="ct-wait-led">
        <rect x={302} y={114} width={120} height={24} rx="3" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.3" />
        <circle cx={314} cy={126} r="3.5" fill="var(--led)" />
        <text x={324} y={130} fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          BLOCKED (wait)
        </text>
      </g>

      {/* Traces into Mutex */}
      <Trace d={trace45(118, 106, 200, 184, 'vh')} pulseClassName="ct-p-t1" />
      <Trace d={trace45(362, 106, 280, 184, 'vh')} pulseClassName="ct-p-t2" />
      <Trace d="M 240 220 L 240 258" pulseClassName="ct-p-mem" />

      {/* Mutex Gate */}
      <IcBox x={166} y={152} w={148} h={68} designator="MUTEX" accent />
      <text className="ct-open" x={240} y={196} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">
        UNLOCKED
      </text>
      <text className="ct-lock-t1" x={240} y={196} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">
        HELD BY T1
      </text>
      <text className="ct-lock-t2" x={240} y={196} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">
        HELD BY T2
      </text>

      {/* Shared Memory Counter */}
      <IcBox x={144} y={258} w={192} h={66} designator="SHARED RAM" sunken />
      <text x={172} y={298} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="12">
        cnt =
      </text>
      <text className="ct-v0" x={236} y={301} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="22" fontWeight="700">
        0
      </text>
      <text className="ct-v1" x={236} y={301} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="22" fontWeight="700">
        1
      </text>
      <text className="ct-v2" x={236} y={301} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="22" fontWeight="700">
        2
      </text>

      <Via cx={118} cy={106} r={4} active />
      <Via cx={362} cy={106} r={4} active />
      <Via cx={240} cy={220} r={4} active />
      <Via cx={240} cy={258} r={4} soldered />
    </PcbStage>
  )
}
