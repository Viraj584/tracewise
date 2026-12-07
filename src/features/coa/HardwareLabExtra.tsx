import { Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { BoardPanel, SectionRule } from '@/components/ui/board'
import { cn } from '@/lib/utils'

/* ═══════════════════════════════════════════════════════════════════════════
   3. IEEE-754 FLOAT32 BIT INSPECTOR
   ═══════════════════════════════════════════════════════════════════════════ */

function floatToBits(v: number): number {
  const buf = new ArrayBuffer(4)
  new DataView(buf).setFloat32(0, v, false)
  return new DataView(buf).getUint32(0, false)
}

function bitsToFloat(bits: number): number {
  const buf = new ArrayBuffer(4)
  new DataView(buf).setUint32(0, bits >>> 0, false)
  return new DataView(buf).getFloat32(0, false)
}

const FLOAT_PRESETS: { label: string; value: number; why: string }[] = [
  { label: '0.1', value: 0.1, why: '1/10 is an infinite repeating binary fraction — rounded at bit 23.' },
  { label: '0.2', value: 0.2, why: 'Same mantissa as 0.1 with exponent incremented by +1.' },
  { label: '0.1 + 0.2', value: 0.1 + 0.2, why: 'Notice the last mantissa bit differs from literal 0.3!' },
  { label: '0.3', value: 0.3, why: 'Compare hex against 0.1 + 0.2 (0x3e99999a vs float64 rounding).' },
  { label: '-0.0', value: -0, why: 'Sign bit is 1 while exponent & mantissa are all 0.' },
  { label: 'Infinity', value: Infinity, why: 'Exponent is all 1s (255) and mantissa is 0.' },
  { label: 'NaN', value: NaN, why: 'Exponent is all 1s (255) and mantissa is non-zero.' },
  { label: 'Subnormal (min)', value: 1.401298464324817e-45, why: 'Exponent = 0, implicit leading bit becomes 0 instead of 1.' },
]

export function Float32Lab() {
  const [bits, setBits] = useState<number>(() => floatToBits(0.1))
  const [numDraft, setNumDraft] = useState('0.1')

  const sign = (bits >>> 31) & 1
  const expRaw = (bits >>> 23) & 0xff
  const fracRaw = bits & 0x7fffff
  const value = bitsToFloat(bits)
  const hex = '0x' + (bits >>> 0).toString(16).padStart(8, '0').toUpperCase()

  const kind =
    expRaw === 0xff
      ? fracRaw === 0
        ? sign
          ? 'Negative Infinity'
          : 'Positive Infinity'
        : 'NaN (Not a Number)'
      : expRaw === 0
        ? fracRaw === 0
          ? sign
            ? 'Negative Zero (-0.0)'
            : 'Positive Zero (+0.0)'
          : 'Subnormal (Denormalized)'
        : 'Normalized Float32'

  const exponent = expRaw === 0 ? -126 : expRaw - 127
  const mantissaVal = (expRaw === 0 ? 0 : 1) + fracRaw / 2 ** 23

  const toggleBit = (bitIdxFromLeft: number) => {
    const mask = (1 << (31 - bitIdxFromLeft)) >>> 0
    const next = (bits ^ mask) >>> 0
    setBits(next)
    setNumDraft(String(bitsToFloat(next)))
  }

  return (
    <BoardPanel className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex flex-wrap gap-1.5 font-mono text-[12px]">
          {FLOAT_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setBits(floatToBits(p.value))
                setNumDraft(Object.is(p.value, -0) ? '-0' : String(p.value))
              }}
              className="rounded-[4px] border border-line bg-mask-sunken px-2.5 py-1 text-silk-dim hover:border-copper hover:text-copper-bright"
            >
              {p.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            const parsed = numDraft.trim() === '-0' ? -0 : Number(numDraft)
            setBits(floatToBits(parsed))
          }}
          className="flex items-center gap-2 font-mono text-[12px]"
        >
          <input
            type="text"
            value={numDraft}
            onChange={(e) => setNumDraft(e.target.value)}
            aria-label="Decimal float input"
            className="h-8 w-28 rounded-[4px] border border-line bg-mask-sunken px-2 text-silk outline-none focus:border-copper"
          />
          <button type="submit" className="h-8 rounded-[4px] bg-copper px-3 font-semibold text-mask hover:bg-copper-bright">
            Encode
          </button>
        </form>
      </div>

      {/* 32 interactive bit switches */}
      <div className="mt-5">
        <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
          Click any of the 32 bits to flip it live · 1 Sign · 8 Exponent · 23 Mantissa
        </p>
        <div className="flex flex-wrap gap-3">
          {/* Sign bit */}
          <div>
            <div className="mb-1 font-mono text-[10px] uppercase text-led">Sign (1)</div>
            <button
              type="button"
              onClick={() => toggleBit(0)}
              className={cn(
                'grid size-8 place-items-center rounded-[4px] border font-mono text-[13px] font-bold',
                sign ? 'border-led bg-led text-white' : 'border-led/50 bg-mask-sunken text-led',
              )}
            >
              {sign}
            </button>
          </div>

          {/* 8 Exponent bits */}
          <div>
            <div className="mb-1 font-mono text-[10px] uppercase text-copper-bright">Exponent (8) · raw={expRaw} (bias 127)</div>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: 8 }, (_, i) => {
                const bit = (bits >>> (30 - i)) & 1
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleBit(1 + i)}
                    className={cn(
                      'grid size-8 place-items-center rounded-[4px] border font-mono text-[13px] font-bold',
                      bit ? 'border-copper-bright bg-copper text-mask' : 'border-copper/45 bg-mask-sunken text-silk-dim hover:border-copper',
                    )}
                  >
                    {bit}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 23 Mantissa bits */}
          <div className="min-w-0 flex-1">
            <div className="mb-1 font-mono text-[10px] uppercase text-ok">Mantissa / Fraction (23 bits)</div>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: 23 }, (_, i) => {
                const bit = (bits >>> (22 - i)) & 1
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleBit(9 + i)}
                    className={cn(
                      'grid size-7 place-items-center rounded-[4px] border font-mono text-[12px] font-bold',
                      bit ? 'border-ok bg-ok/25 text-ok' : 'border-line bg-mask-sunken text-silk-dim hover:border-ok/60',
                    )}
                  >
                    {bit}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live Decoded Telemetry */}
      <div className="mt-6 grid gap-4 md:grid-cols-3 font-mono">
        <div className="rounded-[6px] border border-copper/45 bg-mask-sunken p-4">
          <div className="text-[10.5px] uppercase text-copper">Decoded Value ({kind})</div>
          <div className="mt-1 break-all text-2xl font-bold text-silk">
            {Object.is(value, -0) ? '-0.0' : Number.isFinite(value) ? value.toPrecision(9) : String(value)}
          </div>
          <div className="mt-2 text-[11.5px] text-silk-dim">Raw hex: <strong className="text-copper-bright">{hex}</strong></div>
        </div>

        <div className="rounded-[6px] border border-line bg-mask-sunken p-4">
          <div className="text-[10.5px] uppercase text-silk-dim">IEEE-754 Formula</div>
          <div className="mt-1.5 text-[13.5px] text-silk">
            ({sign ? '−1' : '+1'}) × 2<sup className="text-copper-bright">{exponent}</sup> ×{' '}
            <span className="text-ok">{mantissaVal.toFixed(7)}</span>
          </div>
          <p className="mt-2 text-[11.5px] text-silk-dim">
            {expRaw === 0 ? 'Subnormal: no implicit leading 1.' : expRaw === 255 ? 'Special exponent (all 1s).' : 'Normalized: implicit leading 1.fraction.'}
          </p>
        </div>

        <div className="rounded-[6px] border border-line bg-mask-sunken p-4">
          <div className="text-[10.5px] uppercase text-silk-dim">Why 0.1 + 0.2 ≠ 0.3?</div>
          <p className="mt-1.5 font-body text-[13px] leading-snug text-silk-dim">
            In binary, 0.1 = 0.0001100110011… forever. Float32 truncates &amp; rounds at 23 fraction bits, so tiny rounding error (~10⁻⁸) accumulates when adding.
          </p>
        </div>
      </div>
    </BoardPanel>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   4. VIRTUAL MEMORY / TLB & PAGE TABLE WALKER
   ═══════════════════════════════════════════════════════════════════════════ */

