import type React from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { ArrayLayer, Frame, GraphLayer, GridLayer, Tone } from './trace'

/** Cell / node styles per tone. Kept in one place so the legend matches. */
const TONE: Record<Tone, { cell: string; barBg: string; label: string }> = {
  active: {
    cell: 'bg-copper text-mask border-copper-bright font-bold shadow-[0_0_20px_-4px_var(--copper-glow),inset_0_1px_0_rgba(255,255,255,0.35)]',
    barBg: 'linear-gradient(180deg, var(--copper-bright), var(--copper))',
    label: 'working on',
  },
  compare: {
    cell: 'bg-mask-raised text-copper-bright border-copper-bright font-semibold ring-2 ring-copper-bright/40 shadow-[0_0_16px_-5px_var(--copper-glow)]',
    barBg: 'linear-gradient(180deg, color-mix(in srgb, var(--copper) 26%, var(--mask-raised)), var(--mask-raised))',
    label: 'reading / comparing',
  },
  swap: {
    cell: 'bg-led text-white border-led font-bold shadow-[0_0_20px_-4px_rgba(255,74,61,0.65),inset_0_1px_0_rgba(255,255,255,0.3)]',
    barBg: 'linear-gradient(180deg, #ff7a70, var(--led))',
    label: 'writing / moving',
  },
  frontier: {
    cell: 'bg-mask-raised/90 text-silk border-copper border-dashed shadow-[inset_0_1px_0_var(--bevel-hi)]',
    barBg: 'linear-gradient(180deg, color-mix(in srgb, var(--copper) 45%, var(--mask-raised)), var(--mask-raised))',
    label: 'queued / candidate',
  },
  visited: {
    cell: 'bg-tin/22 text-silk border-tin/55 shadow-[inset_0_1px_0_var(--bevel-hi)]',
    barBg: 'linear-gradient(180deg, color-mix(in srgb, var(--tin) 55%, var(--mask-raised)), color-mix(in srgb, var(--tin) 25%, var(--mask-sunken)))',
    label: 'processed',
  },
  done: {
    cell: 'bg-tin text-mask border-tin font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]',
    barBg: 'linear-gradient(180deg, var(--tin-hi), var(--tin))',
    label: 'final / sorted',
  },
  found: {
    cell: 'bg-ok text-mask border-ok font-bold shadow-[0_0_20px_-4px_rgba(79,208,138,0.65),inset_0_1px_0_rgba(255,255,255,0.35)]',
    barBg: 'linear-gradient(180deg, #88edb5, var(--ok))',
    label: 'answer found',
  },
  muted: {
    cell: 'bg-transparent text-silk-dim/40 border-line/60',
    barBg: 'linear-gradient(180deg, var(--line-strong), var(--line))',
    label: 'ruled out',
  },
}

const IDLE_FILLED = 'bg-chip text-chip-ink border-chip-edge shadow-[inset_0_1px_0_var(--bevel-hi)]'
const IDLE_EMPTY = 'bg-mask-sunken/40 text-silk-dim/45 border-line border-dashed'

/* SVG needs fills/strokes, so map tones to CSS variables there. */
const SVG_TONE: Record<Tone, { fill: string; stroke: string; text: string; dash?: string; pulse?: boolean }> = {
  active: { fill: 'var(--copper)', stroke: 'var(--copper-bright)', text: 'var(--mask)', pulse: true },
  compare: { fill: 'var(--mask-raised)', stroke: 'var(--copper-bright)', text: 'var(--copper-bright)', pulse: true },
  swap: { fill: 'var(--led)', stroke: 'var(--led)', text: '#fff', pulse: true },
  frontier: { fill: 'var(--mask-raised)', stroke: 'var(--copper)', text: 'var(--silk)', dash: '2 1.4' },
  visited: { fill: 'color-mix(in srgb, var(--tin) 28%, var(--mask))', stroke: 'color-mix(in srgb, var(--tin) 60%, transparent)', text: 'var(--silk)' },
  done: { fill: 'var(--tin)', stroke: 'var(--tin)', text: 'var(--mask)' },
  found: { fill: 'var(--ok)', stroke: 'var(--ok)', text: 'var(--mask)', pulse: true },
  muted: { fill: 'transparent', stroke: 'var(--line)', text: 'color-mix(in srgb, var(--silk-dim) 50%, transparent)' },
}
const SVG_IDLE: { fill: string; stroke: string; text: string; dash?: string; pulse?: boolean } = {
  fill: 'var(--chip)',
  stroke: 'var(--chip-edge)',
  text: 'var(--chip-ink)',
}

