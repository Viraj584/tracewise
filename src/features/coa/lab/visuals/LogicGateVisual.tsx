import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import { logicResult } from '../arithmetic'
import type { Inputs, Step } from '../model'
import { BoardSurface, PadBadge, PcbSvg } from './pcbPrimitives'
import { trace45 } from './helpers'

interface LogicGateVisualProps {
  inputs: Inputs
  steps: Step[]
  position: number
  onToggleInput: (key: 'A' | 'B' | 'Cin') => void
}

function Wire({
  d,
  high,
  active = true,
  reduced,
}: {
  d: string
  high: boolean
  active?: boolean
  reduced: boolean
}) {
  const lit = active && high
  return (
    <g>
      {lit && (
        <path
          d={d}
          fill="none"
          stroke="var(--copper-bright)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.22"
        />
      )}
      <motion.path
        d={d}
        fill="none"
        stroke={lit ? 'var(--copper-bright)' : 'var(--line-strong)'}
        strokeWidth={lit ? 2.6 : 1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ opacity: active ? (high ? 1 : 0.72) : 0.35 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      />
    </g>
  )
}

function InputPad({
  x,
  y,
  label,
  value,
}: {
  x: number
  y: number
  label: string
  value: number
}) {
  const high = value === 1
  return (
    <g>
      <rect
        x={x - 36}
        y={y - 16}
        width="56"
        height="32"
        rx="3"
        fill="var(--chip)"
        stroke={high ? 'var(--copper-bright)' : 'var(--line-strong)'}
        strokeWidth={high ? 1.8 : 1.2}
      />
      <text
        x={x - 18}
        y={y + 4}
        textAnchor="middle"
        fill="var(--silk-dim)"
        fontFamily="var(--font-mono)"
        fontSize="11"
        fontWeight="600"
      >
        {label}
      </text>
      <circle
        cx={x + 6}
        cy={y}
        r="9"
        fill={high ? 'var(--copper)' : 'var(--mask-sunken)'}
        stroke={high ? 'var(--copper-bright)' : 'var(--line-strong)'}
        strokeWidth="1.4"
      />
      <text
        x={x + 6}
        y={y + 4}
        textAnchor="middle"
        fill={high ? 'var(--mask-sunken)' : 'var(--silk-dim)'}
        fontFamily="var(--font-mono)"
        fontSize="11"
        fontWeight="700"
      >
        {value}
      </text>
    </g>
  )
}

function OutputPad({
  x,
  y,
  label,
  value,
  ready,
}: {
  x: number
  y: number
  label: string
  value: number
  ready: boolean
}) {
  const high = ready && value === 1
  return (
    <g>
      <rect
        x={x}
        y={y - 17}
        width="76"
        height="34"
        rx="3"
        fill="var(--chip)"
        stroke={high ? 'var(--tin)' : ready ? 'var(--line-strong)' : 'var(--line)'}
        strokeWidth={high ? 1.8 : 1.2}
      />
      <circle
        cx={x + 17}
        cy={y}
        r="8.5"
        fill={high ? 'var(--tin)' : 'var(--mask-sunken)'}
        stroke={high ? 'var(--tin)' : 'var(--line-strong)'}
        strokeWidth="1.5"
      />
      <text
        x={x + 17}
        y={y + 4}
        textAnchor="middle"
        fill={high ? 'var(--mask-sunken)' : 'var(--silk-dim)'}
        fontFamily="var(--font-mono)"
        fontSize="11"
        fontWeight="700"
      >
        {ready ? value : '?'}
      </text>
      <text
        x={x + 51}
        y={y + 4}
        textAnchor="middle"
        fill={high ? 'var(--tin)' : 'var(--silk)'}
        fontFamily="var(--font-mono)"
        fontSize="10.5"
        fontWeight="600"
      >
        {label}
      </text>
    </g>
  )
}

function JunctionDot({ cx, cy, high }: { cx: number; cy: number; high: boolean }) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r="3.5"
      fill={high ? 'var(--copper-bright)' : 'var(--line-strong)'}
      stroke="var(--mask-sunken)"
      strokeWidth="1"
    />
  )
}

/**
 * IEEE 91-1984 distinctive-shape logic gate symbols centered at (cx, cy).
 * Local bounding width ~ 68px (x: -34..+34), height ~ 48px (y: -24..+24).
 */
