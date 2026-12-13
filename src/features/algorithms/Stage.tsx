import type React from 'react'
import { Component, lazy, Suspense, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { motion } from 'motion/react'
import { cn, prefersReducedMotion } from '@/lib/utils'
import { GridArrows } from './spatial/GridArrows'
import './spatial/stage.css'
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
    cell: 'bg-led text-mask border-led font-bold shadow-[0_0_20px_-4px_rgba(255,74,61,0.65),inset_0_1px_0_rgba(255,255,255,0.3)]',
    barBg: 'var(--led)',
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
    barBg: 'var(--tin-hi)',
    label: 'final / sorted',
  },
  found: {
    cell: 'bg-ok text-mask border-ok font-bold shadow-[0_0_20px_-4px_rgba(79,208,138,0.65),inset_0_1px_0_rgba(255,255,255,0.35)]',
    barBg: 'var(--ok)',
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
  swap: { fill: 'var(--led)', stroke: 'var(--led)', text: 'var(--mask)', pulse: true },
  frontier: { fill: 'var(--mask-raised)', stroke: 'var(--copper)', text: 'var(--silk)', dash: '2 1.4' },
  visited: { fill: 'color-mix(in srgb, var(--tin) 28%, var(--mask))', stroke: 'color-mix(in srgb, var(--tin) 60%, transparent)', text: 'var(--silk)' },
  done: { fill: 'var(--tin-hi)', stroke: 'var(--tin)', text: 'var(--mask)' },
  found: { fill: 'var(--ok)', stroke: 'var(--ok)', text: 'var(--mask)', pulse: true },
  muted: { fill: 'transparent', stroke: 'var(--line)', text: 'color-mix(in srgb, var(--silk-dim) 50%, transparent)' },
}
const SVG_IDLE: { fill: string; stroke: string; text: string; dash?: string; pulse?: boolean } = {
  fill: 'var(--chip)',
  stroke: 'var(--chip-edge)',
  text: 'var(--chip-ink)',
}

const spring = { type: 'spring', stiffness: 420, damping: 30 } as const

const Surfaces = lazy(() => import('./spatial/Surfaces'))

function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

function useReducedMotion() {
  return useSyncExternalStore(subscribeReduced, prefersReducedMotion, () => true)
}

class SurfaceBoundary extends Component<{ children: React.ReactNode; onFail: () => void }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

interface StageProps {
  frame: Frame
  className?: string
  flat?: boolean
  onRendererChange?: (renderer: 'webgl' | 'flat') => void
}

export function Stage({ frame, className, flat, onRendererChange }: StageProps) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [ready, setReady] = useState(false)
  const allow3D = !flat && !reduced && typeof WebGL2RenderingContext !== 'undefined'
  const renderer = allow3D && ready ? 'webgl' : 'flat'
  useEffect(() => {
    onRendererChange?.(renderer)
  }, [renderer, onRendererChange])
  // Follow the operation on small screens without moving the document or
  // resetting a learner's manual pan when the active region is still visible.
  useEffect(() => {
    const stage = root.current
    const viewport = stage?.parentElement
    if (!stage || !viewport || viewport.scrollWidth <= viewport.clientWidth) return
    const target = stage.querySelector('[data-tone="active"],[data-tone="swap"],[data-tone="found"]')
      ?? stage.querySelector('[data-tone="compare"]')
    if (!target) return
    const box = target.getBoundingClientRect()
    const view = viewport.getBoundingClientRect()
    if (box.left < view.left || box.right > view.right) {
      const delta = (box.left + box.right - view.left - view.right) / 2
      viewport.scrollBy({ left: delta, behavior: reduced ? 'instant' : 'smooth' })
    }
  }, [frame, reduced])
  return (
    <div className="trace-viewport">
      <div ref={root} data-renderer={renderer} className={cn('trace-stage flex flex-col gap-6', className)}>
        {allow3D && (
          <SurfaceBoundary onFail={() => setReady(false)}>
            <Suspense fallback={null}>
              <Surfaces root={root} frame={frame} onReady={setReady} />
            </Suspense>
          </SurfaceBoundary>
        )}
        {(frame.graph || frame.grid) && (
          <div className={cn('grid gap-6', frame.graph && frame.grid && 'trace-mixed')}>
            {frame.graph && <GraphView g={frame.graph} />}
            {frame.grid && <GridView g={frame.grid} />}
          </div>
        )}
        {frame.arrays?.map((a, i) => <ArrayView key={a.label ?? i} a={a} />)}
      </div>
    </div>
  )
}

/* ───────────── arrays & bars ───────────── */

