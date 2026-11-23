import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Producers emit burst traffic into a durable FIFO broker queue',
  'Messages J1, J2, J3 buffer safely without overwhelming workers',
  'Worker W1 pulls J1, processes it, and returns ACK (slot freed)',
  'Worker W2 pulls J2 but hits a transient error (NACK)',
  'Broker requeues J2 for retry so no job is lost',
] as const

export default function MessageQueue({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.mq-j1, .mq-j2, .mq-j3, .mq-ack, .mq-nack, .mq-requeue', { opacity: 0 })

      step(0, (t) => {
        pulseTrace(t, '.mq-p-in1', 0, 0.4)
        pulseTrace(t, '.mq-p-in2', 0.12, 0.4)
      })

      step(1, (t) => {
        t.to('.mq-j1, .mq-j2, .mq-j3', { opacity: 1, stagger: 0.12, duration: 0.3 })
      })

      step(2, (t) => {
        pulseTrace(t, '.mq-p-w1', 0, 0.45)
        t.to('.mq-j1', { opacity: 0.22, duration: 0.25 }, '<0.15')
        t.to('.mq-ack', { opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(3, (t) => {
        pulseTrace(t, '.mq-p-w2', 0, 0.45)
        t.to('.mq-j2', { opacity: 0.25, duration: 0.25 }, '<0.15')
        t.to('.mq-nack', { opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(4, (t) => {
        pulseTrace(t, '.mq-p-retry', 0, 0.5)
        t.to('.mq-requeue', { opacity: 1, duration: 0.35 }, '<0.2')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Asynchronous message queue decoupling producers from workers with ACK and NACK retry"
      designator="U26"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Traces */}
      <Trace d={trace45(112, 110, 152, 166, 'hv')} pulseClassName="mq-p-in1" />
      <Trace d={trace45(112, 232, 152, 194, 'hv')} pulseClassName="mq-p-in2" />
      <Trace d={trace45(326, 166, 366, 110, 'hv')} pulseClassName="mq-p-w1" />
      <Trace d={trace45(326, 194, 366, 232, 'hv')} pulseClassName="mq-p-w2" />
      <Trace d="M 408 266 L 408 302 L 240 302 L 240 232" pulseClassName="mq-p-retry" dashed />

      {/* Producers */}
      <IcBox x={26} y={76} w={86} h={68} designator="PUB 1" label="API" sublabel="publish" />
      <IcBox x={26} y={198} w={86} h={68} designator="PUB 2" label="Webhook" sublabel="burst" />

      {/* Broker FIFO Queue */}
      <IcBox x={152} y={128} w={174} h={104} designator="BROKER FIFO" sunken accent />
      <g className="mq-j3">
        <rect x={164} y={162} width={44} height={48} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={186} y={190} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">J3</text>
      </g>
      <g className="mq-j2">
        <rect x={216} y={162} width={44} height={48} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={238} y={190} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600">J2</text>
      </g>
      <g className="mq-j1">
        <rect x={268} y={162} width={44} height={48} rx="2" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.4" />
        <text x={290} y={190} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">J1</text>
      </g>

      {/* Workers */}
      <IcBox x={366} y={76} w={86} h={68} designator="SUB 1" label="Worker 1" />
      <g className="mq-ack">
        <rect x={374} y={150} width={70} height={22} rx="2" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="1.2" />
        <text x={409} y={165} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="700">
          J1 ACK
        </text>
      </g>

      <IcBox x={366} y={198} w={86} h={68} designator="SUB 2" label="Worker 2" />
      <g className="mq-nack">
        <rect x={374} y={272} width={70} height={22} rx="2" fill="var(--mask-sunken)" stroke="var(--led)" strokeWidth="1.2" />
        <text x={409} y={287} textAnchor="middle" fill="var(--led)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="700">
          J2 NACK
        </text>
      </g>

      {/* Requeue label */}
      <g className="mq-requeue">
        <rect x={162} y={288} width={156} height={26} rx="3" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={240} y={305} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          J2 requeued safely
        </text>
      </g>

      <Via cx={152} cy={166} r={3.5} active />
      <Via cx={326} cy={166} r={3.5} active />
      <Via cx={240} cy={232} r={3.5} active />
    </PcbStage>
  )
}
