import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import { bits } from '../model'
import type { Inputs, Step } from '../model'
import { BoardSurface, PadBadge } from './pcbPrimitives'

interface WaySlot {
  valid: boolean
  tag: number | null
  order: number
}

interface CacheSnapshot {
  setsCount: number
  waysPerSet: number
  tagBits: number
  indexBits: number
  offsetBits: number
  grid: WaySlot[][]
  accesses: number
  hits: number
  misses: number
  currentAccess: {
    address: number
    addrBits: string
    tagBitsStr: string
    indexBitsStr: string
    offsetBitsStr: string
    tagVal: number
    setIndex: number
    wayIndex: number
    hit: boolean
    evictedTag: number | null
    blockNumber: number
  } | null
  recentBlocks: number[]
}

function parseAddresses(raw: string): number[] {
  return raw
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
}

function replayCache(inputs: Inputs, position: number): CacheSnapshot {
  const lines = Number(inputs.lines) || 4
  const block = Number(inputs.block) || 4
  const waysPerSet =
    inputs.mapping === 'Direct'
      ? 1
      : inputs.mapping === 'Fully associative'
        ? lines
        : Number(inputs.ways) || 2
  const setsCount = Math.max(1, Math.floor(lines / waysPerSet))
  const indexBits = Math.round(Math.log2(setsCount))
  const offsetBits = Math.round(Math.log2(block))
  const tagBits = 16 - indexBits - offsetBits

  const grid: WaySlot[][] = Array.from({ length: setsCount }, () =>
    Array.from({ length: waysPerSet }, () => ({ valid: false, tag: null, order: -1 })),
  )

  const addrs = parseAddresses(inputs.trace)
  let hits = 0
  let clock = 0
  let currentAccess: CacheSnapshot['currentAccess'] = null
  const seenBlocks = new Set<number>()

  const count = Math.min(position, addrs.length)
  for (let i = 0; i < count; i++) {
    const address = addrs[i]
    const blockNumber = Math.floor(address / block)
    seenBlocks.add(blockNumber)
    const setIndex = blockNumber % setsCount
    const tagVal = Math.floor(blockNumber / setsCount)
    const setWays = grid[setIndex]

    let wayIndex = setWays.findIndex((w) => w.valid && w.tag === tagVal)
    let hit = wayIndex >= 0
    let evictedTag: number | null = null

    if (hit) {
      hits++
      if (inputs.policy === 'LRU') {
        setWays[wayIndex] = { ...setWays[wayIndex], order: clock++ }
      }
    } else {
      const emptyIdx = setWays.findIndex((w) => !w.valid)
      if (emptyIdx >= 0) {
        wayIndex = emptyIdx
      } else {
        // Victim is slot with smallest order (oldest / LRU or FIFO)
        let oldestIdx = 0
        for (let w = 1; w < setWays.length; w++) {
          if (setWays[w].order < setWays[oldestIdx].order) oldestIdx = w
        }
        wayIndex = oldestIdx
        evictedTag = setWays[oldestIdx].tag
      }
      setWays[wayIndex] = { valid: true, tag: tagVal, order: clock++ }
    }

    if (i === count - 1) {
      currentAccess = {
        address,
        addrBits: bits(address, 16),
        tagBitsStr: bits(tagVal, tagBits),
        indexBitsStr: indexBits ? bits(setIndex, indexBits) : '',
        offsetBitsStr: offsetBits ? bits(address % block, offsetBits) : '',
        tagVal,
        setIndex,
        wayIndex,
        hit,
        evictedTag,
        blockNumber,
      }
    }
  }

  // Build compact list of memory blocks around recent accesses
  const recentBlocks = [...seenBlocks].sort((a, b) => a - b)

  return {
    setsCount,
    waysPerSet,
    tagBits,
    indexBits,
    offsetBits,
    grid,
    accesses: count,
    hits,
    misses: count - hits,
    currentAccess,
    recentBlocks,
  }
}

