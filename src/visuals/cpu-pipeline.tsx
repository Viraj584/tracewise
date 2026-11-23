import { useRef } from 'react'
import { IcBox, PcbStage, Trace, pulseTrace } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Cycle 1: ADD enters IF (Instruction Fetch) stage',
  'Cycle 2: ADD moves to ID while SUB enters IF simultaneously',
  'Cycle 3: ADD executes in EX, SUB decodes, XOR fetches',
  'Forwarding bypass sends ADD result directly from EX to SUB EX (no stall)',
  'Cycle 5: Pipeline is full — 5 instructions overlap for ~1 IPC throughput',
] as const

const STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'] as const

export default function CpuPipeline({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.cp5-c1, .cp5-c2, .cp5-c3, .cp5-fwd, .cp5-c5', { opacity: 0 })

      step(0, (t) => {
        t.to('.cp5-c1', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        t.to('.cp5-c2', { opacity: 1, stagger: 0.08, duration: 0.3 })
      })

      step(2, (t) => {
        t.to('.cp5-c3', { opacity: 1, stagger: 0.08, duration: 0.3 })
      })

      step(3, (t) => {
        pulseTrace(t, '.cp5-p-fwd', 0, 0.5)
        t.to('.cp5-fwd', { opacity: 1, duration: 0.35 }, '<0.18')
      })

      step(4, (t) => {
        t.to('.cp5-c5', { opacity: 1, stagger: 0.06, duration: 0.3 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Five-stage RISC CPU pipeline overlapping IF, ID, EX, MEM, and WB with EX-to-EX forwarding"
      designator="U46"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Top 5 Stage Hardware Blocks */}
      {STAGES.map((st, i) => (
        <g key={st}>
          <IcBox
            x={30 + i * 86}
            y={34}
            w={74}
            h={44}
            label={st}
            accent={st === 'EX'}
            sunken={st === 'MEM'}
          />
          {i < 4 && (
            <line x1={104 + i * 86} y1={56} x2={116 + i * 86} y2={56} stroke="var(--copper)" strokeWidth="2" />
          )}
        </g>
      ))}

      {/* Forwarding bypass trace */}
      <Trace d="M 276 78 L 276 98 L 202 98 L 202 78" pulseClassName="cp5-p-fwd" width={2.2} />
      <g className="cp5-fwd">
        <rect x={174} y={89} width={132} height={18} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1" />
        <text x={240} y={101} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8" fontWeight="700">
          EX-&gt;EX FORWARD
        </text>
      </g>

      {/* Pipeline Cycle Matrix */}
      <IcBox x={28} y={118} w={424} h={206} designator="CLOCK CYCLES (T1 .. T5)" sunken />

      {/* Column headers */}
      {['T1', 'T2', 'T3', 'T4', 'T5'].map((tLbl, col) => (
        <text
          key={tLbl}
          x={148 + col * 64}
          y={144}
          textAnchor="middle"
          fill="var(--silk-dim)"
          fontFamily="var(--font-mono)"
          fontSize="9.5"
        >
          {tLbl}
        </text>
      ))}

      {/* Instruction Rows */}
      {[
        { name: 'I1 ADD', y: 158 },
        { name: 'I2 SUB', y: 196 },
        { name: 'I3 XOR', y: 234 },
        { name: 'I4 LD', y: 272 },
      ].map((inst) => (
        <text
          key={inst.name}
          x={40}
          y={inst.y + 18}
          fill="var(--silk)"
          fontFamily="var(--font-mono)"
          fontSize="10"
          fontWeight="600"
        >
          {inst.name}
        </text>
      ))}

      {/* Cycle 1 */}
      <PipeCell x={122} y={158} label="IF" cls="cp5-c1" />

      {/* Cycle 2 */}
      <PipeCell x={186} y={158} label="ID" cls="cp5-c2" />
      <PipeCell x={122} y={196} label="IF" cls="cp5-c2" />

      {/* Cycle 3 */}
      <PipeCell x={250} y={158} label="EX" cls="cp5-c3" accent />
      <PipeCell x={186} y={196} label="ID" cls="cp5-c3" />
      <PipeCell x={122} y={234} label="IF" cls="cp5-c3" />

      {/* Cycle 4 & 5 full steady-state */}
      <PipeCell x={314} y={158} label="MEM" cls="cp5-c5" />
      <PipeCell x={378} y={158} label="WB" cls="cp5-c5" done />
      <PipeCell x={250} y={196} label="EX" cls="cp5-c5" accent />
      <PipeCell x={314} y={196} label="MEM" cls="cp5-c5" />
      <PipeCell x={378} y={196} label="WB" cls="cp5-c5" done />
      <PipeCell x={186} y={234} label="ID" cls="cp5-c5" />
      <PipeCell x={250} y={234} label="EX" cls="cp5-c5" accent />
      <PipeCell x={314} y={234} label="MEM" cls="cp5-c5" />
      <PipeCell x={122} y={272} label="IF" cls="cp5-c5" />
      <PipeCell x={186} y={272} label="ID" cls="cp5-c5" />
      <PipeCell x={250} y={272} label="EX" cls="cp5-c5" accent />
    </PcbStage>
  )
}

function PipeCell({
  x,
  y,
  label,
  cls,
  accent = false,
  done = false,
}: {
  x: number
  y: number
  label: string
  cls: string
  accent?: boolean
  done?: boolean
}) {
  return (
    <g className={cls}>
      <rect
        x={x}
        y={y}
        width={52}
        height={26}
        rx="2"
        fill="var(--mask-raised)"
        stroke={done ? 'var(--tin)' : accent ? 'var(--copper-bright)' : 'var(--copper)'}
        strokeWidth={done || accent ? 1.5 : 1.1}
      />
      <text
        x={x + 26}
        y={y + 17}
        textAnchor="middle"
        fill={done ? 'var(--tin)' : accent ? 'var(--copper-bright)' : 'var(--silk)'}
        fontFamily="var(--font-mono)"
        fontSize="9.5"
        fontWeight="700"
      >
        {label}
      </text>
    </g>
  )
}