function GateSymbol({
  type,
  cx,
  cy,
  scale = 1,
  outputHigh,
  label,
}: {
  type: 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR'
  cx: number
  cy: number
  scale?: number
  outputHigh: boolean
  label?: string
}) {
  const stroke = outputHigh ? 'var(--copper-bright)' : 'var(--silk)'
  const bubble = type === 'NOT' || type === 'NAND' || type === 'NOR'

  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {(type === 'AND' || type === 'NAND') && (
        <path
          d="M -30 -22 L 2 -22 A 22 22 0 0 1 2 22 L -30 22 Z"
          fill="var(--chip)"
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {(type === 'OR' || type === 'NOR' || type === 'XOR') && (
        <>
          {type === 'XOR' && (
            <path
              d="M -36 -22 Q -22 0 -36 22"
              fill="none"
              stroke={stroke}
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
          <path
            d="M -29 -22 Q -15 0 -29 22 L -6 22 Q 16 22 30 0 Q 16 -22 -6 -22 Z"
            fill="var(--chip)"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </>
      )}

      {type === 'NOT' && (
        <path
          d="M -28 -22 L 22 0 L -28 22 Z"
          fill="var(--chip)"
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {bubble && (
        <circle
          cx={type === 'NOT' ? 28 : type === 'NAND' ? 30 : 36}
          cy="0"
          r="5.5"
          fill="var(--chip)"
          stroke={stroke}
          strokeWidth="2"
        />
      )}

      <text
        x={type === 'NOT' ? -10 : -3}
        y="4"
        textAnchor="middle"
        fill={outputHigh ? 'var(--copper-bright)' : 'var(--chip-ink)'}
        fontFamily="var(--font-mono)"
        fontSize="9.5"
        fontWeight="700"
      >
        {label ?? type}
      </text>
    </g>
  )
}

export function LogicGateVisual({
  inputs,
  steps,
  position,
  onToggleInput,
}: LogicGateVisualProps) {
  const reduced = Boolean(useReducedMotion())
  const gate = inputs.gate
  const a = Number(inputs.A) || 0
  const b = Number(inputs.B) || 0
  const cin = Number(inputs.Cin) || 0
  const res = logicResult(gate, a, b, cin)

  const isAdder = gate === 'Half adder' || gate === 'Full adder'
  const stageMidReady = isAdder ? position >= 1 : position >= 1
  const stageOutReady = position >= steps.length - 1

  const p = a ^ b
  const g = a & b
  const pAndCin = p & cin
  const sum = res.Sum ?? 0
  const carry = res.Carry ?? 0
  const singleOut = res.Output ?? 0

  // Truth table data
  const keys = gate === 'NOT' ? (['A'] as const) : gate === 'Full adder' ? (['A', 'B', 'Cin'] as const) : (['A', 'B'] as const)
  const outKeys = Object.keys(logicResult(gate, 0, 0, 0))
  const rows = Array.from({ length: 2 ** keys.length }, (_, i) =>
    [...i.toString(2).padStart(keys.length, '0')].map(Number),
  )

  return (
    <BoardSurface
      designator="U6 LOGIC"
      subtitle={`${gate} schematic with live copper signal routing`}
      status={
        <>
          <PadBadge tone="copper">High = 1 (copper)</PadBadge>
          <PadBadge tone="neutral">Low = 0 (dim)</PadBadge>
        </>
      }
    >
      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr] xl:items-start">
        {/* Schematic SVG + DIP input toggles */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2 rounded-[4px] border border-line bg-mask-sunken/80 px-3 py-2">
            <span className="font-body text-xs text-silk-dim">Input switches:</span>
            {keys.map((k) => {
              const high = Number(inputs[k]) === 1
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={high}
                  onClick={() => onToggleInput(k)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1 font-mono text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright',
                    high
                      ? 'border-copper-bright bg-copper/20 text-copper-bright'
                      : 'border-line-strong bg-chip text-silk-dim hover:border-copper',
                  )}
                >
                  <span>{k}</span>
                  <span
                    className={cn(
                      'inline-flex size-4 items-center justify-center rounded-full text-[10px]',
                      high ? 'bg-copper text-mask-sunken' : 'bg-mask-sunken text-silk-dim',
                    )}
                  >
                    {high ? '1' : '0'}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="overflow-hidden rounded-[4px] border border-line-strong bg-mask-sunken">
          {gate === 'Full adder' ? (
            <PcbSvg
              viewBox="0 0 580 280"
              title={`Full adder logic schematic with A=${a}, B=${b}, Cin=${cin}, Sum=${sum}, Carry=${carry}`}
            >
              {/* Input wires to XOR1 (215, 76) and AND1 (215, 178) */}
              <Wire d="M 78 62 L 188 62" high={a === 1} reduced={reduced} />
              <Wire d={trace45(116, 62, 185, 164, 'vh', 8)} high={a === 1} reduced={reduced} />
              <JunctionDot cx={116} cy={62} high={a === 1} />

              <Wire d="M 78 90 L 188 90" high={b === 1} reduced={reduced} />
              <Wire d={trace45(140, 90, 185, 192, 'vh', 8)} high={b === 1} reduced={reduced} />
              <JunctionDot cx={140} cy={90} high={b === 1} />

              {/* Cin wire to XOR2 (375, 92) and AND2 (375, 178) */}
              <Wire d={trace45(78, 232, 348, 106, 'hv', 12)} high={cin === 1} reduced={reduced} />
              <Wire d={trace45(286, 232, 345, 192, 'hv', 10)} high={cin === 1} reduced={reduced} />
              <JunctionDot cx={286} cy={232} high={cin === 1} />

              {/* P = A ^ B wire from XOR1 (245, 76) to XOR2 (348, 78) and AND2 (345, 164) */}
              <Wire d="M 245 76 L 348 76" high={p === 1} active={stageMidReady} reduced={reduced} />
              <Wire d={trace45(274, 76, 345, 164, 'vh', 10)} high={p === 1} active={stageMidReady} reduced={reduced} />
              <JunctionDot cx={274} cy={76} high={stageMidReady && p === 1} />
              <text
                x="284"
                y="66"
                fill={stageMidReady && p === 1 ? 'var(--copper-bright)' : 'var(--silk-dim)'}
                fontFamily="var(--font-mono)"
                fontSize="9.5"
                fontWeight="600"
              >
                P={stageMidReady ? p : '?'}
              </text>

              {/* G = A & B wire from AND1 (240, 178) to OR (460, 206) */}
              <Wire d={trace45(240, 178, 434, 212, 'vh', 10)} high={g === 1} active={stageMidReady} reduced={reduced} />
              <text
                x="252"
                y="214"
                fill={stageMidReady && g === 1 ? 'var(--copper-bright)' : 'var(--silk-dim)'}
                fontFamily="var(--font-mono)"
                fontSize="9.5"
                fontWeight="600"
              >
                G={stageMidReady ? g : '?'}
              </text>

              {/* P & Cin wire from AND2 (400, 178) to OR (434, 186) */}
              <Wire d={trace45(400, 178, 434, 186, 'hv', 6)} high={pAndCin === 1} active={stageOutReady} reduced={reduced} />

              {/* Outputs: Sum & Carry */}
              <Wire d="M 405 92 L 494 92" high={sum === 1} active={stageOutReady} reduced={reduced} />
              <Wire d="M 488 198 L 494 198" high={carry === 1} active={stageOutReady} reduced={reduced} />

              {/* Gate symbols */}
              <GateSymbol type="XOR" cx={215} cy={76} scale={0.92} outputHigh={stageMidReady && p === 1} label="XOR1" />
              <GateSymbol type="AND" cx={215} cy={178} scale={0.92} outputHigh={stageMidReady && g === 1} label="AND1" />
              <GateSymbol type="XOR" cx={375} cy={92} scale={0.92} outputHigh={stageOutReady && sum === 1} label="XOR2" />
              <GateSymbol type="AND" cx={375} cy={178} scale={0.92} outputHigh={stageOutReady && pAndCin === 1} label="AND2" />
              <GateSymbol type="OR" cx={460} cy={198} scale={0.9} outputHigh={stageOutReady && carry === 1} label="OR" />

              {/* Input & Output pads */}
              <InputPad x={58} y={62} label="A" value={a} />
              <InputPad x={58} y={96} label="B" value={b} />
              <InputPad x={58} y={232} label="Cin" value={cin} />
              <OutputPad x={494} y={92} label="Sum" value={sum} ready={stageOutReady} />
              <OutputPad x={494} y={198} label="Cout" value={carry} ready={stageOutReady} />
            </PcbSvg>
          ) : gate === 'Half adder' ? (
            <PcbSvg
              viewBox="0 0 540 240"
              title={`Half adder logic schematic with A=${a}, B=${b}, Sum=${sum}, Carry=${carry}`}
            >
              {/* Input A to XOR and AND */}
              <Wire d="M 96 68 L 238 68" high={a === 1} reduced={reduced} />
              <Wire d={trace45(156, 68, 238, 154, 'vh', 10)} high={a === 1} reduced={reduced} />
              <JunctionDot cx={156} cy={68} high={a === 1} />

              {/* Input B to XOR and AND */}
              <Wire d="M 96 184 L 238 184" high={b === 1} reduced={reduced} />
              <Wire d={trace45(184, 184, 238, 96, 'vh', 10)} high={b === 1} reduced={reduced} />
              <JunctionDot cx={184} cy={184} high={b === 1} />

              {/* Outputs */}
              <Wire d="M 300 82 L 434 82" high={sum === 1} active={stageOutReady} reduced={reduced} />
              <Wire d="M 294 169 L 434 169" high={carry === 1} active={stageOutReady} reduced={reduced} />

              {/* Gates */}
              <GateSymbol type="XOR" cx={268} cy={82} outputHigh={stageOutReady && sum === 1} />
              <GateSymbol type="AND" cx={268} cy={169} outputHigh={stageOutReady && carry === 1} />

              {/* Pads */}
              <InputPad x={76} y={68} label="A" value={a} />
              <InputPad x={76} y={184} label="B" value={b} />
              <OutputPad x={434} y={82} label="Sum" value={sum} ready={stageOutReady} />
              <OutputPad x={434} y={169} label="Carry" value={carry} ready={stageOutReady} />
            </PcbSvg>
          ) : gate === 'NOT' ? (
            <PcbSvg
              viewBox="0 0 500 180"
              title={`NOT gate schematic with A=${a} and Output=${singleOut}`}
            >
              <Wire d="M 106 90 L 218 90" high={a === 1} reduced={reduced} />
              <Wire d="M 284 90 L 384 90" high={singleOut === 1} active={stageOutReady} reduced={reduced} />
              <GateSymbol type="NOT" cx={246} cy={90} scale={1.15} outputHigh={stageOutReady && singleOut === 1} />
              <InputPad x={86} y={90} label="A" value={a} />
              <OutputPad x={384} y={90} label="Out" value={singleOut} ready={stageOutReady} />
            </PcbSvg>
          ) : (
            <PcbSvg
              viewBox="0 0 500 200"
              title={`${gate} gate schematic with A=${a}, B=${b}, Output=${singleOut}`}
            >
              <Wire d={trace45(106, 66, 214, 84, 'hv', 10)} high={a === 1} reduced={reduced} />
              <Wire d={trace45(106, 134, 214, 116, 'hv', 10)} high={b === 1} reduced={reduced} />
              <Wire
                d={`M ${gate === 'NOR' ? 290 : gate === 'NAND' ? 284 : 278} 100 L 384 100`}
                high={singleOut === 1}
                active={stageOutReady}
                reduced={reduced}
              />
              <GateSymbol
                type={gate as 'AND' | 'OR' | 'NAND' | 'NOR' | 'XOR'}
                cx={244}
                cy={100}
                scale={1.15}
                outputHigh={stageOutReady && singleOut === 1}
              />
              <InputPad x={86} y={66} label="A" value={a} />
              <InputPad x={86} y={134} label="B" value={b} />
              <OutputPad x={384} y={100} label="Out" value={singleOut} ready={stageOutReady} />
            </PcbSvg>
          )}
          </div>
        </div>

        {/* Live-highlighted Truth Table */}
        <div className="overflow-hidden rounded-[4px] border border-line-strong bg-mask-sunken">
          <div className="border-b border-line bg-mask-raised px-3 py-2">
            <span className="font-body text-xs font-semibold text-silk">
              Truth table for {gate}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-line text-silk-dim">
                  {keys.map((k) => (
                    <th key={k} className="px-2.5 py-1.5 font-semibold">{k}</th>
                  ))}
                  {outKeys.map((k) => (
                    <th key={k} className="border-l border-line px-2.5 py-1.5 font-semibold text-copper">
                      {k}
                    </th>
                  ))}
                  <th className="px-2.5 py-1.5 text-right font-body font-medium">State</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const match = row.every((val, idx) => val === Number(inputs[keys[idx]]))
                  const outputs = logicResult(gate, row[0], row[1] ?? 0, row[2] ?? 0)
                  return (
                    <tr
                      key={row.join('')}
                      className={cn(
                        'border-b border-line/60 transition-colors last:border-b-0',
                        match ? 'bg-copper/18 text-silk' : 'text-silk-dim',
                      )}
                    >
                      {row.map((val, idx) => (
                        <td
                          key={`in-${idx}`}
                          className={cn(
                            'px-2.5 py-1.5',
                            match && val === 1 && 'font-bold text-copper-bright',
                          )}
                        >
                          {val}
                        </td>
                      ))}
                      {Object.values(outputs).map((val, idx) => (
                        <td
                          key={`out-${idx}`}
                          className={cn(
                            'border-l border-line px-2.5 py-1.5 font-semibold',
                            match && val === 1
                              ? 'text-tin'
                              : match
                                ? 'text-silk'
                                : 'text-silk-dim',
                          )}
                        >
                          {val}
                        </td>
                      ))}
                      <td className="px-2.5 py-1.5 text-right">
                        {match ? (
                          <span className="inline-flex items-center gap-1 rounded-[2px] border border-copper-bright bg-copper/20 px-1.5 py-0.5 font-body text-[10px] font-semibold text-copper-bright">
                            Active
                          </span>
                        ) : (
                          <span className="text-silk-dim/50">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </BoardSurface>
  )
}
