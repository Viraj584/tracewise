import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { Inputs, Step } from '../model'
import { BoardSurface, PadBadge } from './pcbPrimitives'

interface PagingSnapshot {
  pageSize: number
  frameCount: number
  tlbCapacity: number
  frames: (number | null)[]
  fifoNext: number
  tlb: { vpn: number; frame: number }[]
  seenVpns: number[]
  tlbHits: number
  ptHits: number
  faults: number
  current: {
    address: number
    vpn: number
    offset: number
    frame: number
    physicalAddress: number
    outcome: 'tlb-hit' | 'pt-hit' | 'fault'
    evictedVpn: number | null
  } | null
}

function replayPaging(inputs: Inputs, position: number): PagingSnapshot {
  const pageSize = Number(inputs.size) || 16
  const frameCount = Math.max(1, Math.min(16, Number(inputs.frames) || 3))
  const tlbCapacity = Math.max(1, Math.min(16, Number(inputs.capacity) || 2))
  const addrs = inputs.trace
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)

  const frames: (number | null)[] = Array(frameCount).fill(null)
  const tlbVpns: number[] = []
  const seen = new Set<number>()
  let next = 0
  let faults = 0
  let tlbHits = 0
  let ptHits = 0
  let current: PagingSnapshot['current'] = null

  const count = Math.min(position, addrs.length)
  for (let i = 0; i < count; i++) {
    const address = addrs[i]
    const vpn = Math.floor(address / pageSize)
    const offset = address % pageSize
    seen.add(vpn)

    const tlbPos = tlbVpns.indexOf(vpn)
    let frame = frames.indexOf(vpn)
    let outcome: 'tlb-hit' | 'pt-hit' | 'fault' = 'tlb-hit'
    let evictedVpn: number | null = null

    if (tlbPos >= 0) {
      tlbHits++
      tlbVpns.splice(tlbPos, 1)
    } else if (frame >= 0) {
      ptHits++
      outcome = 'pt-hit'
    } else {
      outcome = 'fault'
      faults++
      frame = next
      const old = frames[frame]
      if (old !== null) {
        evictedVpn = old
        const stale = tlbVpns.indexOf(old)
        if (stale >= 0) tlbVpns.splice(stale, 1)
      }
      frames[frame] = vpn
      next = (next + 1) % frameCount
    }

    tlbVpns.push(vpn)
    if (tlbVpns.length > tlbCapacity) tlbVpns.shift()

    if (i === count - 1) {
      current = {
        address,
        vpn,
        offset,
        frame,
        physicalAddress: frame * pageSize + offset,
        outcome,
        evictedVpn,
      }
    }
  }

  return {
    pageSize,
    frameCount,
    tlbCapacity,
    frames,
    fifoNext: next,
    tlb: tlbVpns.map((vpn) => ({ vpn, frame: frames.indexOf(vpn) })),
    seenVpns: [...seen].sort((a, b) => a - b),
    tlbHits,
    ptHits,
    faults,
    current,
  }
}

