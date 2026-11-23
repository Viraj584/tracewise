import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { Inputs, Step } from '../model'
import { BoardSurface, PadBadge } from './pcbPrimitives'

type LaneTickKind = 'cpu-poll' | 'cpu-copy' | 'cpu-isr' | 'cpu-dma-ctrl' | 'dma-copy' | 'cpu-free' | 'done'

interface ParsedTick {
  kind: LaneTickKind
  short: string
  raw: string
  wordAddr: number | null
  bank: number | null
  row: number | null
}

function classifyTick(raw: string): ParsedTick {
  const match = /word (\d+) → bank (\d+), row (\d+)/.exec(raw)
  const wordAddr = match ? Number(match[1]) : null
  const bank = match ? Number(match[2]) : null
  const row = match ? Number(match[3]) : null

  if (raw === 'Finished') return { kind: 'done', short: '', raw, wordAddr, bank, row }
  if (raw.startsWith('CPU: poll')) return { kind: 'cpu-poll', short: 'P', raw, wordAddr, bank, row }
  if (raw.startsWith('CPU: enter ISR')) return { kind: 'cpu-isr', short: 'I', raw, wordAddr, bank, row }
  if (raw.startsWith('CPU: copy')) return { kind: 'cpu-copy', short: 'C', raw, wordAddr, bank, row }
  if (raw.startsWith('CPU: configure') || raw.startsWith('CPU: handle')) {
    return { kind: 'cpu-dma-ctrl', short: raw.includes('configure') ? 'S' : 'E', raw, wordAddr, bank, row }
  }
  if (raw.startsWith('DMA: copy')) return { kind: 'dma-copy', short: 'D', raw, wordAddr, bank, row }
  return { kind: 'cpu-free', short: '·', raw, wordAddr, bank, row }
}

function isCpuBusy(kind: LaneTickKind): boolean {
  return kind === 'cpu-poll' || kind === 'cpu-copy' || kind === 'cpu-isr' || kind === 'cpu-dma-ctrl'
}

