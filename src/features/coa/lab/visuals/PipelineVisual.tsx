import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { Inputs, Step } from '../model'
import { BoardSurface, PadBadge } from './pcbPrimitives'

interface ParsedInst {
  index: number
  name: string
  short: string
  op: string
  dest: string
  sources: string[]
}

interface CycleCell {
  stage: 'IF' | 'ID' | 'EX' | 'MEM' | 'WB' | 'STALL' | 'FLUSH'
  squashed?: boolean
}

interface ForwardArc {
  fromRow: number
  fromCycle: number
  toRow: number
  toCycle: number
  reg: string
  kind: 'EX->EX' | 'MEM->EX'
}

interface PipelineTrace {
  rows: {
    inst: ParsedInst
    cells: Map<number, CycleCell>
    flushedAt: number | null
  }[]
  totalCycles: number
  arcs: ForwardArc[]
  cyclePipes: (number | null)[][]
  cycleEvents: ('normal' | 'stall' | 'flush')[]
}

const STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'] as const

function parseProgramLocal(raw: string): ParsedInst[] {
  const lines = raw
    .trim()
    .toUpperCase()
    .split(/[;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  return lines.map((line, i) => {
    const [op, ...args] = line.split(/[ ,]+/)
    const writes = ['ADD', 'SUB', 'LD'].includes(op)
    return {
      index: i,
      name: `I${i + 1} ${line}`,
      short: `I${i + 1} ${op}`,
      op,
      dest: writes ? (args[0] ?? '') : '',
      sources: writes ? args.slice(1) : args,
    }
  })
}

function replayPipeline(inputs: Inputs): PipelineTrace {
  const code = parseProgramLocal(inputs.program)
  const forwardOn = inputs.forward === 'On'
  const branchTaken = inputs.branch === 'Taken'

  let pc = 0
  let pipe: (number | null)[] = [code.length ? pc++ : null, null, null, null, null]
  const rowMap = new Map<number, { inst: ParsedInst; cells: Map<number, CycleCell>; flushedAt: number | null }>()
  const rowOrder: number[] = []
  const cyclePipes: (number | null)[][] = []
  const cycleEvents: ('normal' | 'stall' | 'flush')[] = []
  const arcs: ForwardArc[] = []

  const ensureRow = (instIdx: number) => {
    if (!rowMap.has(instIdx)) {
      rowMap.set(instIdx, { inst: code[instIdx], cells: new Map(), flushedAt: null })
      rowOrder.push(instIdx)
    }
    return rowMap.get(instIdx)!
  }

  let prevWasStall = false
  let cycle = 0
  const guardLimit = 128

  while (pipe.some((slot) => slot !== null) && cycle < guardLimit) {
    cyclePipes.push([...pipe])
    const [fi, id, ex, mem, wb] = pipe

    // Record stages for this cycle
    pipe.forEach((instIdx, stageIdx) => {
      if (instIdx === null) return
      const row = ensureRow(instIdx)
      const stageName = STAGES[stageIdx]
      // If previous cycle triggered a stall, the held ID/IF slot is marked STALL
      if (prevWasStall && (stageIdx === 0 || stageIdx === 1) && row.cells.has(cycle - 1)) {
        row.cells.set(cycle, { stage: 'STALL' })
      } else {
        row.cells.set(cycle, { stage: stageName })
      }
    })

    // Detect forwarding arcs feeding EX in this cycle
    if (forwardOn && ex !== null && cycle > 0) {
      const consumer = code[ex]
      const seenRegs = new Set<string>()
      for (const reg of consumer.sources) {
        if (!reg || seenRegs.has(reg)) continue
        if (mem !== null && code[mem].dest === reg && code[mem].op !== 'LD') {
          arcs.push({
            fromRow: rowOrder.indexOf(mem),
            fromCycle: cycle - 1,
            toRow: rowOrder.indexOf(ex),
            toCycle: cycle,
            reg,
            kind: 'EX->EX',
          })
          seenRegs.add(reg)
        } else if (wb !== null && code[wb].dest === reg) {
          arcs.push({
            fromRow: rowOrder.indexOf(wb),
            fromCycle: cycle - 1,
            toRow: rowOrder.indexOf(ex),
            toCycle: cycle,
            reg,
            kind: 'MEM->EX',
          })
          seenRegs.add(reg)
        }
      }
    }

    const taken = ex !== null && code[ex].op === 'BR' && branchTaken
    const hazard =
      id !== null &&
      [ex, mem].some(
        (idx, i) =>
          idx !== null &&
          code[id].sources.includes(code[idx].dest) &&
          (!forwardOn || (i === 0 && code[idx].op === 'LD')),
      )

    if (taken) {
      cycleEvents.push('flush')
      // Mark younger instructions in IF and ID as flushed on next cycle
      for (const squashedIdx of [id, fi]) {
        if (squashedIdx !== null) {
          const r = ensureRow(squashedIdx)
          r.flushedAt = cycle + 1
          r.cells.set(cycle + 1, { stage: 'FLUSH', squashed: true })
        }
      }
      pc = ex + 3
      const fetch = () => (pc < code.length ? pc++ : null)
      pipe = [fetch(), null, null, ex, mem]
      prevWasStall = false
    } else if (hazard) {
      cycleEvents.push('stall')
      pipe = [fi, id, null, ex, mem]
      prevWasStall = true
    } else {
      cycleEvents.push('normal')
      const fetch = () => (pc < code.length ? pc++ : null)
      pipe = [fetch(), fi, id, ex, mem]
      prevWasStall = false
    }
    cycle++
  }

  return {
    rows: rowOrder.map((idx) => rowMap.get(idx)!),
    totalCycles: cycle,
    arcs,
    cyclePipes,
    cycleEvents,
  }
}

function stageColors(stage: CycleCell['stage']) {
  switch (stage) {
    case 'IF':
      return { fill: 'var(--chip)', stroke: 'var(--line-strong)', text: 'var(--chip-ink)' }
    case 'ID':
      return { fill: 'var(--chip)', stroke: 'var(--copper)', text: 'var(--silk)' }
    case 'EX':
      return { fill: 'color-mix(in srgb, var(--copper) 24%, var(--chip))', stroke: 'var(--copper-bright)', text: 'var(--copper-bright)' }
    case 'MEM':
      return { fill: 'var(--mask-raised)', stroke: 'var(--copper)', text: 'var(--silk)' }
    case 'WB':
      return { fill: 'color-mix(in srgb, var(--tin) 20%, var(--chip))', stroke: 'var(--tin)', text: 'var(--tin)' }
    case 'STALL':
      return { fill: 'var(--mask-sunken)', stroke: 'var(--copper)', text: 'var(--copper-bright)' }
    case 'FLUSH':
      return { fill: 'color-mix(in srgb, var(--led) 16%, var(--chip))', stroke: 'var(--led)', text: 'var(--led)' }
  }
}

export function PipelineVisual({
  inputs,
  steps,
  position,
}: {
  inputs: Inputs
  steps: Step[]
  position: number
}) {
  const reduced = Boolean(useReducedMotion())
  const trace = useMemo(() => replayPipeline(inputs), [inputs])
  const currentPipe = trace.cyclePipes[position] ?? [null, null, null, null, null]
  const currentStepAction = steps[position]?.action ?? ''
  const isBubbleCycle = currentStepAction.includes('EX bubble')
  const isFlushCycle = currentStepAction.includes('Flush younger')
  const activeArcs = trace.arcs.filter((a) => a.toCycle === position)
  const visibleArcs = trace.arcs.filter((a) => a.toCycle <= position)

  // SVG layout dimensions for the space-time diagram
  const labelW = 136
  const cellW = 54
  const cellH = 30
  const rowGap = 10
  const rowStep = cellH + rowGap
  const headerH = 34
  const padRight = 18
  const padBottom = 18
  const svgW = Math.max(460, labelW + trace.totalCycles * cellW + padRight)
  const svgH = Math.max(120, headerH + trace.rows.length * rowStep + padBottom)

  return (
    <BoardSurface
      designator="U9 PIPE-5"
      subtitle={`5-stage RISC pipeline (forwarding ${inputs.forward.toLowerCase()}, branch ${inputs.branch.toLowerCase()})`}
      status={
        <>
          {isBubbleCycle && <PadBadge tone="copper">Stall bubble in EX</PadBadge>}
          {isFlushCycle && <PadBadge tone="led">Branch flush</PadBadge>}
          {activeArcs.length > 0 && (
            <PadBadge tone="copper">
              Bypass: {activeArcs.map((a) => `${a.kind} (${a.reg})`).join(', ')}
            </PadBadge>
          )}
          <PadBadge tone="neutral">Cycle {position + 1} / {trace.totalCycles}</PadBadge>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Top 5-stage hardware datapath bar */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {STAGES.map((stageName, idx) => {
            const instIdx = currentPipe[idx]
            const inst = instIdx !== null ? trace.rows.find((r) => r.inst.index === instIdx)?.inst : null
            const isBubbleSlot = stageName === 'EX' && inst === null && isBubbleCycle
            const isFlushedSlot = (stageName === 'ID' || stageName === 'EX') && inst === null && isFlushCycle
            const hasBypassToEx = stageName === 'EX' && activeArcs.length > 0

            return (
              <div
                key={stageName}
                className={cn(
                  'flex flex-col justify-between rounded-[4px] border p-2 transition-colors',
                  isBubbleSlot
                    ? 'border-dashed border-copper-bright bg-copper/10'
                    : isFlushedSlot
                      ? 'border-dashed border-led bg-led/10'
                      : hasBypassToEx
                        ? 'border-copper-bright bg-chip'
                        : inst
                          ? 'border-line-strong bg-chip'
                          : 'border-line bg-mask-sunken/60',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-copper">{stageName}</span>
                  {stageName === 'WB' && inst && (
                    <span className="size-1.5 rounded-full bg-tin" aria-hidden="true" />
                  )}
                </div>
                <span
                  className={cn(
                    'mt-1 truncate font-mono text-[11px] font-semibold',
                    isBubbleSlot
                      ? 'text-copper-bright'
                      : isFlushedSlot
                        ? 'text-led'
                        : inst
                          ? 'text-chip-ink'
                          : 'text-silk-dim/45',
                  )}
                  title={inst?.name}
                >
                  {isBubbleSlot ? 'BUBBLE' : isFlushedSlot ? 'FLUSHED' : inst ? inst.short : '—'}
                </span>
              </div>
            )
          })}
        </div>

        {/* Space-Time Diagram (instructions x cycles) with copper forwarding arcs & flushes */}
        <div className="overflow-x-auto rounded-[4px] border border-line-strong bg-mask-sunken p-2">
          <svg
            width={svgW}
            height={svgH}
            viewBox={`0 0 ${svgW} ${svgH}`}
            role="img"
            aria-label={`Pipeline space-time diagram across ${trace.totalCycles} clock cycles`}
            className="block select-none"
          >
            <title>Pipeline space-time diagram across {trace.totalCycles} clock cycles</title>

            {/* Active cycle highlight column */}
            <motion.rect
              x={labelW + position * cellW}
              y={4}
              width={cellW - 4}
              height={svgH - 8}
              rx="4"
              fill="var(--copper)"
              opacity="0.1"
              stroke="var(--copper)"
              strokeWidth="1"
              strokeOpacity="0.45"
              initial={false}
              animate={{ x: labelW + position * cellW }}
              transition={{ duration: reduced ? 0 : 0.2 }}
            />

            {/* Cycle headers */}
            {Array.from({ length: trace.totalCycles }, (_, c) => {
              const cx = labelW + c * cellW + (cellW - 4) / 2
              const isCurrent = c === position
              return (
                <g key={`hdr-${c}`}>
                  <text
                    x={cx}
                    y={21}
                    textAnchor="middle"
                    fill={isCurrent ? 'var(--copper-bright)' : c < position ? 'var(--silk)' : 'var(--silk-dim)'}
                    fontFamily="var(--font-mono)"
                    fontSize="10.5"
                    fontWeight={isCurrent ? '700' : '500'}
                  >
                    C{c + 1}
                  </text>
                  <line
                    x1={labelW + c * cellW - 2}
                    y1={headerH - 4}
                    x2={labelW + c * cellW - 2}
                    y2={svgH - 8}
                    stroke="var(--line)"
                    strokeWidth="1"
                  />
                </g>
              )
            })}

            {/* Instruction rows & stage cells */}
            {trace.rows.map((row, rowIdx) => {
              const y = headerH + rowIdx * rowStep
              const isSquashed = row.flushedAt !== null && position >= row.flushedAt

              return (
                <g key={row.inst.index}>
                  {/* Row divider */}
                  <line
                    x1={8}
                    y1={y + cellH + rowGap / 2}
                    x2={svgW - 8}
                    y2={y + cellH + rowGap / 2}
                    stroke="var(--line)"
                    strokeWidth="1"
                    opacity="0.6"
                  />

                  {/* Instruction label */}
                  <text
                    x={10}
                    y={y + cellH / 2 + 4}
                    fill={isSquashed ? 'var(--led)' : 'var(--silk)'}
                    fontFamily="var(--font-mono)"
                    fontSize="10.5"
                    fontWeight="600"
                    opacity={isSquashed ? 0.72 : 1}
                    textDecoration={isSquashed ? 'line-through' : undefined}
                  >
                    {row.inst.name}
                  </text>

                  {/* Cycle cells up to current cycle (future cells ghosted slightly for context) */}
                  {Array.from({ length: trace.totalCycles }, (_, c) => {
                    const cell = row.cells.get(c)
                    if (!cell) return null
                    if (c > position) return null

                    const x = labelW + c * cellW + 3
                    const w = cellW - 10
                    const colors = stageColors(cell.stage)
                    const isBubble = cell.stage === 'STALL'
                    const isFlush = cell.stage === 'FLUSH'
                    const crossOutCell = isSquashed && !isFlush

                    return (
                      <g key={`cell-${rowIdx}-${c}`}>
                        {isBubble ? (
                          <rect
                            x={x}
                            y={y + 2}
                            width={w}
                            height={cellH - 4}
                            rx="13"
                            fill={colors.fill}
                            stroke={colors.stroke}
                            strokeWidth="1.5"
                            strokeDasharray="3 2.5"
                          />
                        ) : (
                          <rect
                            x={x}
                            y={y + 2}
                            width={w}
                            height={cellH - 4}
                            rx="3"
                            fill={colors.fill}
                            stroke={crossOutCell ? 'var(--led)' : colors.stroke}
                            strokeWidth={c === position ? 1.8 : 1.2}
                            opacity={crossOutCell ? 0.55 : 1}
                          />
                        )}

                        <text
                          x={x + w / 2}
                          y={y + cellH / 2 + 4}
                          textAnchor="middle"
                          fill={crossOutCell ? 'var(--led)' : colors.text}
                          fontFamily="var(--font-mono)"
                          fontSize={isBubble || isFlush ? '8.5' : '10.5'}
                          fontWeight="700"
                        >
                          {isBubble ? 'BUBBLE' : isFlush ? 'FLUSH' : cell.stage}
                        </text>

                        {/* Diagonal cross-out on squashed instruction cells */}
                        {(crossOutCell || isFlush) && (
                          <g stroke="var(--led)" strokeWidth="1.5" opacity="0.85">
                            <line x1={x + 4} y1={y + 5} x2={x + w - 4} y2={y + cellH - 5} />
                            <line x1={x + w - 4} y1={y + 5} x2={x + 4} y2={y + cellH - 5} />
                          </g>
                        )}
                      </g>
                    )
                  })}
                </g>
              )
            })}

            {/* Copper forwarding arcs overlay */}
            {visibleArcs.map((arc, idx) => {
              const x1 = labelW + arc.fromCycle * cellW + (cellW - 4) - 4
              const y1 = headerH + arc.fromRow * rowStep + cellH / 2
              const x2 = labelW + arc.toCycle * cellW + 5
              const y2 = headerH + arc.toRow * rowStep + cellH / 2
              const cx = (x1 + x2) / 2 + 12
              const cy = (y1 + y2) / 2
              const isCurrentArc = arc.toCycle === position
              const pathD = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`

              return (
                <g key={`arc-${idx}`}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke="var(--copper-bright)"
                    strokeWidth={isCurrentArc ? 2.6 : 1.7}
                    opacity={isCurrentArc ? 1 : 0.65}
                  />
                  {/* Endpoint copper pad & arrowhead */}
                  <circle
                    cx={x1}
                    cy={y1}
                    r="3"
                    fill="var(--copper-bright)"
                    opacity={isCurrentArc ? 1 : 0.7}
                  />
                  <circle
                    cx={x2}
                    cy={y2}
                    r="3.2"
                    fill="var(--mask-sunken)"
                    stroke="var(--copper-bright)"
                    strokeWidth="1.8"
                  />
                  <rect
                    x={cx - 12}
                    y={cy - 8}
                    width="24"
                    height="15"
                    rx="3"
                    fill="var(--chip)"
                    stroke="var(--copper-bright)"
                    strokeWidth="1.1"
                  />
                  <text
                    x={cx}
                    y={cy + 3}
                    textAnchor="middle"
                    fill="var(--copper-bright)"
                    fontFamily="var(--font-mono)"
                    fontSize="8.5"
                    fontWeight="700"
                  >
                    {arc.reg}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Legend strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-silk-dim">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-5 rounded-full border border-dashed border-copper bg-mask-sunken" aria-hidden="true" />
            Stall bubble
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 bg-copper-bright" aria-hidden="true" />
            Forwarding arc ({inputs.forward})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-4 rounded-[2px] border border-led bg-led/20" aria-hidden="true" />
            Branch flush (squashed)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-4 rounded-[2px] border border-tin bg-tin/20" aria-hidden="true" />
            Writeback (WB)
          </span>
        </div>
      </div>
    </BoardSurface>
  )
}
