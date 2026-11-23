import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Program Counter (PC = 0x00) places instruction address on the bus',
  'Unified Memory returns opcode LOAD 0x10 into Instruction Register (IR)',
  'Control Unit decodes LOAD 0x10 and increments PC to 0x01',
  'Same shared bus now fetches data value 42 from memory address 0x10',
  'ALU adds 42 to Accumulator (ACC = 42), completing fetch-decode-execute',
] as const

export default function VonNeumann({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.vn-ir-val, .vn-dec, .vn-acc-val, .vn-mem-inst-hi, .vn-mem-data-hi', { opacity: 0 })

      step(0, (t) => {
        pulseTrace(t, '.vn-p-addr', 0, 0.45)
        t.to('.vn-mem-inst-hi', { opacity: 1, duration: 0.3 }, '<0.2')
      })

      step(1, (t) => {
        pulseTrace(t, '.vn-p-data', 0, 0.45)
        t.to('.vn-ir-val', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(2, (t) => {
        t.to('.vn-dec', { opacity: 1, duration: 0.35 })
      })

      step(3, (t) => {
        t.to('.vn-mem-inst-hi', { opacity: 0.2, duration: 0.2 })
        pulseTrace(t, '.vn-p-addr', '<', 0.4)
        t.to('.vn-mem-data-hi', { opacity: 1, duration: 0.25 }, '<0.18')
        pulseTrace(t, '.vn-p-data', '>-0.05', 0.45)
      })

      step(4, (t) => {
        t.to('.vn-acc-val', { opacity: 1, duration: 0.35 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Von Neumann architecture sharing a single address and data bus between CPU and unified memory"
      designator="U48"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* CPU Package */}
      <IcBox x={26} y={36} w={194} h={284} designator="CPU PACKAGE" accent notch />

      {/* Control Unit & Registers */}
      <IcBox x={38} y={64} w={170} h={104} designator="CONTROL UNIT" sunken />
      <text x={50} y={96} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="10">
        PC: 0x00
      </text>
      <text x={50} y={118} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="10">
        IR:
      </text>
      <text className="vn-ir-val" x={74} y={118} fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
        LOAD 0x10
      </text>
      <g className="vn-dec">
        <rect x={48} y={132} width={150} height={24} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1" />
        <text x={123} y={148} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
          DECODE: read [0x10]
        </text>
      </g>

      {/* ALU & ACC */}
      <IcBox x={38} y={192} w={170} h={112} designator="ALU + REGISTERS" sunken />
      <text x={50} y={228} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="10">
        ACC =
      </text>
      <text className="vn-acc-val" x={92} y={230} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="18" fontWeight="700">
        42
      </text>
      <text x={50} y={272} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
        shared bus = bottleneck
      </text>
      <text x={50} y={286} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
        (1 transfer per cycle)
      </text>

      {/* Shared System Bus */}
      <Trace d="M 220 116 L 298 116" pulseClassName="vn-p-addr" width={2.6} />
      <Trace d="M 298 192 L 220 192" pulseClassName="vn-p-data" width={2.6} />
      <Trace d="M 220 264 L 298 264" dim dashed />

      <text x={259} y={106} textAnchor="middle" fill="var(--copper)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
        ADDR -&gt;
      </text>
      <text x={259} y={182} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
        &lt;- DATA
      </text>
      <text x={259} y={254} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8">
        CTRL
      </text>

      {/* Unified Main Memory */}
      <IcBox x={298} y={36} w={156} h={284} designator="UNIFIED RAM" sunken />
      <text x={310} y={68} fill="var(--copper)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
        CODE SEGMENT
      </text>
      <rect x={308} y={76} width={136} height={32} rx="2" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1" />
      <rect className="vn-mem-inst-hi" x={308} y={76} width={136} height={32} rx="2" fill="none" stroke="var(--copper-bright)" strokeWidth="2" />
      <text x={316} y={96} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
        0x00  LOAD 0x10
      </text>
      <rect x={308} y={114} width={136} height={28} rx="2" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1" />
      <text x={316} y={132} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
        0x01  ADD  #1
      </text>

      <line x1={308} y1={164} x2={444} y2={164} stroke="var(--line)" strokeWidth="1" strokeDasharray="3 3" />

      <text x={310} y={186} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="600">
        DATA SEGMENT
      </text>
      <rect x={308} y={196} width={136} height={32} rx="2" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1" />
      <rect className="vn-mem-data-hi" x={308} y={196} width={136} height={32} rx="2" fill="none" stroke="var(--tin)" strokeWidth="2" />
      <text x={316} y={216} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
        0x10  val = 42
      </text>
      <rect x={308} y={234} width={136} height={28} rx="2" fill="var(--mask-raised)" stroke="var(--line-strong)" strokeWidth="1" />
      <text x={316} y={252} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5">
        0x11  val = 07
      </text>

      <Via cx={220} cy={116} r={3.5} active />
      <Via cx={298} cy={116} r={3.5} active />
      <Via cx={220} cy={192} r={3.5} active />
      <Via cx={298} cy={192} r={3.5} active />
    </PcbStage>
  )
}