export function PagingVisual({
  inputs,
  position,
}: {
  inputs: Inputs
  steps: Step[]
  position: number
}) {
  const reduced = Boolean(useReducedMotion())
  const snap = useMemo(() => replayPaging(inputs, position), [inputs, position])
  const cur = snap.current
  const isFault = cur?.outcome === 'fault'

  return (
    <BoardSurface
      designator="U8 MMU"
      subtitle={`Page size ${snap.pageSize} B, ${snap.frameCount} physical frames, ${snap.tlbCapacity}-entry TLB`}
      status={
        cur ? (
          <PadBadge tone={isFault ? 'led' : cur.outcome === 'tlb-hit' ? 'tin' : 'copper'}>
            {isFault
              ? cur.evictedVpn !== null
                ? `PAGE FAULT (evict VPN ${cur.evictedVpn})`
                : 'PAGE FAULT'
              : cur.outcome === 'tlb-hit'
                ? 'TLB HIT'
                : 'TLB MISS -> PT HIT'}
          </PadBadge>
        ) : (
          <PadBadge tone="neutral">Mappings empty</PadBadge>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {/* Page fault LED alert flash banner */}
        {isFault && (
          <motion.div
            key={`fault-${position}`}
            initial={reduced ? false : { opacity: 0.25, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.28 }}
            className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-led bg-led/15 px-3 py-2 font-mono text-xs text-led"
          >
            <span className="flex items-center gap-2 font-bold">
              <span className="size-2.5 rounded-full bg-led" aria-hidden="true" />
              PAGE FAULT TRAP: VPN {cur.vpn} not resident in physical memory
            </span>
            <span>
              {cur.evictedVpn !== null
                ? `FIFO evicts VPN ${cur.evictedVpn} -> loads frame ${cur.frame}`
                : `Allocated free frame ${cur.frame}`}
            </span>
          </motion.div>
        )}

        {/* Top Virtual -> Physical translation bus */}
        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-center">
          {/* Virtual Address split */}
          <div className="rounded-[4px] border border-line-strong bg-mask-sunken p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-mono font-semibold text-copper">VIRTUAL ADDRESS</span>
              <span className="font-mono text-silk">{cur ? cur.address : '—'}</span>
            </div>
            <div className="grid grid-cols-2 overflow-hidden rounded-[3px] border border-line-strong font-mono text-xs">
              <div className="border-r border-line-strong bg-copper/18 px-2 py-1.5 text-center">
                <div className="text-[10px] text-copper-bright">VPN</div>
                <div className="font-bold text-silk">{cur ? cur.vpn : '—'}</div>
              </div>
              <div className="bg-tin/12 px-2 py-1.5 text-center">
                <div className="text-[10px] text-tin">OFFSET</div>
                <div className="font-bold text-tin">{cur ? cur.offset : '—'}</div>
              </div>
            </div>
          </div>

          <div className="hidden font-mono text-sm font-bold text-copper md:block" aria-hidden="true">
            ──▶
          </div>

          {/* Physical Address result */}
          <div
            className={cn(
              'rounded-[4px] border p-2.5',
              isFault
                ? 'border-led bg-mask-sunken'
                : cur
                  ? 'border-tin/80 bg-mask-sunken'
                  : 'border-line-strong bg-mask-sunken',
            )}
          >
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-mono font-semibold text-tin">PHYSICAL ADDRESS</span>
              <span className="font-mono font-bold text-silk">
                {cur ? cur.physicalAddress : '—'}
              </span>
            </div>
            <div className="grid grid-cols-2 overflow-hidden rounded-[3px] border border-line-strong font-mono text-xs">
              <div className="border-r border-line-strong bg-tin/15 px-2 py-1.5 text-center">
                <div className="text-[10px] text-tin">FRAME</div>
                <div className="font-bold text-tin">{cur ? cur.frame : '—'}</div>
              </div>
              <div className="bg-chip px-2 py-1.5 text-center">
                <div className="text-[10px] text-silk-dim">OFFSET</div>
                <div className="font-bold text-chip-ink">{cur ? cur.offset : '—'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Stage hardware pipeline: TLB -> Page Table -> Physical Memory Column */}
        <div className="grid gap-3 md:grid-cols-3">
          {/* Stage 1: TLB */}
          <div
            className={cn(
              'flex flex-col rounded-[4px] border bg-mask-raised/75 p-3',
              cur?.outcome === 'tlb-hit' ? 'border-tin' : 'border-line-strong',
            )}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-copper">
                1. TLB (LRU)
              </span>
              <span className="font-mono text-[10px] text-silk-dim">
                {snap.tlb.length}/{snap.tlbCapacity}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-1.5">
              {Array.from({ length: snap.tlbCapacity }, (_, idx) => {
                // Show most recent at top
                const entry = snap.tlb[snap.tlb.length - 1 - idx]
                const isActive = entry && cur?.vpn === entry.vpn
                return (
                  <div
                    key={idx}
                    className={cn(
                      'flex items-center justify-between rounded-[3px] border bg-chip px-2.5 py-1.5 font-mono text-xs',
                      isActive && cur?.outcome === 'tlb-hit'
                        ? 'border-tin bg-tin/15 text-tin'
                        : isActive
                          ? 'border-copper-bright bg-copper/15 text-copper-bright'
                          : entry
                            ? 'border-chip-edge text-chip-ink'
                            : 'border-dashed border-line text-silk-dim/50',
                    )}
                  >
                    <span>{entry ? `VPN ${entry.vpn}` : 'Empty'}</span>
                    <span>{entry ? `-> F${entry.frame}` : '—'}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Stage 2: Page Table */}
          <div
            className={cn(
              'flex flex-col rounded-[4px] border bg-mask-raised/75 p-3',
              cur?.outcome === 'pt-hit'
                ? 'border-copper-bright'
                : isFault
                  ? 'border-led'
                  : 'border-line-strong',
            )}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-copper">
                2. PAGE TABLE
              </span>
              <span className="font-mono text-[10px] text-silk-dim">
                {cur?.outcome === 'tlb-hit' ? 'Bypassed' : cur ? 'Walked' : 'Idle'}
              </span>
            </div>

            {snap.seenVpns.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-[3px] border border-dashed border-line p-3 font-mono text-[11px] text-silk-dim">
                No VPNs translated yet
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-1.5">
                {snap.seenVpns.map((vpn) => {
                  const frameIdx = snap.frames.indexOf(vpn)
                  const valid = frameIdx >= 0
                  const isActive = cur?.vpn === vpn
                  const wasJustEvicted = isFault && cur?.evictedVpn === vpn
                  return (
                    <div
                      key={vpn}
                      className={cn(
                        'flex items-center justify-between rounded-[3px] border bg-chip px-2.5 py-1.5 font-mono text-xs',
                        wasJustEvicted
                          ? 'border-led/70 bg-led/10 text-led'
                          : isActive && isFault
                            ? 'border-led bg-led/15 text-led'
                            : isActive && cur?.outcome === 'pt-hit'
                              ? 'border-copper-bright bg-copper/15 text-copper-bright'
                              : valid
                                ? 'border-chip-edge text-chip-ink'
                                : 'border-line text-silk-dim/60',
                      )}
                    >
                      <span>VPN {vpn}</span>
                      <span className="flex items-center gap-2">
                        <span className="text-[10px]">V={valid ? 1 : 0}</span>
                        <span className="font-bold">{valid ? `F${frameIdx}` : 'Disk'}</span>
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Stage 3: Physical Memory Column */}
          <div className="flex flex-col rounded-[4px] border border-line-strong bg-mask-sunken p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-tin">
                3. PHYSICAL RAM
              </span>
              <span className="font-mono text-[10px] text-silk-dim">FIFO frames</span>
            </div>

            <div className="flex flex-1 flex-col gap-1.5">
              {snap.frames.map((residentVpn, fIdx) => {
                const isTarget = cur?.frame === fIdx
                const isNextVictim = snap.fifoNext === fIdx
                return (
                  <motion.div
                    key={`${fIdx}-${isTarget && isFault ? position : 'f'}`}
                    initial={isTarget && isFault && !reduced ? { x: -8, opacity: 0.4 } : false}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: reduced ? 0 : 0.25 }}
                    className={cn(
                      'flex items-center justify-between rounded-[3px] border bg-chip px-2.5 py-1.5 font-mono text-xs',
                      isTarget && isFault
                        ? 'border-led bg-led/15 text-led'
                        : isTarget
                          ? 'border-tin bg-tin/18 text-tin'
                          : residentVpn !== null
                            ? 'border-chip-edge text-chip-ink'
                            : 'border-dashed border-line text-silk-dim/50',
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold">F{fIdx}</span>
                      {isNextVictim && (
                        <span className="rounded-[2px] border border-line-strong px-1 text-[9px] text-silk-dim">
                          next
                        </span>
                      )}
                    </div>
                    <span>
                      {residentVpn !== null ? `VPN ${residentVpn}` : 'Free'}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Running translation stats strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-line bg-mask-sunken/80 px-3 py-2 font-mono text-xs">
          <span className="text-silk-dim">
            TLB hits: <strong className="text-tin">{snap.tlbHits}</strong>
          </span>
          <span className="text-silk-dim">
            Page-table hits: <strong className="text-copper-bright">{snap.ptHits}</strong>
          </span>
          <span className="text-silk-dim">
            Page faults: <strong className={snap.faults > 0 ? 'text-led' : 'text-silk'}>{snap.faults}</strong>
          </span>
        </div>
      </div>
    </BoardSurface>
  )
}
