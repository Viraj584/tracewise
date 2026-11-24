import type React from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { ArrayLayer, Frame, GraphLayer, GridLayer, Tone } from './trace'

/** Cell / node styles per tone. Kept in one place so the legend matches. */
const TONE: Record<Tone, { cell: string; label: string }> = {
  active: { cell: 'bg-copper text-mask border-copper', label: 'working on' },
  compare: { cell: 'bg-mask-raised text-copper-bright border-copper-bright ring-2 ring-copper-bright/40', label: 'reading' },
  swap: { cell: 'bg-led text-white border-led', label: 'writing / moving' },
  frontier: { cell: 'bg-mask-raised text-silk border-copper border-dashed', label: 'queued' },
  visited: { cell: 'bg-tin/25 text-silk border-tin/50', label: 'processed' },
  done: { cell: 'bg-tin text-mask border-tin', label: 'final' },
  found: { cell: 'bg-ok text-mask border-ok', label: 'answer' },
  muted: { cell: 'bg-transparent text-silk-dim/45 border-line', label: 'ruled out' },
}
const IDLE = 'bg-mask-sunken text-silk border-line-strong'

/* SVG needs fills/strokes, so map tones to CSS variables there. */
const SVG_TONE: Record<Tone, { fill: string; stroke: string; text: string; dash?: string }> = {
  active: { fill: 'var(--copper)', stroke: 'var(--copper)', text: 'var(--mask)' },
  compare: { fill: 'var(--mask-raised)', stroke: 'var(--copper-bright)', text: 'var(--copper-bright)' },
  swap: { fill: 'var(--led)', stroke: 'var(--led)', text: '#fff' },
  frontier: { fill: 'var(--mask-raised)', stroke: 'var(--copper)', text: 'var(--silk)', dash: '2 1.4' },
  visited: { fill: 'color-mix(in srgb, var(--tin) 28%, var(--mask))', stroke: 'color-mix(in srgb, var(--tin) 60%, transparent)', text: 'var(--silk)' },
  done: { fill: 'var(--tin)', stroke: 'var(--tin)', text: 'var(--mask)' },
  found: { fill: 'var(--ok)', stroke: 'var(--ok)', text: 'var(--mask)' },
  muted: { fill: 'transparent', stroke: 'var(--line)', text: 'color-mix(in srgb, var(--silk-dim) 50%, transparent)' },
}
const SVG_IDLE: { fill: string; stroke: string; text: string; dash?: string } = { fill: 'var(--mask-sunken)', stroke: 'var(--line-strong)', text: 'var(--silk)' }

const spring = { type: 'spring', stiffness: 420, damping: 34 } as const

export function Stage({ frame, className }: { frame: Frame; className?: string }) {
  const hasGraph = !!frame.graph
  const hasGrid = !!frame.grid
  return (
    <div className={cn('flex flex-col gap-5', className)}>
      {(hasGraph || hasGrid) && (
        <div className={cn('grid gap-5', hasGraph && hasGrid && 'lg:grid-cols-2')}>
          {frame.graph && <GraphView g={frame.graph} />}
          {frame.grid && <GridView g={frame.grid} />}
        </div>
      )}
      {frame.arrays?.map((a, i) => <ArrayView key={a.label ?? i} a={a} />)}
    </div>
  )
}

/* ───────────── arrays ───────────── */