export function CacheVisual({
  inputs,
  position,
}: {
  inputs: Inputs
  steps: Step[]
  position: number
}) {
  const reduced = Boolean(useReducedMotion())
  const snap = useMemo(() => replayCache(inputs, position), [inputs, position])
  const hitPct = snap.accesses > 0 ? Math.round((snap.hits / snap.accesses) * 100) : 0
  const acc = snap.currentAccess

  return (
    <BoardSurface
      designator="U7 L1-CACHE"
      subtitle={`${inputs.mapping} (${snap.setsCount} ${snap.setsCount === 1 ? 'set' : 'sets'} × ${snap.waysPerSet} ${snap.waysPerSet === 1 ? 'way' : 'ways'}, ${inputs.policy})`}
      status={
        acc ? (
          <PadBadge tone={acc.hit ? 'tin' : acc.evictedTag !== null ? 'led' : 'copper'}>
            {acc.hit
              ? 'CACHE HIT'
              : acc.evictedTag !== null
                ? `MISS (evict tag ${acc.evictedTag})`
                : 'CACHE MISS (fill)'}
          </PadBadge>
        ) : (
          <PadBadge tone="neutral">Cache cold</PadBadge>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {/* Top bar: Address bit-field splitter + Hit-ratio gauge */}
        <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
          {/* Address bit splitter */}
          <div className="rounded-[4px] border border-line-strong bg-mask-sunken p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-copper">
                16-BIT ADDRESS SPLIT
              </span>
              <span className="font-mono text-xs text-silk">
                {acc ? `Addr ${acc.address} (0x${acc.address.toString(16).toUpperCase().padStart(4, '0')})` : 'Idle'}
              </span>
            </div>

            <div className="flex overflow-hidden rounded-[3px] border border-line-strong font-mono text-xs">
              {/* Tag field */}
              <div
                style={{ flex: snap.tagBits }}
                className="flex flex-col items-center justify-center border-r border-line-strong bg-copper/18 px-1.5 py-2"
              >
                <span className="text-[10px] font-semibold text-copper-bright">
                  TAG ({snap.tagBits}b)
                </span>
                <span className="mt-0.5 break-all font-bold text-silk">
                  {acc ? acc.tagBitsStr : '—'}
                </span>
                {acc && <span className="text-[10px] text-copper-bright">= {acc.tagVal}</span>}
              </div>

              {/* Index field */}
              {snap.indexBits > 0 && (
                <div
                  style={{ flex: Math.max(snap.indexBits, 3) }}
                  className="flex flex-col items-center justify-center border-r border-line-strong bg-mask-raised px-1.5 py-2"
                >
                  <span className="text-[10px] font-semibold text-copper">
                    IDX ({snap.indexBits}b)
                  </span>
                  <span className="mt-0.5 font-bold text-silk">
                    {acc ? acc.indexBitsStr : '—'}
                  </span>
                  {acc && <span className="text-[10px] text-copper">Set {acc.setIndex}</span>}
                </div>
              )}

              {/* Offset field */}
              {snap.offsetBits > 0 && (
                <div
                  style={{ flex: Math.max(snap.offsetBits, 3) }}
                  className="flex flex-col items-center justify-center bg-tin/12 px-1.5 py-2"
                >
                  <span className="text-[10px] font-semibold text-tin">
                    OFF ({snap.offsetBits}b)
                  </span>
                  <span className="mt-0.5 font-bold text-tin">
                    {acc ? acc.offsetBitsStr : '—'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Running hit-ratio gauge */}
          <div className="flex flex-col justify-between rounded-[4px] border border-line-strong bg-mask-sunken p-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-tin">HIT RATIO</span>
              <span className="font-mono text-base font-bold text-silk">
                {snap.hits}/{snap.accesses}{' '}
                <span className="text-xs font-normal text-silk-dim">({hitPct}%)</span>
              </span>
            </div>

            <div className="my-2 h-3 overflow-hidden rounded-[2px] border border-line-strong bg-chip">
              <motion.div
                className="h-full bg-tin"
                initial={false}
                animate={{ width: `${hitPct}%` }}
                transition={{ duration: reduced ? 0 : 0.28, ease: 'easeOut' }}
              />
            </div>

            <div className="flex items-center justify-between font-mono text-[11px] text-silk-dim">
              <span>Hits: <strong className="text-tin">{snap.hits}</strong></span>
              <span>Misses: <strong className="text-copper-bright">{snap.misses}</strong></span>
            </div>
          </div>
        </div>

        {/* Main hardware layout: Cache Grid (Sets x Ways) + Memory Column */}
        <div className="grid gap-4 lg:grid-cols-[1fr_11.5rem]">
          {/* Sets x Ways grid */}
          <div className="rounded-[4px] border border-line-strong bg-mask-raised/70 p-3">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-copper">
                CACHE ARRAY ({snap.setsCount} SETS × {snap.waysPerSet} WAYS)
              </span>
              <span className="font-body text-[11px] text-silk-dim">
                Age 0 = newest ({inputs.policy})
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {snap.grid.map((ways, setIdx) => {
                const isSelectedSet = acc?.setIndex === setIdx
                // Compute relative age rank among valid slots in this set (0 = MRU/newest)
                const validOrders = ways
                  .filter((w) => w.valid)
                  .map((w) => w.order)
                  .sort((a, b) => b - a)

                return (
                  <div
                    key={setIdx}
                    className={cn(
                      'flex flex-col gap-1.5 rounded-[4px] border p-2 transition-colors sm:flex-row sm:items-center',
                      isSelectedSet
                        ? 'border-copper-bright bg-copper/10'
                        : 'border-line bg-mask-sunken/70',
                    )}
                  >
                    {/* Set selector pad */}
                    <div className="flex w-16 shrink-0 items-center gap-1.5 font-mono text-xs">
                      <span
                        className={cn(
                          'size-2 rounded-full',
                          isSelectedSet ? 'bg-copper-bright' : 'bg-line-strong',
                        )}
                        aria-hidden="true"
                      />
                      <span className={isSelectedSet ? 'font-bold text-copper-bright' : 'text-silk-dim'}>
                        Set {setIdx}
                      </span>
                    </div>

                    {/* Ways in this set */}
                    <div className="grid flex-1 grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-4">
                      {ways.map((slot, wayIdx) => {
                        const isTargetWay = isSelectedSet && acc?.wayIndex === wayIdx
                        const isHit = isTargetWay && acc?.hit
                        const isFill = isTargetWay && !acc?.hit
                        const ageRank = slot.valid ? validOrders.indexOf(slot.order) : -1
                        const isVictimNext =
                          slot.valid && validOrders.length === snap.waysPerSet && ageRank === validOrders.length - 1

                        return (
                          <motion.div
                            key={`${setIdx}-${wayIdx}-${isFill ? position : 's'}`}
                            initial={
                              isFill && !reduced
                                ? { opacity: 0.4, x: 14 }
                                : isHit && !reduced
                                  ? { scale: 0.96 }
                                  : false
                            }
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            transition={{ duration: reduced ? 0 : 0.28 }}
                            className={cn(
                              'flex flex-col gap-1 rounded-[3px] border bg-chip px-2 py-1.5 font-mono text-[11px]',
                              isHit
                                ? 'border-tin bg-tin/15'
                                : isFill
                                  ? 'border-copper-bright bg-copper/20'
                                  : slot.valid
                                    ? 'border-chip-edge'
                                    : 'border-dashed border-line',
                            )}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] text-silk-dim">W{wayIdx}</span>
                              <span
                                className={cn(
                                  'rounded-[2px] px-1 text-[9px] font-bold',
                                  slot.valid
                                    ? isHit
                                      ? 'bg-tin/25 text-tin'
                                      : 'bg-mask-raised text-chip-ink'
                                    : 'text-silk-dim/60',
                                )}
                              >
                                V={slot.valid ? 1 : 0}
                              </span>
                            </div>

                            <div className="flex items-baseline justify-between gap-1">
                              <span
                                className={cn(
                                  'font-bold',
                                  isHit
                                    ? 'text-tin'
                                    : isFill
                                      ? 'text-copper-bright'
                                      : slot.valid
                                        ? 'text-chip-ink'
                                        : 'text-silk-dim/40',
                                )}
                              >
                                {slot.valid ? `Tag ${slot.tag}` : 'Empty'}
                              </span>
                              {slot.valid && snap.waysPerSet > 1 && (
                                <span
                                  className={cn(
                                    'text-[9px]',
                                    isVictimNext ? 'text-copper' : 'text-silk-dim',
                                  )}
                                  title={`${inputs.policy} age rank`}
                                >
                                  age {ageRank}
                                </span>
                              )}
                            </div>

                            {isTargetWay && (
                              <span
                                className={cn(
                                  'mt-0.5 text-[9px] font-bold',
                                  isHit ? 'text-tin' : 'text-copper-bright',
                                )}
                              >
                                {isHit ? 'MATCH -> HIT' : 'FILLED <- MEM'}
                              </span>
                            )}
                          </motion.div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Main Memory Column */}
          <div className="flex flex-col rounded-[4px] border border-line-strong bg-mask-sunken p-3">
            <div className="mb-2 flex items-center justify-between gap-1">
              <span className="font-mono text-[11px] font-semibold text-silk-dim">
                MAIN MEMORY
              </span>
              <span className="font-mono text-[10px] text-silk-dim">{inputs.block}B/blk</span>
            </div>

            {snap.recentBlocks.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-[3px] border border-dashed border-line p-3 text-center font-mono text-[11px] text-silk-dim">
                Blocks appear here on access
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {snap.recentBlocks.map((blk) => {
                  const isFilling = acc && !acc.hit && acc.blockNumber === blk
                  const isHitBlk = acc && acc.hit && acc.blockNumber === blk
                  const startByte = blk * (Number(inputs.block) || 4)
                  const endByte = startByte + (Number(inputs.block) || 4) - 1
                  return (
                    <motion.div
                      key={blk}
                      animate={
                        isFilling && !reduced
                          ? { borderColor: ['var(--copper-bright)', 'var(--copper)', 'var(--copper-bright)'] }
                          : undefined
                      }
                      transition={{ duration: 0.45 }}
                      className={cn(
                        'flex items-center justify-between rounded-[3px] border bg-chip px-2 py-1.5 font-mono text-[11px]',
                        isFilling
                          ? 'border-copper-bright text-copper-bright'
                          : isHitBlk
                            ? 'border-tin/60 text-tin'
                            : 'border-chip-edge text-silk-dim',
                      )}
                    >
                      <span className="font-semibold">Blk {blk}</span>
                      <span className="text-[10px]">
                        {startByte === endByte ? `[${startByte}]` : `[${startByte}..${endByte}]`}
                      </span>
                    </motion.div>
                  )
                })}
              </div>
            )}

            {acc && (
              <div className="mt-3 border-t border-line pt-2 font-body text-[11px] text-silk-dim">
                {acc.hit
                  ? 'Served directly from L1 cache. Main memory idle.'
                  : `Block ${acc.blockNumber} streamed into Set ${acc.setIndex}, Way ${acc.wayIndex}.`}
              </div>
            )}
          </div>
        </div>
      </div>
    </BoardSurface>
  )
}
