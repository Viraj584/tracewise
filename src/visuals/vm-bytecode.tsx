import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'IP points to 00: PUSH 4 and pushes 4 onto the operand stack',
  'IP advances to 01: PUSH 6 and pushes 6 above 4',
  'IP fetches 02: MUL, popping both operands into the ALU',
  'ALU multiplies 4 * 6 and pushes 24 onto the stack',
  'IP fetches 03: STORE x, popping 24 into local slot x',
] as const

export default function VmBytecode({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.vm-ip', { y: 0 })
      tl.set('.vm-s4, .vm-s6, .vm-s24, .vm-local-val, .vm-alu-eq', { opacity: 0 })
      tl.set('.vm-s4, .vm-s6, .vm-s24', { y: -10 })

      step(0, (t) => {
        t.to('.vm-ip', { y: 0, duration: 0.25 })
        pulseTrace(t, '.vm-p-stack', '<', 0.45)
        t.to('.vm-s4', { opacity: 1, y: 0, duration: 0.35 }, '<0.2')
      })

      step(1, (t) => {
        t.to('.vm-ip', { y: 38, duration: 0.3 })
        pulseTrace(t, '.vm-p-stack', '<0.1', 0.45)
        t.to('.vm-s6', { opacity: 1, y: 0, duration: 0.35 }, '<0.2')
      })

      step(2, (t) => {
        t.to('.vm-ip', { y: 76, duration: 0.3 })
        t.to('.vm-s4, .vm-s6', { opacity: 0.25, duration: 0.3 }, '<0.15')
        t.to('.vm-alu-eq', { opacity: 1, duration: 0.3 }, '<0.15')
      })

      step(3, (t) => {
        t.to('.vm-s4, .vm-s6', { opacity: 0, duration: 0.2 })
        t.to('.vm-s24', { opacity: 1, y: 0, duration: 0.35 }, '<0.1')
      })

      step(4, (t) => {
        t.to('.vm-ip', { y: 114, duration: 0.3 })
        pulseTrace(t, '.vm-p-local', '<0.1', 0.45)
        t.to('.vm-s24', { opacity: 0.15, duration: 0.25 }, '<0.2')
        t.to('.vm-local-val', { opacity: 1, duration: 0.35 }, '<0.2')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Stack-based virtual machine executing bytecode instructions"
      designator="U07"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Bytecode ROM */}
      <IcBox x={30} y={38} w={164} h={194} designator="BYTECODE" sunken />
      {['00  PUSH 4', '01  PUSH 6', '02  MUL', '03  STORE x'].map((op, i) => (
        <g key={op}>
          <rect
            x={42}
            y={64 + i * 38}
            width={140}
            height={28}
            rx="2"
            fill="var(--mask-raised)"
            stroke="var(--line-strong)"
            strokeWidth="1"
          />
          <text
            x={54}
            y={82 + i * 38}
            fill="var(--silk)"
            fontFamily="var(--font-mono)"
            fontSize="10.5"
          >
            {op}
          </text>
        </g>
      ))}

      {/* Moving IP highlight */}
      <g className="vm-ip">
        <rect
          x={40}
          y={62}
          width={144}
          height={32}
          rx="3"
          fill="none"
          stroke="var(--copper-bright)"
          strokeWidth="1.8"
        />
        <text x={176} y={82} textAnchor="end" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9" fontWeight="700">
          IP
        </text>
      </g>

      {/* Traces */}
      <Trace d={trace45(194, 132, 240, 132)} pulseClassName="vm-p-stack" />
      <Trace d={trace45(360, 186, 396, 260, 'hv')} pulseClassName="vm-p-local" />

      {/* Operand Stack */}
      <IcBox x={240} y={38} w={120} h={194} designator="OP STACK" sunken accent />
      <g className="vm-s4">
        <rect x={252} y={188} width={96} height={32} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.3" />
        <text x={300} y={208} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="600">
          4
        </text>
      </g>
      <g className="vm-s6">
        <rect x={252} y={148} width={96} height={32} rx="2" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.3" />
        <text x={300} y={168} textAnchor="middle" fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="600">
          6
        </text>
      </g>
      <g className="vm-s24">
        <rect x={252} y={188} width={96} height={32} rx="2" fill="var(--mask-raised)" stroke="var(--copper-bright)" strokeWidth="1.6" />
        <text x={300} y={208} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="700">
          24
        </text>
      </g>

      {/* VM ALU */}
      <IcBox x={30} y={258} w={164} h={66} designator="EXEC UNIT" />
      <text className="vm-alu-eq" x={112} y={300} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="600">
        4 * 6 = 24
      </text>

      {/* Locals Table */}
      <IcBox x={240} y={258} w={210} h={66} designator="LOCALS" />
      <text x={258} y={300} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="11">
        slot[0] x =
      </text>
      <text className="vm-local-val" x={352} y={302} fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="16" fontWeight="700">
        24
      </text>

      <Via cx={194} cy={132} r={4} active />
      <Via cx={240} cy={132} r={4} active />
    </PcbStage>
  )
}