function ArrayView({ a }: { a: ArrayLayer }) {
  const reduce = useReducedMotion()
  const n = a.values.length
  const nums = a.values.filter((v): v is number => typeof v === 'number')
  const max = Math.max(1, ...nums.map(Math.abs))
  const ptrAt = new Map<number, string[]>()
  for (const [name, i] of Object.entries(a.pointers ?? {})) ptrAt.set(i, [...(ptrAt.get(i) ?? []), name])
  // bars fill the width; cells cap at 4.5rem so short arrays (a queue of one) don't stretch
  const cols = a.bars ? `repeat(${Math.max(n, 1)}, minmax(0, 1fr))` : `repeat(${Math.max(n, 1)}, minmax(0, 4.5rem))`
  const size = n > 16 ? 'text-[11px]' : n > 10 ? 'text-[13px]' : 'text-[15px]'

  return (
    <figure className="min-w-0">
      <div className="flex items-end gap-3">
        {a.label && <figcaption className="w-14 shrink-0 pb-2 text-right font-mono text-[12.5px] text-silk-dim">{a.label}</figcaption>}
        <div className="relative min-w-0 flex-1">
          {/* ranges sit behind the cells */}
          {a.ranges?.map((r, k) => (
            <motion.div
              key={k}
              layout={!reduce}
              transition={spring}
              className={cn('absolute -inset-y-1.5 rounded-[6px] border-2 opacity-60', r.tone === 'muted' ? 'border-line' : 'border-copper/70 bg-copper/10')}
              style={{ left: `calc(${(r.from / n) * 100}% - 3px)`, width: `calc(${((r.to - r.from + 1) / n) * 100}% + 6px)` }}
            >
              {r.label && <span className="absolute -top-5 left-1 font-mono text-[11px] text-copper-bright">{r.label}</span>}
            </motion.div>
          ))}
          <div className="relative grid items-end gap-1.5" style={{ gridTemplateColumns: cols, height: a.bars ? 150 : undefined }}>
            {a.values.map((v, i) => {
              const id = a.ids?.[i] ?? i
              const tone = a.tones?.[i]
              const cls = tone ? TONE[tone].cell : IDLE
              return (
                <motion.div
                  key={id}
                  layout={reduce ? false : 'position'}
                  transition={spring}
                  className={cn(
                    'flex min-w-0 items-center justify-center rounded-[4px] border font-mono tabular-nums transition-colors duration-200',
                    size,
                    cls,
                    a.bars ? 'items-start pt-1' : 'h-11',
                  )}
                  style={a.bars && typeof v === 'number' ? { height: `${Math.max(14, (Math.abs(v) / max) * 100)}%` } : undefined}
                >
                  <span className="truncate px-0.5">{v ?? ''}</span>
                </motion.div>
              )
            })}
          </div>
          {/* index labels and pointers */}
          <div className="mt-1 grid gap-1.5" style={{ gridTemplateColumns: cols }}>
            {a.values.map((_, i) => (
              <div key={i} className="flex min-w-0 flex-col items-center">
                <span className="font-mono text-[10.5px] text-silk-dim/70">{a.indexLabels?.[i] ?? i}</span>
                {ptrAt.get(i)?.map((p) => (
                  <motion.span key={p} layoutId={reduce ? undefined : `${a.label}-ptr-${p}`} transition={spring} className="mt-0.5 flex flex-col items-center font-mono text-[11.5px] leading-none text-copper-bright">
                    <span aria-hidden>▲</span>
                    {p}
                  </motion.span>
                ))}
              </div>
            ))}
          </div>
          {/* a pointer one past the end (e.g. hi = n) */}
          {ptrAt.get(n) && <span className="absolute -right-6 bottom-0 font-mono text-[11.5px] text-copper-bright">{ptrAt.get(n)!.join(',')}→</span>}
        </div>
      </div>
    </figure>
  )
}

/* ───────────── grid (DP tables, boards) ───────────── */

