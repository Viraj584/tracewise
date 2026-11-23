import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Pull-up resistors hold shared SDA and SCL bus lines HIGH at idle',
  'Master pulls SDA LOW while SCL is HIGH to signal START',
  'Master clocks 7-bit address 0x48 + Write bit onto the bus',
  'Sensor 0x48 recognizes its address and pulls SDA LOW (ACK)',
  'Master shifts data byte 0xA5 on SCL edges and releases STOP',
] as const

export default function I2cBus({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.i2c-w1, .i2c-w2, .i2c-w3, .i2c-w4, .i2c-ack-hi', { opacity: 0 })

      step(0, (t) => {
        t.to('.i2c-bus', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.i2c-p-sda', 0, 0.45)
        t.to('.i2c-w1', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(2, (t) => {
        pulseTrace(t, '.i2c-p-scl', 0, 0.45)
        t.to('.i2c-w2', { opacity: 1, duration: 0.35 }, '<0.15')
      })

      step(3, (t) => {
        t.to('.i2c-w3, .i2c-ack-hi', { opacity: 1, duration: 0.35 })
      })

      step(4, (t) => {
        pulseTrace(t, '.i2c-p-sda', 0, 0.45)
        t.to('.i2c-w4', { opacity: 1, duration: 0.35 }, '<0.15')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Two-wire I2C serial bus topology and START, address, ACK, data, STOP timing diagram"
      designator="U45"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Top Bus Topology */}
      <g className="i2c-bus">
        <IcBox x={28} y={36} w={106} h={74} designator="MASTER" label="MCU" sublabel="drives SCL" accent />
        <IcBox x={200} y={36} w={106} h={74} designator="SLAVE 1" label="Temp 0x48" sublabel="selected" />
        <IcBox x={346} y={36} w={106} h={74} designator="SLAVE 2" label="OLED 0x3C" sublabel="idle" />
      </g>
      <rect className="i2c-ack-hi" x={200} y={36} width={106} height={74} rx="3" fill="none" stroke="var(--tin)" strokeWidth="2.2" />

      {/* Shared SDA & SCL lines */}
      <Trace d="M 80 132 L 420 132" pulseClassName="i2c-p-sda" width={2.2} />
      <Trace d="M 80 156 L 420 156" pulseClassName="i2c-p-scl" width={2.2} />
      <text x={428} y={136} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600">SDA</text>
      <text x={428} y={160} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="600">SCL</text>

      {/* Vertical drops from chips to bus */}
      {[80, 252, 398].map((x) => (
        <g key={x}>
          <line x1={x} y1={110} x2={x} y2={156} stroke="var(--line-strong)" strokeWidth="1.4" />
          <Via cx={x} cy={132} r={3} active />
          <Via cx={x} cy={156} r={3} />
        </g>
      ))}
      <text x={156} y={125} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
        4.7k pull-ups to 3.3V
      </text>

      {/* Timing Diagram Window */}
      <IcBox x={28} y={182} w={424} h={144} designator="FRAME TIMING" sunken />

      {/* Timing phase frames */}
      <g className="i2c-w1">
        <rect x={42} y={208} width={58} height={96} rx="2" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={71} y={224} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">START</text>
        <path d="M 50 244 L 68 244 L 74 266 L 92 266" fill="none" stroke="var(--copper-bright)" strokeWidth="2" />
        <path d="M 50 282 L 92 282" fill="none" stroke="var(--tin)" strokeWidth="2" />
      </g>

      <g className="i2c-w2">
        <rect x={108} y={208} width={114} height={96} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.2" />
        <text x={165} y={224} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">ADDR 0x48 + W</text>
        <path d="M 116 266 L 130 244 L 154 244 L 166 266 L 190 266 L 200 244 L 214 244" fill="none" stroke="var(--copper-bright)" strokeWidth="2" />
        <path d="M 116 292 L 128 292 L 128 278 L 142 278 L 142 292 L 156 292 L 156 278 L 170 278 L 170 292 L 184 292 L 184 278 L 198 278 L 198 292 L 214 292" fill="none" stroke="var(--tin)" strokeWidth="1.8" />
      </g>

      <g className="i2c-w3">
        <rect x={230} y={208} width={60} height={96} rx="2" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.4" />
        <text x={260} y={224} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">ACK</text>
        <path d="M 238 266 L 282 266" fill="none" stroke="var(--tin)" strokeWidth="2.4" />
        <text x={260} y={294} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">SDA=0</text>
      </g>

      <g className="i2c-w4">
        <rect x={298} y={208} width={140} height={96} rx="2" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={368} y={224} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">DATA 0xA5 + STOP</text>
        <path d="M 306 244 L 324 244 L 330 266 L 352 266 L 358 244 L 384 244 L 392 266 L 412 266 L 420 244 L 430 244" fill="none" stroke="var(--copper-bright)" strokeWidth="2" />
        <path d="M 306 292 L 320 292 L 320 278 L 336 278 L 336 292 L 352 292 L 352 278 L 368 278 L 368 292 L 388 292 L 388 278 L 430 278" fill="none" stroke="var(--tin)" strokeWidth="1.8" />
      </g>
    </PcbStage>
  )
}
