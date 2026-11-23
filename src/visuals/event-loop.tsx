import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Synchronous main() runs on the call stack',
  'setTimeout() delegates its timer to Web APIs',
  'Resolved Promise queues a callback in Microtasks',
  'Timer expires and pushes callback to Macrotasks',
  'Call stack empties; event loop drains Microtask first',
  'Event loop next pulls the Macrotask onto the stack',
] as const

export default function EventLoop({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.el-sync, .el-timer, .el-micro-item, .el-macro-item, .el-run-micro, .el-run-macro', {
        opacity: 0,
      })
      tl.set('.el-rotor', { rotation: 0, transformOrigin: '240px 218px' })

      step(0, (t) => {
        t.to('.el-sync', { opacity: 1, duration: 0.35 })
      })

      step(1, (t) => {
        pulseTrace(t, '.el-p-api', 0, 0.5)
        t.to('.el-timer', { opacity: 1, duration: 0.35 }, '<0.25')
      })

      step(2, (t) => {
        pulseTrace(t, '.el-p-micro-in', 0, 0.45)
        t.to('.el-micro-item', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(3, (t) => {
        pulseTrace(t, '.el-p-macro-in', 0, 0.45)
        t.to('.el-timer', { opacity: 0.35, duration: 0.25 }, '<')
        t.to('.el-macro-item', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.el-sync', { opacity: 0.12, duration: 0.25 })
        t.to('.el-rotor', { rotation: 180, duration: 0.55, ease: 'power2.inOut' }, '<')
        pulseTrace(t, '.el-p-micro-out', '<0.1', 0.45)
        t.to('.el-micro-item', { opacity: 0.25, duration: 0.25 }, '<0.2')
        t.to('.el-run-micro', { opacity: 1, duration: 0.3 }, '<0.25')
      })

      step(5, (t) => {
        t.to('.el-run-micro', { opacity: 0.12, duration: 0.25 })
        t.to('.el-rotor', { rotation: 360, duration: 0.55, ease: 'power2.inOut' }, '<')
        pulseTrace(t, '.el-p-macro-out', '<0.1', 0.45)
        t.to('.el-macro-item', { opacity: 0.25, duration: 0.25 }, '<0.2')
        t.to('.el-run-macro', { opacity: 1, duration: 0.3 }, '<0.25')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="JavaScript event loop coordinating call stack, Web APIs, microtask and macrotask queues"
      designator="U03"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Traces */}
      <Trace d={trace45(168, 86, 286, 86)} pulseClassName="el-p-api" />
      <Trace d="M 366 130 L 366 266" pulseClassName="el-p-macro-in" />
      <Trace d={trace45(168, 152, 286, 198, 'hvh')} pulseClassName="el-p-micro-in" />
      <Trace d={trace45(286, 206, 168, 224, 'hvh')} pulseClassName="el-p-micro-out" />
      <Trace d={trace45(286, 290, 168, 260, 'hvh')} pulseClassName="el-p-macro-out" />

      {/* Call Stack */}
      <IcBox x={30} y={40} w={138} h={284} designator="CALL STACK" sunken />
      <g className="el-sync">
        <rect x={40} y={272} width={118} height={38} rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={99} y={295} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10.5">
          main()
        </text>
      </g>
      <g className="el-run-micro">
        <rect x={40} y={222} width={118} height={38} rx="3" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.6" />
        <text x={99} y={240} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          then(cb)
        </text>
        <text x={99} y={253} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          microtask
        </text>
      </g>
      <g className="el-run-macro">
        <rect x={40} y={172} width={118} height={38} rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.6" />
        <text x={99} y={190} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600">
          timer(cb)
        </text>
        <text x={99} y={203} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          macrotask
        </text>
      </g>

      {/* Center Event Loop Rotor */}
      <g>
        <circle cx={230} cy={218} r={24} fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1.2" />
        <g className="el-rotor" style={{ transformOrigin: '230px 218px' }}>
          <path
            d="M 230 198 A 20 20 0 1 1 211 224"
            fill="none"
            stroke="var(--copper-bright)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <polygon points="230,193 236,198 230,203" fill="var(--copper-bright)" />
        </g>
        <text x={230} y={221} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          LOOP
        </text>
      </g>

      {/* Web APIs */}
      <IcBox x={286} y={40} w={164} h={90} designator="WEB APIS" />
      <g className="el-timer">
        <rect x={298} y={64} width={140} height={48} rx="3" fill="var(--mask-sunken)" stroke="var(--copper)" strokeWidth="1.3" />
        <text x={368} y={84} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10">
          setTimeout(0)
        </text>
        <text x={368} y={100} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
          timer ticking...
        </text>
      </g>

      {/* Microtask Queue */}
      <IcBox x={286} y={154} w={164} h={84} designator="MICROTASK Q" accent />
      <text x={442} y={166} textAnchor="end" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5">
        priority 1
      </text>
      <g className="el-micro-item">
        <rect x={298} y={178} width={140} height={44} rx="3" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.3" />
        <text x={368} y={197} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">
          Promise.then
        </text>
        <text x={368} y={212} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          drains completely
        </text>
      </g>

      {/* Macrotask Queue */}
      <IcBox x={286} y={258} w={164} h={66} designator="MACROTASK Q" />
      <text x={442} y={270} textAnchor="end" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
        priority 2
      </text>
      <g className="el-macro-item">
        <rect x={298} y={280} width={140} height={34} rx="3" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={368} y={301} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">
          timer callback
        </text>
      </g>

      <Via cx={168} cy={86} r={3.5} active />
      <Via cx={286} cy={86} r={3.5} active />
      <Via cx={286} cy={206} r={3.5} active />
      <Via cx={286} cy={290} r={3.5} />
    </PcbStage>
  )
}