interface PageTableEntry {
  vpn: number
  valid: boolean
  ppn: number
  perms: string
  note: string
}

const INITIAL_PAGE_TABLE: PageTableEntry[] = [
  { vpn: 0x0, valid: true, ppn: 0x5, perms: 'R-X', note: 'Program .text (code)' },
  { vpn: 0x1, valid: true, ppn: 0x2, perms: 'RW-', note: 'Heap allocation' },
  { vpn: 0x2, valid: false, ppn: 0x0, perms: '---', note: 'Swapped to disk (Page Fault!)' },
  { vpn: 0x3, valid: true, ppn: 0xb, perms: 'RW-', note: 'Shared library .data' },
  { vpn: 0x4, valid: true, ppn: 0x9, perms: 'R--', note: 'Read-only constants' },
  { vpn: 0x7, valid: true, ppn: 0xe, perms: 'RW-', note: 'User stack frame' },
]

interface TlbEntry {
  vpn: number
  ppn: number
  lastUsed: number
}

interface VmLog {
  va: number
  vpn: number
  offset: number
  outcome: 'TLB HIT' | 'PT HIT → TLB FILL' | 'PAGE FAULT → DISK LOAD'
  pa: number
}

export function VirtualMemoryLab() {
  const [pageTable, setPageTable] = useState<PageTableEntry[]>(INITIAL_PAGE_TABLE)
  const [tlb, setTlb] = useState<TlbEntry[]>([
    { vpn: 0x0, ppn: 0x5, lastUsed: 1 },
    { vpn: 0x7, ppn: 0xe, lastUsed: 2 },
  ])
  const [tick, setTick] = useState(2)
  const [vaText, setVaText] = useState('0x01A4')
  const [logs, setLogs] = useState<VmLog[]>([])

  const translate = (rawVa: number) => {
    const va = rawVa & 0xffff
    const vpn = (va >>> 12) & 0xf // 4-bit VPN (4 KB pages = 12-bit offset)
    const offset = va & 0xfff
    const nextTick = tick + 1
    setTick(nextTick)

    const hit = tlb.find((t) => t.vpn === vpn)
    if (hit) {
      setTlb((prev) => prev.map((t) => (t.vpn === vpn ? { ...t, lastUsed: nextTick } : t)))
      const pa = (hit.ppn << 12) | offset
      setLogs((prev) => [{ va, vpn, offset, outcome: 'TLB HIT' as const, pa }, ...prev].slice(0, 12))
      return
    }

    const pte = pageTable.find((p) => p.vpn === vpn)
    let ppn = pte?.ppn ?? ((vpn * 3 + 4) & 0xf)
    let outcome: VmLog['outcome'] = 'PT HIT → TLB FILL'

    if (!pte || !pte.valid) {
      outcome = 'PAGE FAULT → DISK LOAD'
      ppn = pte ? ((vpn + 6) & 0xf) : ((vpn * 3 + 4) & 0xf)
      setPageTable((prev) => {
        const exists = prev.some((p) => p.vpn === vpn)
        if (exists) return prev.map((p) => (p.vpn === vpn ? { ...p, valid: true, ppn, perms: 'RW-', note: 'Demand-paged from NVMe' } : p))
        return [...prev, { vpn, valid: true, ppn, perms: 'RW-', note: 'Newly mapped frame' }]
      })
    }

    // Fill 4-entry LRU TLB
    setTlb((prev) => {
      if (prev.length < 4) return [...prev, { vpn, ppn, lastUsed: nextTick }]
      let victimIdx = 0
      for (let i = 1; i < prev.length; i++) {
        if (prev[i].lastUsed < prev[victimIdx].lastUsed) victimIdx = i
      }
      return prev.map((t, idx) => (idx === victimIdx ? { vpn, ppn, lastUsed: nextTick } : t))
    })

    const pa = (ppn << 12) | offset
    setLogs((prev) => [{ va, vpn, offset, outcome, pa }, ...prev].slice(0, 12))
  }

  const last = logs[0]

  return (
    <BoardPanel className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex flex-wrap gap-1.5 font-mono text-[12px]">
          {[
            { label: 'TLB Hit (0x01A4)', va: 0x01a4 },
            { label: 'Page Table Walk (0x1040)', va: 0x1040 },
            { label: 'Page Fault (0x2200)', va: 0x2200 },
            { label: 'Stack Access (0x7FF0)', va: 0x7ff0 },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setVaText('0x' + p.va.toString(16).padStart(4, '0').toUpperCase())
                translate(p.va)
              }}
              className="rounded-[4px] border border-line bg-mask-sunken px-2.5 py-1 text-silk-dim hover:border-copper hover:text-copper-bright"
            >
              {p.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            const parsed = parseInt(vaText.trim(), 16)
            if (Number.isFinite(parsed)) translate(parsed)
          }}
          className="flex items-center gap-2 font-mono text-[12px]"
        >
          <input
            type="text"
            value={vaText}
            onChange={(e) => setVaText(e.target.value)}
            aria-label="Virtual address in hex"
            className="h-8 w-24 rounded-[4px] border border-line bg-mask-sunken px-2 text-silk outline-none focus:border-copper"
          />
          <button type="submit" className="inline-flex h-8 items-center gap-1 rounded-[4px] bg-copper px-3 font-semibold text-mask hover:bg-copper-bright">
            <Play className="size-3" aria-hidden /> Translate
          </button>
          <button
            type="button"
            onClick={() => {
              setPageTable(INITIAL_PAGE_TABLE)
              setTlb([
                { vpn: 0x0, ppn: 0x5, lastUsed: 1 },
                { vpn: 0x7, ppn: 0xe, lastUsed: 2 },
              ])
              setLogs([])
            }}
            className="inline-flex h-8 items-center gap-1 rounded-[4px] border border-line px-2.5 text-silk-dim hover:text-silk"
          >
            <RotateCcw className="size-3.5" aria-hidden /> Reset
          </button>
        </form>
      </div>

      {last && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-copper/50 bg-mask-sunken p-4 font-mono text-[13px]">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              VA <strong className="text-silk">0x{last.va.toString(16).padStart(4, '0').toUpperCase()}</strong>
            </span>
            <span className="text-copper-bright">→ VPN 0x{last.vpn.toString(16).toUpperCase()} | Offset 0x{last.offset.toString(16).padStart(3, '0').toUpperCase()}</span>
            <span>→</span>
            <span className="text-ok">
              PA <strong>0x{last.pa.toString(16).padStart(4, '0').toUpperCase()}</strong>
            </span>
          </div>
          <span
            className={cn(
              'rounded-[3px] px-2 py-0.5 text-[11px] font-bold',
              last.outcome === 'TLB HIT'
                ? 'bg-ok/20 text-ok'
                : last.outcome.startsWith('PT')
                  ? 'bg-copper/20 text-copper-bright'
                  : 'bg-led/20 text-led',
            )}
          >
            {last.outcome}
          </span>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2 font-mono text-[12px]">
        <div>
          <SectionRule title="4-Entry LRU TLB (On-Chip CAM)" note="1-cycle lookup before touching RAM" />
          <div className="space-y-1.5">
            {Array.from({ length: 4 }, (_, idx) => {
              const entry = tlb[idx]
              const isHit = Boolean(entry && last && entry.vpn === last.vpn)
              return (
                <div
                  key={idx}
                  className={cn(
                    'flex items-center justify-between rounded-[4px] border px-3 py-2',
                    !entry
                      ? 'border-dashed border-line-strong/75 bg-mask-sunken/35 text-silk-dim/85'
                      : isHit
                        ? 'border-ok bg-ok/15 text-ok'
                        : 'border-line bg-mask-sunken text-silk',
                  )}
                >
                  <span>SLOT {idx}</span>
                  <span>{entry ? `VPN 0x${entry.vpn.toString(16).toUpperCase()} → PPN 0x${entry.ppn.toString(16).toUpperCase()}` : 'EMPTY'}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div>
          <SectionRule title="RAM Page Table (4 KB pages)" note="OS kernel manages valid bits & frame mappings" />
          <div className="space-y-1.5">
            {pageTable.map((p) => (
              <div
                key={p.vpn}
                className={cn(
                  'flex flex-wrap items-center justify-between gap-2 rounded-[4px] border px-3 py-2',
                  last?.vpn === p.vpn ? 'border-copper bg-copper/10' : 'border-line bg-mask-sunken',
                )}
              >
                <span className="text-silk">
                  VPN <strong className="text-copper-bright">0x{p.vpn.toString(16).toUpperCase()}</strong> →{' '}
                  {p.valid ? `PPN 0x${p.ppn.toString(16).toUpperCase()}` : 'DISK'}
                </span>
                <span className="text-[11px] text-silk-dim">
                  [{p.perms}] {p.note}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BoardPanel>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   5. 5-STAGE CPU PIPELINE HAZARD VISUALIZER (IF -> ID -> EX -> MEM -> WB)
   ═══════════════════════════════════════════════════════════════════════════ */

interface PipeInst {
  asm: string
  rd?: string
  rs1?: string
  rs2?: string
  isLoad?: boolean
}

const PIPE_PROGRAMS: { id: string; label: string; desc: string; code: PipeInst[] }[] = [
  {
    id: 'raw-alu',
    label: 'ALU-to-ALU RAW Hazard',
    desc: 'SUB reads x1 right after ADD writes x1. Forwarding eliminates 2 stall bubbles completely!',
    code: [
      { asm: 'ADD x1, x2, x3', rd: 'x1', rs1: 'x2', rs2: 'x3' },
      { asm: 'SUB x4, x1, x5', rd: 'x4', rs1: 'x1', rs2: 'x5' },
      { asm: 'AND x6, x4, x7', rd: 'x6', rs1: 'x4', rs2: 'x7' },
      { asm: 'OR  x8, x6, x9', rd: 'x8', rs1: 'x6', rs2: 'x9' },
    ],
  },
  {
    id: 'load-use',
    label: 'Load-Use Hazard (LW → ADD)',
    desc: 'Data from LW arrives after MEM, so even WITH forwarding, 1 mandatory stall bubble is required.',
    code: [
      { asm: 'LW  x1, 0(x10)', rd: 'x1', rs1: 'x10', isLoad: true },
      { asm: 'ADD x2, x1, x3', rd: 'x2', rs1: 'x1', rs2: 'x3' },
      { asm: 'SW  x2, 4(x10)', rs1: 'x2', rs2: 'x10' },
      { asm: 'ADD x5, x6, x7', rd: 'x5', rs1: 'x6', rs2: 'x7' },
    ],
  },
  {
    id: 'independent',
    label: 'Independent Stream (Ideal 1.0 CPI)',
    desc: 'Zero data dependencies: all 5 stages stay 100% saturated every cycle.',
    code: [
      { asm: 'ADD x1, x2, x3', rd: 'x1', rs1: 'x2', rs2: 'x3' },
      { asm: 'SUB x4, x5, x6', rd: 'x4', rs1: 'x5', rs2: 'x6' },
      { asm: 'XOR x7, x8, x9', rd: 'x7', rs1: 'x8', rs2: 'x9' },
      { asm: 'OR  x10, x11, x12', rd: 'x10', rs1: 'x11', rs2: 'x12' },
    ],
  },
]

const STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'] as const

function buildPipelineTimeline(insts: PipeInst[], forwarding: boolean) {
  const rows: { asm: string; cells: Record<number, string>; fwdCycles: Set<number> }[] = []
  let prevExCycle: Record<string, { cycle: number; isLoad: boolean }> = {}
  let prevStart = 1

  for (const inst of insts) {
    const deps = [inst.rs1, inst.rs2].filter((r): r is string => Boolean(r))
    const ifCycle = prevStart
    let idCycle = ifCycle + 1
    let stalls = 0
    const fwdCycles = new Set<number>()

    for (const reg of deps) {
      const prod = prevExCycle[reg]
      if (!prod) continue
      // Need data at EX cycle (= idCycle + 1)
      const neededAtEx = idCycle + 1
      const readyCycle = forwarding ? (prod.isLoad ? prod.cycle + 2 : prod.cycle + 1) : prod.cycle + 3
      if (readyCycle > neededAtEx) {
        stalls = Math.max(stalls, readyCycle - neededAtEx)
      }
      if (forwarding && prod.cycle + 1 <= neededAtEx + stalls && prod.cycle + 3 > neededAtEx + stalls) {
        fwdCycles.add(neededAtEx + stalls)
      }
    }

    const cells: Record<number, string> = {}
    cells[ifCycle] = 'IF'
    cells[idCycle] = 'ID'
    for (let s = 1; s <= stalls; s++) cells[idCycle + s] = 'STALL'
    const exCycle = idCycle + stalls + 1
    cells[exCycle] = 'EX'
    cells[exCycle + 1] = 'MEM'
    cells[exCycle + 2] = 'WB'

    if (inst.rd) {
      prevExCycle = { ...prevExCycle, [inst.rd]: { cycle: exCycle, isLoad: Boolean(inst.isLoad) } }
    }
    prevStart = ifCycle + 1 + stalls
    rows.push({ asm: inst.asm, cells, fwdCycles })
  }

  const maxCycle = Math.max(...rows.flatMap((r) => Object.keys(r.cells).map(Number)))
  const totalStalls = rows.reduce((n, r) => n + Object.values(r.cells).filter((v) => v === 'STALL').length, 0)
  return { rows, maxCycle, totalStalls }
}

export function PipelineLab() {
  const [progId, setProgId] = useState(PIPE_PROGRAMS[0].id)
  const [forwarding, setForwarding] = useState(true)

  const prog = PIPE_PROGRAMS.find((p) => p.id === progId) ?? PIPE_PROGRAMS[0]
  const { rows, maxCycle, totalStalls } = buildPipelineTimeline(prog.code, forwarding)
  const cpi = (maxCycle / prog.code.length).toFixed(2)

  return (
    <BoardPanel className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex flex-wrap gap-1.5 font-mono text-[12px]">
          {PIPE_PROGRAMS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProgId(p.id)}
              className={cn(
                'rounded-[4px] border px-2.5 py-1 transition-colors',
                progId === p.id ? 'border-copper bg-copper font-bold text-mask' : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setForwarding((f) => !f)}
          aria-pressed={forwarding}
          className={cn(
            'rounded-[4px] border px-3 py-1.5 font-mono text-[12px] font-semibold transition-colors',
            forwarding ? 'border-ok bg-ok/15 text-ok' : 'border-led bg-led/15 text-led',
          )}
        >
          EX/MEM Forwarding: {forwarding ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-silk-dim">
        <span>{prog.desc}</span>
        <span className="font-mono text-[12px]">
          Total cycles: <strong className="text-silk">{maxCycle}</strong> · Stalls:{' '}
          <strong className={totalStalls > 0 ? 'text-led' : 'text-ok'}>{totalStalls}</strong> · CPI:{' '}
          <strong className="text-copper-bright">{cpi}</strong>
        </span>
      </div>

      <div className="mt-4 overflow-x-auto pb-1">
        <table className="w-full min-w-[680px] border-collapse font-mono text-[12px]">
          <thead>
            <tr className="border-b border-line text-silk-dim">
              <th className="py-2 pr-4 text-left">Instruction</th>
              {Array.from({ length: maxCycle }, (_, i) => (
                <th key={i} className="px-1.5 py-2 text-center">
                  C{i + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {rows.map((r, rIdx) => (
              <tr key={rIdx}>
                <td className="whitespace-nowrap py-2.5 pr-4 font-semibold text-silk">{r.asm}</td>
                {Array.from({ length: maxCycle }, (_, cIdx) => {
                  const cyc = cIdx + 1
                  const st = r.cells[cyc]
                  const isFwd = r.fwdCycles.has(cyc)
                  return (
                    <td key={cyc} className="px-1 py-1.5 text-center">
                      {st ? (
                        <span
                          className={cn(
                            'inline-block min-w-[44px] rounded-[3px] border px-1.5 py-1 text-[11px] font-bold',
                            st === 'STALL'
                              ? 'border-led bg-led/20 text-led'
                              : isFwd
                                ? 'border-ok bg-ok/20 text-ok shadow-[0_0_10px_-3px_rgba(79,208,138,0.8)]'
                                : st === 'EX'
                                  ? 'border-copper bg-copper/20 text-copper-bright'
                                  : 'border-line-strong bg-mask-sunken text-silk',
                          )}
                          title={isFwd ? 'Bypassed via EX/MEM forwarding bus' : undefined}
                        >
                          {st}
                          {isFwd ? '⚡' : ''}
                        </span>
                      ) : (
                        <span className="text-silk-dim/25">·</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap gap-4 font-mono text-[11px] text-silk-dim">
        {STAGES.map((s) => (
          <span key={s}>
            <strong className="text-silk">{s}</strong>:{' '}
            {s === 'IF' ? 'Fetch' : s === 'ID' ? 'Decode' : s === 'EX' ? 'Execute' : s === 'MEM' ? 'Memory' : 'Writeback'}
          </span>
        ))}
        <span className="text-ok">⚡ = Forwarded bypass</span>
        <span className="text-led">STALL = Pipeline bubble</span>
      </div>
    </BoardPanel>
  )
}
