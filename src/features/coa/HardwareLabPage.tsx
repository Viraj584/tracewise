import { ArrowLeft, Binary, Cpu, GitCommitHorizontal, HardDrive, Layers, Play, RotateCcw, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { BoardPanel, SectionRule } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { cn } from '@/lib/utils'
import { Float32Lab, PipelineLab, VirtualMemoryLab } from './HardwareLabExtra'

type LabTab = 'alu' | 'cache' | 'float' | 'vm' | 'pipeline'

export default function HardwareLabPage() {
  const [tab, setTab] = useState<LabTab>('alu')

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <nav aria-label="Breadcrumb" className="pt-8 font-mono text-[12.5px] text-silk-dim">
        <Link to="/coa" className="inline-flex items-center gap-1.5 hover:text-copper-bright">
          <ArrowLeft className="size-3.5" aria-hidden /> Computer Architecture
        </Link>
        <span className="mx-2">/</span>
        <span className="text-silk">Interactive Hardware Lab</span>
      </nav>

      <PageHeader
        title="Interactive Hardware Workbench"
        lede="5 live offline hardware sandboxes: 4-bit ripple-carry ALU, Direct vs 2-Way CPU Cache, IEEE-754 Float32 bit inspector, Virtual Memory TLB walker, and 5-Stage CPU Pipeline."
      />

      <div className="mb-6 flex flex-wrap gap-2 font-mono text-[12.5px]">
        {(
          [
            ['alu', '4-Bit ALU & Gates', Zap],
            ['cache', 'CPU Cache Simulator', Layers],
            ['float', 'IEEE-754 Float32', Binary],
            ['vm', 'Virtual Memory & TLB', HardDrive],
            ['pipeline', '5-Stage Pipeline', GitCommitHorizontal],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              'inline-flex items-center gap-2 rounded-[5px] border px-3.5 py-2 transition-colors',
              tab === id
                ? 'border-copper bg-copper/15 font-semibold text-copper-bright'
                : 'border-line bg-mask-raised/50 text-silk-dim hover:border-copper/60 hover:text-silk',
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      {tab === 'alu' && <AluWorkbench />}
      {tab === 'cache' && <CacheSimulator />}
      {tab === 'float' && <Float32Lab />}
      {tab === 'vm' && <VirtualMemoryLab />}
      {tab === 'pipeline' && <PipelineLab />}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   1. 4-BIT RIPPLE-CARRY ALU & LOGIC GATE BENCH
   ═══════════════════════════════════════════════════════════════════════════ */

type AluOp = 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'NAND'

const ALU_OPS: { id: AluOp; label: string; desc: string }[] = [
  { id: 'ADD', label: 'ADD (A + B + Cin)', desc: '4 cascaded full adders; carry ripples from bit 0 → bit 3.' },
  { id: 'SUB', label: 'SUB (A − B)', desc: '2’s complement subtraction: A + (~B) + 1.' },
  { id: 'AND', label: 'AND (A & B)', desc: 'Outputs 1 only where both input switches are HIGH.' },
  { id: 'OR', label: 'OR (A | B)', desc: 'Outputs 1 wherever either input switch is HIGH.' },
  { id: 'XOR', label: 'XOR (A ^ B)', desc: 'Outputs 1 where inputs differ — the sum half of an adder.' },
  { id: 'NAND', label: 'NAND (~(A & B))', desc: 'Universal gate: every digital computer can be built from NANDs alone.' },
]

function AluWorkbench() {
  const [aBits, setABits] = useState<[number, number, number, number]>([0, 1, 0, 1]) // bit3..bit0 = 5
  const [bBits, setBBits] = useState<[number, number, number, number]>([0, 0, 1, 1]) // bit3..bit0 = 3
  const [cin, setCin] = useState(0)
  const [op, setOp] = useState<AluOp>('ADD')

  const toggleBit = (which: 'A' | 'B', idx: number) => {
    const setter = which === 'A' ? setABits : setBBits
    setter((prev) => {
      const next = [...prev] as [number, number, number, number]
      next[idx] = next[idx] ? 0 : 1
      return next
    })
  }

  // Compute bit-by-bit from LSB (index 3) to MSB (index 0)
  const outBits: [number, number, number, number] = [0, 0, 0, 0]
  const carries: number[] = [0, 0, 0, 0, 0] // carries[4] = initial Cin, carries[0] = final Cout
  const effCin = op === 'SUB' ? 1 : op === 'ADD' ? cin : 0
  carries[4] = effCin

  for (let i = 3; i >= 0; i--) {
    const a = aBits[i]
    const b = bBits[i]
    if (op === 'ADD' || op === 'SUB') {
      const bIn = op === 'SUB' ? (b ^ 1) : b
      const sum = a + bIn + carries[i + 1]
      outBits[i] = sum & 1
      carries[i] = sum >> 1
    } else if (op === 'AND') {
      outBits[i] = a & b
    } else if (op === 'OR') {
      outBits[i] = a | b
    } else if (op === 'XOR') {
      outBits[i] = a ^ b
    } else {
      outBits[i] = (a & b) ^ 1
    }
  }

  const toUnsigned = (bits: readonly number[]) => bits[0] * 8 + bits[1] * 4 + bits[2] * 2 + bits[3]
  const toSigned = (u: number) => (u >= 8 ? u - 16 : u)

  const aVal = toUnsigned(aBits)
  const bVal = toUnsigned(bBits)
  const outVal = toUnsigned(outBits)
  const cout = op === 'ADD' || op === 'SUB' ? carries[0] : 0
  const overflow = op === 'ADD' || op === 'SUB' ? Number(carries[0] !== carries[1]) : 0
  const zeroFlag = Number(outVal === 0)
  const negFlag = outBits[0]

  const truthRows = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ] as const

  const evalSingleBit = (a: number, b: number) => {
    if (op === 'AND') return { out: a & b, c: 0 }
    if (op === 'OR') return { out: a | b, c: 0 }
    if (op === 'XOR') return { out: a ^ b, c: 0 }
    if (op === 'NAND') return { out: (a & b) ^ 1, c: 0 }
    const bIn = op === 'SUB' ? (b ^ 1) : b
    const s = a + bIn + effCin
    return { out: s & 1, c: s >> 1 }
  }

  return (
    <div className="space-y-6">
      <BoardPanel className="p-5">
        {/* Op selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex flex-wrap gap-1.5 font-mono text-[12px]">
            {ALU_OPS.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setOp(o.id)}
                className={cn(
                  'rounded-[4px] border px-2.5 py-1 transition-colors',
                  op === o.id
                    ? 'border-copper bg-copper font-bold text-mask'
                    : 'border-line bg-mask-sunken text-silk-dim hover:border-copper/60 hover:text-silk',
                )}
              >
                {o.id}
              </button>
            ))}
          </div>
          <p className="font-mono text-[12px] text-silk-dim">{ALU_OPS.find((o) => o.id === op)?.desc}</p>
        </div>

        {/* Interactive DIP Switches + Readouts */}
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ['A', aBits, aVal],
                  ['B', bBits, bVal],
                ] as const
              ).map(([label, bits, val]) => (
                <div key={label} className="rounded-[6px] border border-line bg-mask-sunken/70 p-3.5">
                  <div className="flex items-center justify-between font-mono text-[11.5px]">
                    <span className="font-semibold text-copper">REGISTER {label} (4-BIT DIP)</span>
                    <span className="text-silk-dim">
                      dec <strong className="text-silk">{val}</strong> · hex <strong className="text-silk">0x{val.toString(16).toUpperCase()}</strong>
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {bits.map((bit, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleBit(label, idx)}
                        aria-pressed={Boolean(bit)}
                        className={cn(
                          'flex flex-col items-center rounded-[5px] border py-2.5 font-mono transition-all',
                          bit
                            ? 'border-copper-bright bg-copper text-mask shadow-[0_0_16px_-4px_var(--copper-glow)]'
                            : 'border-line bg-mask text-silk-dim hover:border-copper/60',
                        )}
                      >
                        <span className="text-[10px] opacity-75">
                          {label}
                          {3 - idx}
                        </span>
                        <span className="mt-0.5 text-xl font-bold tabular-nums">{bit}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {op === 'ADD' && (
              <div className="mt-3 flex items-center gap-3 font-mono text-[12px]">
                <button
                  type="button"
                  onClick={() => setCin((c) => (c ? 0 : 1))}
                  className={cn(
                    'rounded-[4px] border px-3 py-1.5 transition-colors',
                    cin ? 'border-copper-bright bg-copper font-bold text-mask' : 'border-line bg-mask-sunken text-silk-dim hover:border-copper',
                  )}
                >
                  Carry-In (Cin): {cin}
                </button>
                <span className="text-silk-dim">Toggle Cin to see carry ripple all the way across all 4 adders.</span>
              </div>
            )}

            {/* Live PCB Trace Schematic (SVG) */}
            <div className="mt-5 overflow-x-auto rounded-[6px] border border-line bg-mask-sunken p-4">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
                Live copper trace schematic · glowing trace = logic HIGH (5V)
              </p>
              <svg viewBox="0 0 680 230" className="h-auto w-full min-w-[540px]" role="img" aria-label="4-bit ALU live signal schematic">
                {/* Carry chain trace from right (bit 0) to left (bit 3) */}
                {(op === 'ADD' || op === 'SUB') &&
                  [3, 2, 1, 0].map((idx) => {
                    const x = 110 + idx * 145
                    const cInHigh = carries[idx + 1] === 1
                    const cOutHigh = carries[idx] === 1
                    return (
                      <g key={`c-${idx}`}>
                        {idx === 3 && (
                          <>
                            <line
                              x1={x + 88}
                              y1={115}
                              x2={x + 48}
                              y2={115}
                              stroke={cInHigh ? 'var(--copper-bright)' : 'var(--line-strong)'}
                              strokeWidth={cInHigh ? 3 : 1.5}
                            />
                            <text x={x + 92} y={119} fill="var(--silk-dim)" fontSize="10" fontFamily="monospace">
                              Cin={carries[4]}
                            </text>
                          </>
                        )}
                        <line
                          x1={x - 48}
                          y1={115}
                          x2={x - 97}
                          y2={115}
                          stroke={cOutHigh ? 'var(--copper-bright)' : 'var(--line-strong)'}
                          strokeWidth={cOutHigh ? 3.2 : 1.5}
                        />
                        {cOutHigh && (
                          <circle cx={x - 72} cy={115} r={3.5} fill="var(--copper-bright)" />
                        )}
                        {idx === 0 && (
                          <text x={14} y={119} fill={cOutHigh ? 'var(--copper-bright)' : 'var(--silk-dim)'} fontSize="10" fontFamily="monospace">
                            Cout={cout}
                          </text>
                        )}
                      </g>
                    )
                  })}

                {/* 4 Bit-Slice ALU Chips */}
                {[0, 1, 2, 3].map((idx) => {
                  const x = 110 + idx * 145
                  const aHigh = aBits[idx] === 1
                  const bHigh = bBits[idx] === 1
                  const outHigh = outBits[idx] === 1
                  return (
                    <g key={idx}>
                      {/* Input A trace */}
                      <line
                        x1={x - 18}
                        y1={24}
                        x2={x - 18}
                        y2={84}
                        stroke={aHigh ? 'var(--copper-bright)' : 'var(--line-strong)'}
                        strokeWidth={aHigh ? 3 : 1.6}
                      />
                      <circle cx={x - 18} cy={24} r={5} fill={aHigh ? 'var(--copper-bright)' : 'var(--mask-raised)'} stroke="var(--copper)" />
                      <text x={x - 18} y={14} textAnchor="middle" fill={aHigh ? 'var(--copper-bright)' : 'var(--silk-dim)'} fontSize="11" fontFamily="monospace">
                        A{3 - idx}={aBits[idx]}
                      </text>

                      {/* Input B trace */}
                      <line
                        x1={x + 18}
                        y1={24}
                        x2={x + 18}
                        y2={84}
                        stroke={bHigh ? 'var(--copper-bright)' : 'var(--line-strong)'}
                        strokeWidth={bHigh ? 3 : 1.6}
                      />
                      <circle cx={x + 18} cy={24} r={5} fill={bHigh ? 'var(--copper-bright)' : 'var(--mask-raised)'} stroke="var(--copper)" />
                      <text x={x + 18} y={14} textAnchor="middle" fill={bHigh ? 'var(--copper-bright)' : 'var(--silk-dim)'} fontSize="11" fontFamily="monospace">
                        B{3 - idx}={bBits[idx]}
                      </text>

                      {/* IC Package */}
                      <rect
                        x={x - 48}
                        y={84}
                        width={96}
                        height={62}
                        rx={5}
                        fill="var(--chip)"
                        stroke={outHigh ? 'var(--copper-bright)' : 'var(--chip-edge)'}
                        strokeWidth={outHigh ? 2 : 1.2}
                      />
                      <text x={x} y={110} textAnchor="middle" fill="var(--copper)" fontSize="10" fontFamily="monospace">
                        U{3 - idx} · {op}
                      </text>
                      <text x={x} y={129} textAnchor="middle" fill="var(--chip-ink)" fontSize="12" fontWeight="700" fontFamily="monospace">
                        BIT {3 - idx}
                      </text>

                      {/* Output trace + LED */}
                      <line
                        x1={x}
                        y1={146}
                        x2={x}
                        y2={192}
                        stroke={outHigh ? 'var(--ok)' : 'var(--line-strong)'}
                        strokeWidth={outHigh ? 3.2 : 1.6}
                      />
                      <circle
                        cx={x}
                        cy={198}
                        r={10}
                        fill={outHigh ? 'var(--ok)' : 'var(--mask-raised)'}
                        stroke={outHigh ? 'var(--ok)' : 'var(--line-strong)'}
                        strokeWidth={1.6}
                      />
                      <text
                        x={x}
                        y={202}
                        textAnchor="middle"
                        fill={outHigh ? 'var(--mask)' : 'var(--silk-dim)'}
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        {outBits[idx]}
                      </text>
                      <text x={x} y={222} textAnchor="middle" fill="var(--silk-dim)" fontSize="10" fontFamily="monospace">
                        OUT{3 - idx}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          </div>

          {/* Right side: Result Register, CPU Flags, and Interactive Truth Table */}
          <div className="space-y-4">
            <div className="rounded-[6px] border border-copper/50 bg-mask-sunken/85 p-4">
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
                <Cpu className="size-3.5" aria-hidden /> ALU Output Register
              </p>
              <div className="mt-2 font-mono text-3xl font-bold tracking-[0.18em] text-silk tabular-nums">
                {outBits.join('')}
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 font-mono text-[12px]">
                <div>
                  <dt className="text-[10.5px] text-silk-dim">UNSIGNED</dt>
                  <dd className="text-base font-bold text-copper-bright">{outVal}</dd>
                </div>
                <div>
                  <dt className="text-[10.5px] text-silk-dim">SIGNED</dt>
                  <dd className="text-base font-bold text-silk">{toSigned(outVal)}</dd>
                </div>
                <div>
                  <dt className="text-[10.5px] text-silk-dim">HEX</dt>
                  <dd className="text-base font-bold text-silk">0x{outVal.toString(16).toUpperCase()}</dd>
                </div>
              </dl>

              <div className="mt-3 grid grid-cols-4 gap-1.5 border-t border-line pt-3 font-mono text-[11px]">
                {(
                  [
                    ['Z', 'Zero', zeroFlag],
                    ['C', 'Carry', cout],
                    ['V', 'Ovf', overflow],
                    ['N', 'Neg', negFlag],
                  ] as const
                ).map(([flag, name, on]) => (
                  <div
                    key={flag}
                    className={cn(
                      'rounded-[4px] border px-2 py-1.5 text-center',
                      on ? 'border-ok/60 bg-ok/15 text-ok' : 'border-line bg-mask text-silk-dim/60',
                    )}
                  >
                    <div className="font-bold">{flag}</div>
                    <div className="text-[9.5px] opacity-80">{name}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[6px] border border-line bg-mask-sunken/70 p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
                Bit 0 Truth Table ({op}) · click row to test
              </p>
              <table className="mt-2.5 w-full font-mono text-[12.5px]">
                <thead>
                  <tr className="border-b border-line text-left text-[11px] text-silk-dim">
                    <th className="py-1">A0</th>
                    <th className="py-1">B0</th>
                    <th className="py-1">OUT0</th>
                    {(op === 'ADD' || op === 'SUB') && <th className="py-1">C1</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {truthRows.map(([a, b]) => {
                    const res = evalSingleBit(a, b)
                    const active = aBits[3] === a && bBits[3] === b
                    return (
                      <tr
                        key={`${a}${b}`}
                        onClick={() => {
                          setABits((p) => [p[0], p[1], p[2], a])
                          setBBits((p) => [p[0], p[1], p[2], b])
                        }}
                        className={cn(
                          'cursor-pointer transition-colors hover:bg-mask-raised',
                          active && 'bg-copper/15 font-bold text-copper-bright',
                        )}
                      >
                        <td className="py-1.5">{a}</td>
                        <td className="py-1.5">{b}</td>
                        <td className="py-1.5 text-ok">{res.out}</td>
                        {(op === 'ADD' || op === 'SUB') && <td className="py-1.5">{res.c}</td>}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </BoardPanel>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. CPU CACHE SIMULATOR (DIRECT-MAPPED VS 2-WAY SET-ASSOCIATIVE)
   ═══════════════════════════════════════════════════════════════════════════ */

interface CacheLine {
  valid: boolean
  tag: number
  lastUsed: number
  blockBase: number
}

interface CacheAccessLog {
  addr: number
  tag: number
  index: number
  offset: number
  hit: boolean
  evicted: boolean
  way: number
}

const CACHE_PRESETS: { label: string; desc: string; addrs: number[] }[] = [
  {
    label: 'Sequential scan (Spatial locality)',
    desc: 'Reading consecutive 4-byte integers hits the same 16-byte cache line 3 out of 4 times.',
    addrs: [0x0040, 0x0044, 0x0048, 0x004c, 0x0050, 0x0054, 0x0058, 0x005c],
  },
  {
    label: 'Conflict thrashing (0x0000 ↔ 0x0080)',
    desc: 'Both addresses map to Set 0! Direct-mapped gets 0% hits; switch to 2-Way Set-Associative to watch hits soar.',
    addrs: [0x0000, 0x0080, 0x0000, 0x0080, 0x0000, 0x0080],
  },
  {
    label: 'Hot loop (Temporal locality)',
    desc: 'Re-reading the same working set hits 100% after the first warm-up misses.',
    addrs: [0x0010, 0x0020, 0x0030, 0x0010, 0x0020, 0x0030, 0x0010, 0x0020],
  },
]

function makeEmptySets(numSets: number, ways: number): CacheLine[][] {
  return Array.from({ length: numSets }, () =>
    Array.from({ length: ways }, () => ({ valid: false, tag: 0, lastUsed: 0, blockBase: 0 })),
  )
}

function CacheSimulator() {
  const [ways, setWays] = useState<1 | 2>(1)
  const numSets = ways === 1 ? 8 : 4 // 8 total lines × 16 bytes = 128-byte L1 demo cache
  const indexBits = ways === 1 ? 3 : 2
  const offsetBits = 4 // 16-byte cache line
  const tagBits = 16 - indexBits - offsetBits

  const [sets, setSets] = useState<CacheLine[][]>(() => makeEmptySets(8, 1))
  const [logs, setLogs] = useState<CacheAccessLog[]>([])
  const [tick, setTick] = useState(0)
  const [hexInput, setHexInput] = useState('0x0040')

  const resetCache = (nextWays: 1 | 2 = ways) => {
    setWays(nextWays)
    setSets(makeEmptySets(nextWays === 1 ? 8 : 4, nextWays))
    setLogs([])
    setTick(0)
  }

  const runAddresses = (addresses: number[]) => {
    let curSets = sets.map((s) => s.map((l) => ({ ...l })))
    let curTick = tick
    const newLogs: CacheAccessLog[] = []

    for (const rawAddr of addresses) {
      const addr = rawAddr & 0xffff
      const offset = addr & ((1 << offsetBits) - 1)
      const index = (addr >> offsetBits) & ((1 << indexBits) - 1)
      const tag = addr >> (offsetBits + indexBits)
      const blockBase = addr & ~((1 << offsetBits) - 1)
      curTick += 1

      const setLines = curSets[index]
      const hitIdx = setLines.findIndex((l) => l.valid && l.tag === tag)
      if (hitIdx !== -1) {
        setLines[hitIdx].lastUsed = curTick
        newLogs.push({ addr, tag, index, offset, hit: true, evicted: false, way: hitIdx })
      } else {
        let victimIdx = setLines.findIndex((l) => !l.valid)
        let evicted = false
        if (victimIdx === -1) {
          evicted = true
          victimIdx = 0
          for (let w = 1; w < setLines.length; w++) {
            if (setLines[w].lastUsed < setLines[victimIdx].lastUsed) victimIdx = w
          }
        }
        setLines[victimIdx] = { valid: true, tag, lastUsed: curTick, blockBase }
        newLogs.push({ addr, tag, index, offset, hit: false, evicted, way: victimIdx })
      }
      curSets = [...curSets]
    }

    setSets(curSets)
    setTick(curTick)
    setLogs((prev) => [...newLogs.reverse(), ...prev].slice(0, 24))
  }

  const hits = logs.filter((l) => l.hit).length
  const hitRate = logs.length ? Math.round((hits / logs.length) * 100) : 0
  const lastLog = logs[0]
  const activeBits = (lastLog?.addr ?? 0x0040).toString(2).padStart(16, '0')

  return (
    <div className="space-y-6">
      <BoardPanel className="p-5">
        {/* Geometry toggle + address bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
            <span className="text-silk-dim">Geometry:</span>
            <button
              type="button"
              onClick={() => resetCache(1)}
              className={cn(
                'rounded-[4px] border px-2.5 py-1',
                ways === 1 ? 'border-copper bg-copper font-bold text-mask' : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
              )}
            >
              Direct-Mapped (8 sets × 1 way)
            </button>
            <button
              type="button"
              onClick={() => resetCache(2)}
              className={cn(
                'rounded-[4px] border px-2.5 py-1',
                ways === 2 ? 'border-copper bg-copper font-bold text-mask' : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
              )}
            >
              2-Way Set-Associative (4 sets × 2 ways)
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              const parsed = parseInt(hexInput.trim(), 16)
              if (Number.isFinite(parsed)) runAddresses([parsed])
            }}
            className="flex items-center gap-2 font-mono text-[12px]"
          >
            <label className="flex items-center gap-1.5">
              <span className="text-silk-dim">Read addr</span>
              <input
                type="text"
                value={hexInput}
                onChange={(e) => setHexInput(e.target.value)}
                aria-label="Hexadecimal memory address"
                className="h-8 w-24 rounded-[4px] border border-line bg-mask-sunken px-2 text-silk outline-none focus:border-copper"
              />
            </label>
            <button type="submit" className="inline-flex h-8 items-center gap-1 rounded-[4px] bg-copper px-3 font-semibold text-mask hover:bg-copper-bright">
              <Play className="size-3" aria-hidden /> Access
            </button>
            <button
              type="button"
              onClick={() => resetCache(ways)}
              className="inline-flex h-8 items-center gap-1 rounded-[4px] border border-line px-2.5 text-silk-dim hover:text-silk"
            >
              <RotateCcw className="size-3.5" aria-hidden /> Flush
            </button>
          </form>
        </div>

        {/* Preset workloads */}
        <div className="mt-4 grid gap-2.5 md:grid-cols-3">
          {CACHE_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => runAddresses(p.addrs)}
              className="rounded-[5px] border border-line bg-mask-sunken/70 p-3 text-left transition-colors hover:border-copper"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[12px] font-semibold text-copper-bright">
                <span>{p.label}</span>
                <Play className="size-3 shrink-0" aria-hidden />
              </div>
              <p className="mt-1 text-[12.5px] leading-snug text-silk-dim">{p.desc}</p>
            </button>
          ))}
        </div>

        {/* Bit decoder + Hit Rate */}
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="rounded-[6px] border border-line bg-mask-sunken p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
              16-bit address decoder · {lastLog ? `0x${lastLog.addr.toString(16).padStart(4, '0').toUpperCase()}` : '0x0040'}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-[13px]">
              <div className="rounded-[4px] border border-copper/50 bg-copper/10 px-3 py-2">
                <div className="text-[10px] text-copper">TAG ({tagBits} bits)</div>
                <div className="font-bold tracking-wider text-silk">{activeBits.slice(0, tagBits)}</div>
              </div>
              <div className="rounded-[4px] border border-ok/50 bg-ok/10 px-3 py-2">
                <div className="text-[10px] text-ok">SET INDEX ({indexBits} bits)</div>
                <div className="font-bold tracking-wider text-silk">{activeBits.slice(tagBits, tagBits + indexBits)}</div>
              </div>
              <div className="rounded-[4px] border border-tin/50 bg-tin/10 px-3 py-2">
                <div className="text-[10px] text-tin">LINE OFFSET ({offsetBits} bits)</div>
                <div className="font-bold tracking-wider text-silk">{activeBits.slice(tagBits + indexBits)}</div>
              </div>
            </div>
          </div>

          <div className="rounded-[6px] border border-line bg-mask-sunken p-4 font-mono">
            <div className="flex items-center justify-between text-[11px] uppercase text-silk-dim">
              <span>L1 Hit Rate</span>
              <span className="text-silk">{hits}/{logs.length} hits</span>
            </div>
            <div className="mt-1 text-3xl font-bold text-copper-bright tabular-nums">{hitRate}%</div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line">
              <div className="h-full bg-ok transition-[width] duration-300" style={{ width: `${hitRate}%` }} />
            </div>
          </div>
        </div>

        {/* Live Cache SRAM Sets Table + Access Log */}
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div>
            <SectionRule title="Cache SRAM arrays" note={`${numSets} sets · ${ways} way${ways > 1 ? 's' : ''} · 16-byte lines`} />
            <div className="space-y-2">
              {sets.map((setLines, setIdx) => (
                <div
                  key={setIdx}
                  className={cn(
                    'grid items-center gap-2 rounded-[5px] border px-3 py-2 font-mono text-[12px]',
                    lastLog?.index === setIdx ? 'border-copper bg-copper/10' : 'border-line bg-mask-sunken/70',
                  )}
                  style={{ gridTemplateColumns: `68px repeat(${ways}, minmax(0, 1fr))` }}
                >
                  <span className="font-semibold text-copper">SET {setIdx}</span>
                  {setLines.map((line, wIdx) => {
                    const isLast = lastLog?.index === setIdx && lastLog?.way === wIdx
                    return (
                      <div
                        key={wIdx}
                        className={cn(
                          'flex flex-wrap items-center justify-between gap-1 rounded-[4px] border px-2.5 py-1.5',
                          !line.valid
                            ? 'border-dashed border-line text-silk-dim/50'
                            : isLast && lastLog?.hit
                              ? 'border-ok bg-ok/15 text-ok'
                              : isLast
                                ? 'border-led bg-led/15 text-silk'
                                : 'border-chip-edge bg-chip text-chip-ink',
                        )}
                      >
                        <span>
                          W{wIdx} · {line.valid ? `tag 0x${line.tag.toString(16).toUpperCase()}` : 'EMPTY'}
                        </span>
                        {line.valid && (
                          <span className="text-[10.5px] opacity-80">
                            [0x{line.blockBase.toString(16).padStart(4, '0')}..+15]
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          <div>
            <SectionRule title="Memory bus log" note="Most recent access first" />
            <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1 font-mono text-[12px]">
              {logs.length === 0 ? (
                <p className="rounded-[5px] border border-dashed border-line p-4 text-silk-dim">
                  Click one of the presets above (try &ldquo;Conflict thrashing&rdquo;) or enter a hex address to trace cache lookups.
                </p>
              ) : (
                logs.map((l, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-[4px] border border-line bg-mask-sunken/70 px-3 py-1.5"
                  >
                    <span className="text-silk">
                      0x{l.addr.toString(16).padStart(4, '0').toUpperCase()}{' '}
                      <span className="text-silk-dim">
                        (set {l.index}, tag 0x{l.tag.toString(16).toUpperCase()})
                      </span>
                    </span>
                    <span
                      className={cn(
                        'rounded-[3px] px-1.5 py-0.5 text-[10.5px] font-bold',
                        l.hit ? 'bg-ok/20 text-ok' : l.evicted ? 'bg-copper/20 text-copper-bright' : 'bg-led/20 text-led',
                      )}
                    >
                      {l.hit ? 'HIT' : l.evicted ? 'MISS · EVICT' : 'COLD MISS'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </BoardPanel>
    </div>
  )
}