const spring = { type: 'spring', stiffness: 420, damping: 30 } as const

export function Stage({ frame, className }: { frame: Frame; className?: string }) {
  const hasGraph = !!frame.graph
  const hasGrid = !!frame.grid
  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {(hasGraph || hasGrid) && (
        <div className={cn('grid gap-6', hasGraph && hasGrid && 'lg:grid-cols-2')}>
          {frame.graph && <GraphView g={frame.graph} />}
          {frame.grid && <GridView g={frame.grid} />}
        </div>
      )}
      {frame.arrays?.map((a, i) => <ArrayView key={a.label ?? i} a={a} />)}
    </div>
  )
}

/* ───────────── arrays & bars ───────────── */

function ArrayView({ a }: { a: ArrayLayer }) {
  const reduce = useReducedMotion()
  const n = a.values.length
  const nums = a.values.filter((v): v is number => typeof v === 'number')
  const max = Math.max(1, ...nums.map(Math.abs))
  const ptrAt = new Map<number, string[]>()
  for (const [name, i] of Object.entries(a.pointers ?? {})) ptrAt.set(i, [...(ptrAt.get(i) ?? []), name])
  // bars fill the width; cells cap at 5.2rem so short arrays stay crisp and readable
  const cols = a.bars ? `repeat(${Math.max(n, 1)}, minmax(0, 1fr))` : `repeat(${Math.max(n, 1)}, minmax(0, 5.2rem))`
  const size = n > 16 ? 'text-[11px]' : n > 10 ? 'text-[13px]' : 'text-[15px]'

  return (
    <figure className="min-w-0">
      <div className="flex items-end gap-3.5">
        {a.label && (
          <figcaption className="w-16 shrink-0 pb-2 text-right font-mono text-[11.5px] uppercase tracking-[0.06em] text-copper">
            {a.label}
          </figcaption>
        )}
        <div className="relative min-w-0 flex-1">
          {/* ranges sit behind the cells */}
          {a.ranges?.map((r, k) => (
            <motion.div
              key={k}
              layout={!reduce}
              transition={spring}
              className={cn(
                'absolute -inset-y-2 rounded-[6px] border-2',
                r.tone === 'muted' ? 'border-line bg-mask-sunken/30 opacity-60' : 'border-copper/75 bg-copper/12 shadow-[0_0_18px_-8px_var(--copper-glow)]',
              )}
              style={{ left: `calc(${(r.from / Math.max(n, 1)) * 100}% - 4px)`, width: `calc(${((r.to - r.from + 1) / Math.max(n, 1)) * 100}% + 8px)` }}
            >
              {r.label && (
                <span className="absolute -top-5 left-1.5 rounded-[2px] bg-mask px-1 font-mono text-[10.5px] font-semibold text-copper-bright">
                  {r.label}
                </span>
              )}
            </motion.div>
          ))}
          <div className="relative grid items-end gap-2" style={{ gridTemplateColumns: cols, height: a.bars ? 176 : undefined }}>
            {a.values.map((v, i) => {
              const id = a.ids?.[i] ?? i
              const tone = a.tones?.[i]
              const isEmpty = v === null || v === '' || v === '—'
              const isElevated = tone === 'active' || tone === 'swap' || tone === 'found'
              const cls = tone ? TONE[tone].cell : isEmpty ? IDLE_EMPTY : IDLE_FILLED
              const barPct = a.bars && typeof v === 'number' ? Math.max(16, (Math.abs(v) / max) * 100) : undefined

              return (
                <motion.div
                  key={id}
                  layout={reduce ? false : 'position'}
                  animate={
                    reduce
                      ? undefined
                      : {
                          y: isElevated ? -4 : 0,
                          scale: isElevated ? 1.04 : 1,
                          ...(barPct !== undefined ? { height: `${barPct}%` } : {}),
                        }
                  }
                  transition={spring}
                  className={cn(
                    'relative flex min-w-0 items-center justify-center overflow-hidden rounded-[5px] border font-mono tabular-nums transition-colors duration-200',
                    size,
                    cls,
                    a.bars ? 'items-start pt-1.5' : 'h-12',
                  )}
                  style={
                    a.bars
                      ? {
                          height: barPct !== undefined ? `${barPct}%` : undefined,
                          background: tone ? TONE[tone].barBg : 'linear-gradient(180deg, var(--mask-raised-hi), var(--chip))',
                        }
                      : undefined
                  }
                >
                  {/* Tiny IC pin-1 registration dot on filled non-bar register cells */}
                  {!a.bars && !isEmpty && (
                    <span
                      aria-hidden
                      className={cn(
                        'pointer-events-none absolute left-1.5 top-1.5 size-1 rounded-full',
                        tone === 'active' || tone === 'done' || tone === 'found' ? 'bg-mask/45' : 'bg-copper/50',
                      )}
                    />
                  )}
                  {/* Top glowing cap on bars */}
                  {a.bars && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-white/40"
                    />
                  )}
                  <motion.span
                    key={`${id}-${String(v)}`}
                    initial={reduce || isEmpty ? false : { scale: 0.72, opacity: 0.35 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={spring}
                    className="truncate px-1"
                  >
                    {v ?? ''}
                  </motion.span>
                </motion.div>
              )
            })}
          </div>
          {/* index labels and glowing pointer pins */}
          <div className="mt-1.5 grid gap-2" style={{ gridTemplateColumns: cols }}>
            {a.values.map((_, i) => (
              <div key={i} className="flex min-w-0 flex-col items-center">
                <span className="font-mono text-[10.5px] text-silk-dim/75">{a.indexLabels?.[i] ?? i}</span>
                {ptrAt.get(i)?.map((p) => (
                  <motion.span
                    key={p}
                    layoutId={reduce ? undefined : `${a.label}-ptr-${p}`}
                    transition={spring}
                    className="mt-1 inline-flex flex-col items-center font-mono text-[11px] font-semibold leading-none text-copper-bright"
                  >
                    <span aria-hidden className="text-[9px]">▲</span>
                    <span className="mt-0.5 rounded-[3px] border border-copper/55 bg-copper/15 px-1.5 py-0.5 shadow-[0_0_10px_-3px_var(--copper-glow)]">
                      {p}
                    </span>
                  </motion.span>
                ))}
              </div>
            ))}
          </div>
          {/* a pointer one past the end (e.g. hi = n) */}
          {ptrAt.get(n) && (
            <span className="absolute -right-8 bottom-0 rounded-[3px] border border-copper/50 bg-copper/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-copper-bright">
              {ptrAt.get(n)!.join(',')}→
            </span>
          )}
        </div>
      </div>
    </figure>
  )
}

/* ───────────── grid (DP tables, boards) ───────────── */

function GridView({ g }: { g: GridLayer }) {
  const reduce = useReducedMotion()
  const R = g.cells.length
  const C = g.cells[0]?.length ?? 0
  const big = Math.max(R, C)
  const size = big > 12 ? 'text-[11px]' : big > 8 ? 'text-[12.5px]' : 'text-[15px]'
  const cell = big > 12 ? 'min-h-7' : big > 8 ? 'min-h-10' : 'min-h-12'
  const colW = big > 12 ? '2.1rem' : big > 8 ? '2.6rem' : '3.2rem'
  const arrowTo = new Set(g.arrows?.map((a) => `${a.to[0]},${a.to[1]}`))
  const arrowFrom = new Map(g.arrows?.map((a) => [`${a.from[0]},${a.from[1]}`, a.to]))
  return (
    <figure className="min-w-0">
      {g.label && <figcaption className="mb-2.5 font-mono text-[11.5px] uppercase tracking-[0.06em] text-copper">{g.label}</figcaption>}
      <div className="overflow-x-auto pb-1">
        <div className="inline-grid gap-1.5" style={{ gridTemplateColumns: `${g.rowLabels ? 'auto ' : ''}repeat(${C}, minmax(${colW}, 1fr))` }}>
          {g.colLabels && (
            <>
              {g.rowLabels && <span />}
              {g.colLabels.map((l, c) => (
                <span key={c} className="text-center font-mono text-[11.5px] text-silk-dim">
                  {l}
                </span>
              ))}
            </>
          )}
          {g.cells.map((row, r) => (
            <Row key={r}>
              {g.rowLabels && <span className="self-center pr-2 text-right font-mono text-[11.5px] text-silk-dim">{g.rowLabels[r]}</span>}
              {row.map((v, c) => {
                const k = `${r},${c}`
                const tone = g.tones?.[k]
                const to = arrowFrom.get(k)
                const isElevated = tone === 'active' || tone === 'swap' || tone === 'found'
                return (
                  <motion.span
                    key={c}
                    animate={reduce ? undefined : { scale: isElevated ? 1.06 : 1 }}
                    transition={spring}
                    className={cn(
                      'relative grid place-items-center rounded-[4px] border font-mono tabular-nums transition-colors duration-200',
                      size,
                      cell,
                      tone ? TONE[tone].cell : v === null ? IDLE_EMPTY : IDLE_FILLED,
                    )}
                  >
                    <motion.span
                      key={`${k}-${String(v)}`}
                      initial={reduce || v === null ? false : { scale: 0.72, opacity: 0.35 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={spring}
                    >
                      {v ?? ''}
                    </motion.span>
                    {/* dependency marker: a crisp copper arrow pointing at the cell it feeds */}
                    {to && (
                      <span
                        aria-hidden
                        className="absolute z-10 grid size-4 place-items-center rounded-full bg-mask font-sans text-[11px] font-bold text-copper-bright ring-1 ring-copper"
                        style={arrowStyle(r, c, to)}
                      >
                        {to[0] > r && to[1] > c ? '↘' : to[0] > r ? '↓' : to[1] > c ? '→' : to[0] < r ? '↑' : '←'}
                      </span>
                    )}
                    {arrowTo.has(k) && <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[4px] ring-2 ring-copper-bright/75" />}
                  </motion.span>
                )
              })}
            </Row>
          ))}
        </div>
      </div>
    </figure>
  )
}
const Row = ({ children }: { children: React.ReactNode }) => <>{children}</>
function arrowStyle(r: number, c: number, to: [number, number]): React.CSSProperties {
  const down = to[0] > r
  const right = to[1] > c
  return {
    bottom: down ? -10 : undefined,
    top: !down && to[0] < r ? -10 : undefined,
    right: right ? -10 : undefined,
    left: !right && to[1] < c ? -10 : undefined,
  }
}

/* ───────────── graphs and trees ───────────── */

function GraphView({ g }: { g: GraphLayer }) {
  const reduce = useReducedMotion()
  const pos = new Map(g.nodes.map((n) => [n.id, n]))
  const R = g.nodes.length > 14 ? 3.8 : 4.8
  const anyDirected = g.edges.some((e) => e.directed) && !g.plain
  return (
    <figure className="min-w-0">
      {g.label && <figcaption className="mb-2 font-mono text-[11.5px] uppercase tracking-[0.06em] text-copper">{g.label}</figcaption>}
      <svg viewBox="-6 -8 112 116" className="mx-auto block max-h-[440px] w-full" role="img" aria-label={g.label ?? 'graph'}>
        <defs>
          <filter id="algo-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {anyDirected &&
            (['idle', 'active', 'compare', 'swap', 'frontier', 'visited', 'done', 'found', 'muted'] as const).map((t) => (
              <marker key={t} id={`ah-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M0 0 10 5 0 10z" fill={t === 'idle' ? 'var(--line-strong)' : SVG_TONE[t].stroke} />
              </marker>
            ))}
        </defs>

        {g.edges.map((e) => {
          const a = pos.get(e.from)
          const b = pos.get(e.to)
          if (!a || !b) return null
          const tone = g.edgeTones?.[`${e.from}-${e.to}`]
          const st = tone ? SVG_TONE[tone] : null
          const dx = b.x - a.x
          const dy = b.y - a.y
          const len = Math.hypot(dx, dy) || 1
          const ux = dx / len
          const uy = dy / len
          const x1 = a.x + ux * R
          const y1 = a.y + uy * R
          const x2 = b.x - ux * (R + (e.directed && !g.plain ? 0.9 : 0))
          const y2 = b.y - uy * (R + (e.directed && !g.plain ? 0.9 : 0))
          const mx = (a.x + b.x) / 2
          const my = (a.y + b.y) / 2
          return (
            <g key={`${e.from}-${e.to}`}>
              <motion.line
                initial={false}
                animate={{ x1, y1, x2, y2 }}
                transition={reduce ? { duration: 0 } : spring}
                stroke={st?.stroke ?? 'var(--line-strong)'}
                strokeWidth={tone && tone !== 'muted' ? 1.2 : 0.65}
                strokeDasharray={st?.dash}
                markerEnd={e.directed && !g.plain ? `url(#ah-${tone ?? 'idle'})` : undefined}
                style={{ transition: 'stroke .2s, stroke-width .2s' }}
              />
              {/* Animated signal flow pulse along active / compare / found edges */}
              {!reduce && st?.pulse && (
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#fff"
                  strokeOpacity={0.85}
                  strokeWidth={0.85}
                  strokeLinecap="round"
                  className="tw-pulse"
                />
              )}
              {e.w !== undefined && (
                <g transform={`translate(${mx - uy * 3.4} ${my + ux * 3.4})`}>
                  <rect
                    x={-3.8}
                    y={-2.5}
                    width={7.6}
                    height={5}
                    rx={1.2}
                    fill="var(--mask)"
                    stroke={tone ? st?.stroke : 'var(--line)'}
                    strokeWidth={0.35}
                  />
                  <text textAnchor="middle" dominantBaseline="central" fontSize={3.1} fill={tone ? 'var(--copper-bright)' : 'var(--silk-dim)'} className="font-mono">
                    {e.w}
                  </text>
                </g>
              )}
            </g>
          )
        })}

        {g.nodes.map((n) => {
          const tone = g.nodeTones?.[n.id]
          const st = tone ? SVG_TONE[tone] : SVG_IDLE
          const badge = g.badges?.[n.id]
          const kind = g.nodeKind?.[n.id]
          const isHot = tone === 'active' || tone === 'found' || tone === 'swap'
          return (
            <motion.g
              key={n.id}
              initial={false}
              animate={{ x: n.x, y: n.y, scale: isHot && !reduce ? 1.1 : 1 }}
              transition={reduce ? { duration: 0 } : spring}
            >
              {/* Luminous outer pulse ring for active/found nodes */}
              {isHot && (
                <circle
                  r={R + 2.1}
                  fill="none"
                  stroke={st.stroke}
                  strokeOpacity={0.45}
                  strokeWidth={0.9}
                  filter="url(#algo-glow)"
                />
              )}
              {kind ? (
                <>
                  {tone && <circle r={R + 1.3} fill="none" stroke={st.stroke} strokeWidth={0.95} strokeDasharray={st.dash} />}
                  <circle
                    r={R}
                    fill={kind === 'red' ? 'var(--led)' : 'var(--chip)'}
                    stroke={kind === 'red' ? 'var(--led)' : 'var(--chip-edge)'}
                    strokeWidth={0.75}
                    style={{ transition: 'fill .3s' }}
                  />
                </>
              ) : (
                <circle
                  r={R}
                  fill={st.fill}
                  stroke={st.stroke}
                  strokeWidth={isHot ? 1.05 : 0.75}
                  strokeDasharray={st.dash}
                  filter={isHot ? 'url(#algo-glow)' : undefined}
                  style={{ transition: 'fill .2s, stroke .2s' }}
                />
              )}
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={(n.label ?? n.id).length > 2 ? 2.8 : 3.6}
                fontWeight={isHot ? 700 : 500}
                fill={kind ? '#fff' : st.text}
                className="font-mono"
                style={{ transition: 'fill .2s' }}
              >
                {n.label ?? n.id}
              </text>
              {badge !== undefined && (
                <g transform={`translate(0 ${-R - 2.9})`}>
                  <rect
                    x={-Math.max(3.6, String(badge).length * 1.15 + 1.6)}
                    y={-2}
                    width={Math.max(7.2, String(badge).length * 2.3 + 3.2)}
                    height={4}
                    rx={1}
                    fill="var(--mask-raised)"
                    stroke="var(--copper)"
                    strokeWidth={0.35}
                  />
                  <text textAnchor="middle" dominantBaseline="central" fontSize={2.7} fill="var(--copper-bright)" className="font-mono">
                    {badge}
                  </text>
                </g>
              )}
            </motion.g>
          )
        })}
      </svg>
    </figure>
  )
}

/** Legend of the tones actually used anywhere in the trace. */
export function ToneLegend({ tones }: { tones: Tone[] }) {
  if (!tones.length) return null
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] text-silk-dim">
      {tones.map((t) => (
        <li key={t} className="flex items-center gap-1.5">
          <span aria-hidden className={cn('size-3 rounded-[2px] border', TONE[t].cell)} />
          {TONE[t].label}
        </li>
      ))}
    </ul>
  )
}