function ArrayView({ a }: { a: ArrayLayer }) {
  const reduce = useReducedMotion()
  const rowId = useId()
  const n = a.values.length
  const nums = a.values.filter((v): v is number => typeof v === 'number')
  const max = Math.max(1, ...nums.map(Math.abs))
  const ptrAt = new Map<number, string[]>()
  for (const [name, i] of Object.entries(a.pointers ?? {})) ptrAt.set(i, [...(ptrAt.get(i) ?? []), name])
  const len = Math.max(2, ...a.values.map((v) => String(v ?? '').length),
    ...Object.keys(a.pointers ?? {}).map((v) => v.length))
  const gap = a.bars ? 14 : 8
  const cellWidth = Math.min(112, Math.max(31, 13 + len * 8))
  const cap = Math.max(cellWidth, a.bars ? 42 : 74)
  const gutter = ptrAt.has(n) ? 38 : 0
  const widthFor = (w: number) => Math.max(1, n) * (w + gap) - gap
  const cols = `repeat(${Math.max(n, 1)}, minmax(0, 1fr))`
  const firstSwap = a.ids && a.values.findIndex((_, i) => a.tones?.[i] === 'swap')
  const size = n > 16 ? 'text-[11px]' : n > 10 ? 'text-[13px]' : 'text-[15px]'

  return (
    <figure className={cn('mx-auto w-full', a.ranges?.some((r) => r.label) && !a.label && 'pt-5')}
      style={{ minWidth: widthFor(cellWidth) + gutter * 2, maxWidth: widthFor(cap) + gutter * 2 }}
    >
      <div className="flex flex-col gap-2" style={{ paddingInline: gutter }}>
        {a.label && (
          <figcaption className={cn('trace-label shrink-0 font-mono text-[11.5px] text-copper', a.ranges?.some((r) => r.label) && 'mb-6')}>
            {a.label}
          </figcaption>
        )}
        <div className="relative">
          {/* ranges sit behind the cells */}
          {a.ranges?.map((r, k) => (
            <motion.div
              key={k}
              layout={!reduce}
              transition={spring}
              className={cn(
                'absolute -inset-y-2 rounded-[6px] border-2',
                r.tone === 'muted' ? 'border-line bg-mask-sunken/30 opacity-60'
                  : r.tone === 'found' ? 'border-ok bg-ok/10'
                  : r.tone === 'visited' ? 'border-tin/60 bg-tin/10'
                  : 'border-copper/75 bg-copper/10',
                r.tone === 'frontier' && 'border-dashed',
              )}
              style={{
                left: `calc((100% + ${gap}px) * ${r.from / n} - 4px)`,
                width: `calc((100% + ${gap}px) * ${(r.to - r.from + 1) / n} - ${gap - 8}px)`,
              }}
            >
              {r.label && (
                <span className="absolute -top-5 left-1.5 rounded-[2px] bg-mask px-1 font-mono text-[10.5px] font-semibold text-copper-bright">
                  {r.label}
                </span>
              )}
            </motion.div>
          ))}
          <div className="relative grid items-end" style={{ gridTemplateColumns: cols, gap, height: a.bars ? 176 : undefined }}>
            {n === 0 && <span className="grid h-12 place-items-center text-sm text-silk-dim">Empty</span>}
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
                  data-crossover={tone === 'swap' && firstSwap !== undefined && i !== firstSwap ? 'lift' : undefined}
                  data-surface={a.bars ? 'bar' : 'cell'}
                  data-tone={tone ?? (isEmpty ? 'empty' : a.bars ? 'bar' : 'idle')}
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
                    a.bars ? 'items-start pt-1.5' : 'min-h-12 py-2',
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
                    className="px-1 text-center leading-tight [overflow-wrap:anywhere]"
                  >
                    {v ?? ''}
                  </motion.span>
                </motion.div>
              )
            })}
          </div>
          {/* index labels and glowing pointer pins */}
          <div className="mt-2 grid" style={{ gridTemplateColumns: cols, gap, minHeight: a.pointers || a.bars ? 64 : undefined }}>
            {a.values.map((_, i) => (
              <div key={i} className="flex min-w-0 flex-col items-center">
                <span className="max-w-full text-center font-mono text-[10.5px] text-silk-dim [overflow-wrap:anywhere]">{a.indexLabels?.[i] ?? i}</span>
                {ptrAt.get(i)?.map((p) => (
                  <motion.span
                    key={p}
                    layoutId={reduce ? undefined : `${rowId}-ptr-${p}`}
                    transition={spring}
                    className="mt-1 inline-flex max-w-full flex-col items-center font-mono text-[11px] font-semibold leading-none text-copper-bright"
                  >
                    <span aria-hidden className="text-[9px]">▲</span>
                    <span className="mt-0.5 max-w-full rounded-[3px] border border-copper/55 bg-copper/15 px-1 py-0.5 shadow-[0_0_10px_-3px_var(--copper-glow)]">
                      {p}
                    </span>
                  </motion.span>
                ))}
              </div>
            ))}
          </div>
          {/* a pointer one past the end (e.g. hi = n) */}
          {ptrAt.get(n) && (
            <span className="absolute left-full bottom-0 ml-2 flex flex-col items-center rounded-[3px] border border-copper/50 bg-copper/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-copper-bright">
              {ptrAt.get(n)!.map((p) => <span key={p}>{p}→</span>)}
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
  const valueWidth = Math.max(1, ...g.cells.flat().map((v) => String(v ?? '').length)) * 9 + 12
  const colW = `${Math.max(valueWidth, big > 12 ? 34 : big > 8 ? 42 : 52)}px`
  const arrowTo = new Set(g.arrows?.map((a) => `${a.to[0]},${a.to[1]}`))
  return (
    <figure className="min-w-min">
      {g.label && <figcaption className="mb-2.5 font-mono text-[11.5px] uppercase tracking-[0.06em] text-copper">{g.label}</figcaption>}
      <div className="pb-1">
        <div className="trace-grid relative grid gap-3" style={{ gridTemplateColumns: `${g.rowLabels ? 'auto ' : ''}repeat(${C}, minmax(${colW}, 1fr))` }}>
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
                const isElevated = tone === 'active' || tone === 'swap' || tone === 'found'
                return (
                  <motion.span
                    key={c}
                    data-grid-cell={k}
                    data-surface="cell"
                    data-tone={tone ?? (v === null ? 'empty' : 'idle')}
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
                    {arrowTo.has(k) && <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[4px] ring-2 ring-copper-bright/75" />}
                  </motion.span>
                )
              })}
            </Row>
          ))}
          {g.arrows?.length ? <GridArrows arrows={g.arrows} /> : null}
        </div>
      </div>
    </figure>
  )
}
const Row = ({ children }: { children: React.ReactNode }) => <>{children}</>