export function IoInterleavedVisual({
  inputs,
  steps,
  position,
  onSelectStep,
}: {
  inputs: Inputs
  steps: Step[]
  position: number
  onSelectStep?: (stepIdx: number) => void
}) {
  const reduced = Boolean(useReducedMotion())
  const bankCount = Number(inputs.banks) || 4
  const startWord = Number(inputs.start) || 0
  const wordCount = Number(inputs.words) || 4

  const model = useMemo(() => {
    const tickSteps = steps.slice(1) // step 0 is setup banner
    const pio = tickSteps.map((s) => classifyTick(String(s.state['Programmed I/O'] ?? 'Finished')))
    const irq = tickSteps.map((s) => classifyTick(String(s.state['Interrupt-driven'] ?? 'Finished')))
    const dma = tickSteps.map((s) => classifyTick(String(s.state.DMA ?? 'Finished')))

    // Build bank columns with all words that will be written across the transfer
    const bankWords: { addr: number; row: number }[][] = Array.from({ length: bankCount }, () => [])
    for (let i = 0; i < wordCount; i++) {
      const addr = startWord + i
      const b = addr % bankCount
      const r = Math.floor(addr / bankCount)
      bankWords[b].push({ addr, row: r })
    }

    const totalTicks = tickSteps.length
    const summarize = (lane: ParsedTick[]) => {
      const activeLen = lane.filter((t) => t.kind !== 'done').length
      const busyTotal = lane.filter((t) => isCpuBusy(t.kind)).length
      const pct = activeLen > 0 ? Math.round((busyTotal / activeLen) * 100) : 0
      return { activeLen, busyTotal, pct }
    }

    return {
      totalTicks,
      lanes: [
        { id: 'PIO', name: 'Programmed I/O', ticks: pio, stats: summarize(pio) },
        { id: 'IRQ', name: 'Interrupt-driven', ticks: irq, stats: summarize(irq) },
        { id: 'DMA', name: 'DMA controller', ticks: dma, stats: summarize(dma) },
      ],
      bankWords,
    }
  }, [steps, bankCount, startWord, wordCount])

  // Determine which words are active RIGHT NOW at tickIndex = position - 1, and which are already written
  const tickIdx = position - 1
  const activeWritesByAddr = new Map<number, string[]>()
  const writtenAddrs = new Set<number>()

  if (tickIdx >= 0) {
    for (const lane of model.lanes) {
      for (let t = 0; t <= Math.min(tickIdx, lane.ticks.length - 1); t++) {
        const entry = lane.ticks[t]
        if (entry.wordAddr !== null) {
          if (t === tickIdx) {
            const list = activeWritesByAddr.get(entry.wordAddr) ?? []
            list.push(lane.id)
            activeWritesByAddr.set(entry.wordAddr, list)
          } else {
            writtenAddrs.add(entry.wordAddr)
          }
        }
      }
    }
  }

  const activeBanks = new Set<number>()
  for (const addr of activeWritesByAddr.keys()) {
    activeBanks.add(addr % bankCount)
  }

  return (
    <BoardSurface
      designator="U11 MEM-IO"
      subtitle={`${bankCount}-way low-order interleaved banks & CPU busy-time comparison`}
      status={
        <>
          <PadBadge tone={activeBanks.size > 0 ? 'copper' : 'neutral'}>
            {activeBanks.size > 0
              ? `Active bank${activeBanks.size > 1 ? 's' : ''}: ${[...activeBanks].sort().map((b) => `B${b}`).join(', ')}`
              : tickIdx < 0
                ? 'Transfer ready'
                : 'Banks idle this tick'}
          </PadBadge>
          <PadBadge tone="neutral">
            {tickIdx < 0 ? 'Init' : `Tick ${tickIdx + 1} / ${model.totalTicks}`}
          </PadBadge>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Top section: Interleaved Memory Banks as columns */}
        <div className="rounded-[4px] border border-line-strong bg-mask-sunken p-3">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold text-copper">
              INTERLEAVED MEMORY BANKS (bank = addr mod {bankCount})
            </span>
            <span className="font-mono text-[11px] text-silk-dim">
              Words {startWord}..{startWord + wordCount - 1}
            </span>
          </div>

          {/* Horizontal copper bus bar */}
          <div className="mb-2 h-1 rounded-full bg-copper/40" aria-hidden="true" />

          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${Math.min(bankCount, 8)}, minmax(0, 1fr))` }}
          >
            {model.bankWords.map((cells, bIdx) => {
              const lit = activeBanks.has(bIdx)
              return (
                <div
                  key={bIdx}
                  className={cn(
                    'flex flex-col rounded-[4px] border p-2 transition-colors',
                    lit
                      ? 'border-copper-bright bg-copper/15'
                      : 'border-line-strong bg-mask-raised/70',
                  )}
                >
                  <div className="mb-2 flex items-center justify-between gap-1 border-b border-line pb-1">
                    <span
                      className={cn(
                        'font-mono text-[11px] font-bold',
                        lit ? 'text-copper-bright' : 'text-silk',
                      )}
                    >
                      B{bIdx}
                    </span>
                    <span
                      className={cn(
                        'size-2 rounded-full',
                        lit ? 'bg-copper-bright' : 'bg-line-strong',
                      )}
                      aria-hidden="true"
                    />
                  </div>

                  {cells.length === 0 ? (
                    <span className="py-2 text-center font-mono text-[10px] text-silk-dim/50">
                      —
                    </span>
                  ) : (
                    <div className="flex flex-col gap-1">
                      {cells.map(({ addr, row }) => {
                        const hitBy = activeWritesByAddr.get(addr)
                        const isWritten = writtenAddrs.has(addr)
                        return (
                          <motion.div
                            key={`${addr}-${hitBy ? position : 's'}`}
                            initial={hitBy && !reduced ? { scale: 0.92 } : false}
                            animate={{ scale: 1 }}
                            transition={{ duration: reduced ? 0 : 0.2 }}
                            className={cn(
                              'flex flex-col rounded-[3px] border bg-chip px-1.5 py-1 font-mono text-[10px]',
                              hitBy
                                ? 'border-copper-bright bg-copper/25 text-copper-bright'
                                : isWritten
                                  ? 'border-tin/80 bg-tin/15 text-tin'
                                  : 'border-chip-edge text-silk-dim',
                            )}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold">W{addr}</span>
                              <span className="text-[9px] opacity-80">r{row}</span>
                            </div>
                            {hitBy && (
                              <span className="mt-0.5 text-[9px] font-bold text-copper-bright">
                                {hitBy.join('+')}
                              </span>
                            )}
                          </motion.div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Bottom section: CPU Busy-Time Timeline (PIO vs Interrupts vs DMA) */}
        <div className="rounded-[4px] border border-line-strong bg-mask-raised/70 p-3">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold text-copper">
              CPU BUSY-TIME TIMELINE (click any tick to jump)
            </span>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-silk-dim">
              <span className="inline-flex items-center gap-1">
                <span className="size-2.5 rounded-[2px] bg-copper" aria-hidden="true" />
                CPU busy (P/I/C/S/E)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="size-2.5 rounded-[2px] bg-tin" aria-hidden="true" />
                DMA bus (CPU free*)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="size-2.5 rounded-[2px] border border-line-strong bg-mask-sunken" aria-hidden="true" />
                CPU other work
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {model.lanes.map((lane) => (
              <div key={lane.id} className="grid gap-2 lg:grid-cols-[9.5rem_1fr_7.5rem] lg:items-center">
                {/* Lane title */}
                <div className="flex items-center justify-between lg:block">
                  <div className="font-body text-xs font-semibold text-silk">{lane.name}</div>
                  <div className="font-mono text-[10px] text-silk-dim">
                    {lane.stats.busyTotal} busy / {lane.stats.activeLen} ticks
                  </div>
                </div>

                {/* Tick blocks */}
                <div className="overflow-x-auto pb-1">
                  <div className="flex items-center gap-0.5">
                    {lane.ticks.map((tick, t) => {
                      const isCurrent = t === tickIdx
                      const isFuture = t > tickIdx
                      const busy = isCpuBusy(tick.kind)
                      const isDma = tick.kind === 'dma-copy'
                      const isDone = tick.kind === 'done'

                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => onSelectStep?.(t + 1)}
                          title={`Tick ${t + 1}: ${tick.raw}`}
                          aria-label={`${lane.name} tick ${t + 1}: ${tick.raw}`}
                          className={cn(
                            'flex h-7 min-w-6 flex-1 items-center justify-center rounded-[2px] border font-mono text-[10px] font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-copper-bright',
                            isDone
                              ? 'border-transparent bg-transparent text-transparent'
                              : busy
                                ? 'border-copper-bright/70 bg-copper/80 text-mask-sunken'
                                : isDma
                                  ? 'border-tin bg-tin/80 text-mask-sunken'
                                  : 'border-line bg-mask-sunken text-silk-dim',
                            isFuture && !isDone && 'opacity-35',
                            isCurrent && !isDone && 'ring-2 ring-copper-bright ring-offset-1 ring-offset-mask-raised opacity-100',
                          )}
                        >
                          {tick.short}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* CPU busy percentage bar */}
                <div className="flex items-center gap-2">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-[2px] border border-line-strong bg-chip">
                    <div
                      className="h-full bg-copper"
                      style={{ width: `${lane.stats.pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-[11px] font-semibold text-silk">
                    {lane.stats.pct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BoardSurface>
  )
}