function GridView({ g }: { g: GridLayer }) {
  const R = g.cells.length
  const C = g.cells[0]?.length ?? 0
  const big = Math.max(R, C)
  const size = big > 12 ? 'text-[11px]' : big > 8 ? 'text-[12.5px]' : 'text-[15px]'
  const cell = big > 12 ? 'min-h-7' : big > 8 ? 'min-h-9' : 'min-h-12'
  const colW = big > 12 ? '2.1rem' : big > 8 ? '2.5rem' : '3.1rem'
  const arrowTo = new Set(g.arrows?.map((a) => `${a.to[0]},${a.to[1]}`))
  const arrowFrom = new Map(g.arrows?.map((a) => [`${a.from[0]},${a.from[1]}`, a.to]))
  return (
    <figure className="min-w-0">
      {g.label && <figcaption className="mb-2 font-mono text-[12.5px] text-silk-dim">{g.label}</figcaption>}
      <div className="overflow-x-auto">
        <div className="inline-grid gap-1" style={{ gridTemplateColumns: `${g.rowLabels ? 'auto ' : ''}repeat(${C}, minmax(${colW}, 1fr))` }}>
          {g.colLabels && (
            <>
              {g.rowLabels && <span />}
              {g.colLabels.map((l, c) => (
                <span key={c} className="text-center font-mono text-[12px] text-silk-dim">{l}</span>
              ))}
            </>
          )}
          {g.cells.map((row, r) => (
            <Row key={r}>
              {g.rowLabels && <span className="pr-1.5 text-right font-mono text-[12px] self-center text-silk-dim">{g.rowLabels[r]}</span>}
              {row.map((v, c) => {
                const k = `${r},${c}`
                const tone = g.tones?.[k]
                const to = arrowFrom.get(k)
                return (
                  <span
                    key={c}
                    className={cn('relative grid place-items-center rounded-[3px] border font-mono tabular-nums transition-colors duration-200', size, cell, tone ? TONE[tone].cell : v === null ? 'border-line bg-transparent text-silk-dim' : IDLE)}
                  >
                    {v ?? ''}
                    {/* dependency marker: a small arrow pointing at the cell it feeds */}
                    {to && (
                      <span aria-hidden className="absolute font-sans text-[11px] text-copper-bright" style={arrowStyle(r, c, to)}>
                        {to[0] > r && to[1] > c ? '↘' : to[0] > r ? '↓' : to[1] > c ? '→' : to[0] < r ? '↑' : '←'}
                      </span>
                    )}
                    {arrowTo.has(k) && <span aria-hidden className="absolute inset-0 rounded-[3px] ring-2 ring-copper-bright/60" />}
                  </span>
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
  const down = to[0] > r, right = to[1] > c
  return { bottom: down ? -9 : undefined, top: !down && to[0] < r ? -9 : undefined, right: right ? -8 : undefined, left: !right && to[1] < c ? -8 : undefined }
}

/* ───────────── graphs and trees ───────────── */

function GraphView({ g }: { g: GraphLayer }) {
  const reduce = useReducedMotion()
  const pos = new Map(g.nodes.map((n) => [n.id, n]))
  const R = g.nodes.length > 14 ? 3.6 : 4.6
  const anyDirected = g.edges.some((e) => e.directed) && !g.plain
  return (
    <figure className="min-w-0">
      {g.label && <figcaption className="mb-2 font-mono text-[12.5px] text-silk-dim">{g.label}</figcaption>}
      <svg viewBox="-4 -6 108 112" className="mx-auto block max-h-[440px] w-full" role="img" aria-label={g.label ?? 'graph'}>
        {anyDirected && (
          <defs>
            {(['idle', 'active', 'compare', 'swap', 'frontier', 'visited', 'done', 'found', 'muted'] as const).map((t) => (
              <marker key={t} id={`ah-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M0 0 10 5 0 10z" fill={t === 'idle' ? 'var(--line-strong)' : SVG_TONE[t].stroke} />
              </marker>
            ))}
          </defs>
        )}
        {g.edges.map((e) => {
          const a = pos.get(e.from), b = pos.get(e.to)
          if (!a || !b) return null
          const tone = g.edgeTones?.[`${e.from}-${e.to}`]
          const st = tone ? SVG_TONE[tone] : null
          // shorten so arrowheads stop at the node rim
          const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1
          const ux = dx / len, uy = dy / len
          const x1 = a.x + ux * R, y1 = a.y + uy * R, x2 = b.x - ux * (R + (e.directed && !g.plain ? 0.8 : 0)), y2 = b.y - uy * (R + (e.directed && !g.plain ? 0.8 : 0))
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
          return (
            <g key={`${e.from}-${e.to}`}>
              <motion.line
                initial={false}
                animate={{ x1, y1, x2, y2 }}
                transition={reduce ? { duration: 0 } : spring}
                stroke={st?.stroke ?? 'var(--line-strong)'}
                strokeWidth={tone && tone !== 'muted' ? 1.1 : 0.6}
                strokeDasharray={st?.dash}
                markerEnd={e.directed && !g.plain ? `url(#ah-${tone ?? 'idle'})` : undefined}
                style={{ transition: 'stroke .2s, stroke-width .2s' }}
              />
              {e.w !== undefined && (
                <g transform={`translate(${mx - uy * 3.2} ${my + ux * 3.2})`}>
                  <rect x={-3.4} y={-2.4} width={6.8} height={4.8} rx={1} fill="var(--mask)" />
                  <text textAnchor="middle" dominantBaseline="central" fontSize={3.2} fill={tone ? 'var(--copper-bright)' : 'var(--silk-dim)'} className="font-mono">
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
          return (
            <motion.g key={n.id} initial={false} animate={{ x: n.x, y: n.y }} transition={reduce ? { duration: 0 } : spring}>
              {kind ? (
                <>
                  {tone && <circle r={R + 1.3} fill="none" stroke={st.stroke} strokeWidth={0.9} strokeDasharray={st.dash} />}
                  <circle r={R} fill={kind === 'red' ? 'var(--led)' : 'var(--chip)'} stroke={kind === 'red' ? 'var(--led)' : 'var(--chip-edge)'} strokeWidth={0.7} style={{ transition: 'fill .3s' }} />
                </>
              ) : (
                <circle r={R} fill={st.fill} stroke={st.stroke} strokeWidth={0.7} strokeDasharray={st.dash} style={{ transition: 'fill .2s, stroke .2s' }} />
              )}
              <text textAnchor="middle" dominantBaseline="central" fontSize={(n.label ?? n.id).length > 2 ? 2.8 : 3.6} fill={kind ? '#fff' : st.text} className="font-mono" style={{ transition: 'fill .2s' }}>
                {n.label ?? n.id}
              </text>
              {badge !== undefined && (
                <text y={-R - 1.6} textAnchor="middle" fontSize={3} fill="var(--copper-bright)" className="font-mono">
                  {badge}
                </text>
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
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-silk-dim">
      {tones.map((t) => (
        <li key={t} className="flex items-center gap-1.5">
          <span aria-hidden className={cn('size-3 rounded-[2px] border', TONE[t].cell)} />
          {TONE[t].label}
        </li>
      ))}
    </ul>
  )
}