/* ───────────── graphs and trees ───────────── */

function GraphView({ g }: { g: GraphLayer }) {
  const reduce = useReducedMotion()
  const graphId = useId()
  const pos = new Map(g.nodes.map((n) => [n.id, n]))
  const R = g.nodes.length > 14 ? 3.8 : 4.8
  const anyDirected = g.edges.some((e) => e.directed) && !g.plain
  return (
    <figure className="min-w-0">
      {g.label && <figcaption className="mb-2 font-mono text-[11.5px] uppercase tracking-[0.06em] text-copper">{g.label}</figcaption>}
      <svg viewBox="-6 -8 112 116" className="trace-graph mx-auto block w-full" role="img" aria-label={g.label ?? 'graph'}>
        <title>{g.label ?? 'Graph'}</title>
        <defs>
          <filter id={`${graphId}-glow`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {anyDirected &&
            (['idle', 'active', 'compare', 'swap', 'frontier', 'visited', 'done', 'found', 'muted'] as const).map((t) => (
              <marker key={t} id={`${graphId}-ah-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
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
                markerEnd={e.directed && !g.plain ? `url(#${graphId}-ah-${tone ?? 'idle'})` : undefined}
                style={{ transition: 'stroke .2s, stroke-width .2s' }}
              />
              {/* Animated signal flow pulse along active / compare / found edges */}
              {!reduce && st?.pulse && (
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="var(--silk)"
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
                  filter={`url(#${graphId}-glow)`}
                />
              )}
              {kind ? (
                <>
                  {tone && <circle r={R + 1.3} fill="none" stroke={st.stroke} strokeWidth={0.95} strokeDasharray={st.dash} />}
                  <circle
                    r={R}
                    data-surface="disc"
                    data-tone={kind}
                    fill={kind === 'red' ? 'var(--led)' : 'var(--chip)'}
                    stroke={kind === 'red' ? 'var(--led)' : 'var(--chip-edge)'}
                    strokeWidth={0.75}
                    style={{ transition: 'fill .3s' }}
                  />
                </>
              ) : (
                <circle
                  r={R}
                  data-surface="disc"
                  data-tone={tone ?? 'idle'}
                  fill={st.fill}
                  stroke={st.stroke}
                  strokeWidth={isHot ? 1.05 : 0.75}
                  strokeDasharray={st.dash}
                  filter={isHot ? `url(#${graphId}-glow)` : undefined}
                  style={{ transition: 'fill .2s, stroke .2s' }}
                />
              )}
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={(n.label ?? n.id).length > 2 ? 2.8 : 3.6}
                fontWeight={isHot ? 700 : 500}
                fill={kind === 'red' ? 'var(--mask)' : kind === 'black' ? 'var(--chip-ink)' : st.text}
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
