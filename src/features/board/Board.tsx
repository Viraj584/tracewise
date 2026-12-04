import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { distros, languageCatalog, lessonCount, roadmapCatalog, tracks } from '@/content'
import { ALGORITHMS } from '@/content/algorithms/catalog'
import { useProgress } from '@/lib/progress'
import { prefersReducedMotion } from '@/lib/utils'
import { BOARD, POWER, chips, computeTraces, fingers, nets, type ChipDef } from './layout'

gsap.registerPlugin(useGSAP)

const coaMods = import.meta.glob<{ coaMeta?: { lessons: number } }>('../coa/index.ts', { eager: true })
const coaLessons = Object.values(coaMods)[0]?.coaMeta?.lessons ?? 0

export interface ChipProbe {
  chip: ChipDef
  doneCount: number
  total: number
  pct: number
  feeds: string[]
}

/** Denominator (total checkable items) per chip. */
function useTotals() {
  return useMemo(() => {
    const track = (id: string) => {
      const t = tracks.find((x) => x.id === id)
      return t ? lessonCount(t.stages) : 0
    }
    const rm = (pred: (id: string) => boolean) => roadmapCatalog.filter((r) => pred(r.id)).reduce((n, r) => n + r.nodeCount, 0)
    const totals: Record<string, number> = {
      coa: coaLessons,
      languages: languageCatalog.reduce((n, l) => n + l.lessonCount, 0),
      linux: track('linux') + distros.reduce((n, d) => n + lessonCount([d.install, ...d.mastery]), 0),
      hardware: track('hardware'),
      dsa: track('dsa') + ALGORITHMS.length,
      git: track('git'),
      roadmaps: rm(() => true),
      cybersecurity: rm((id) => id.startsWith('cybersecurity-')),
      'machine-learning': rm((id) => ['machine-learning', 'ai-engineering', 'mlops'].includes(id)),
    }
    for (const c of chips) if (!(c.id in totals)) totals[c.id] = rm((id) => id === c.id)
    return totals
  }, [])
}

export function Board({ onProbe }: { onProbe?: (probe: ChipProbe | null) => void }) {
  const navigate = useNavigate()
  const traces = useMemo(() => computeTraces(), [])
  const totals = useTotals()
  const done = useProgress((s) => s.done)
  const [hot, setHot] = useState<string | null>(null)
  const root = useRef<SVGSVGElement>(null)
  const chipById = useMemo(() => new Map(chips.map((c) => [c.id, c])), [])

  const countFor = (c: ChipDef) => Object.keys(done).filter((k) => c.prefixes.some((p) => k.startsWith(p))).length
  const ratio = (c: ChipDef) => {
    const total = totals[c.id] ?? 0
    if (!total) return 0
    return Math.min(1, countFor(c) / total)
  }

  const handleHover = (chip: ChipDef | null) => {
    setHot(chip?.id ?? null)
    if (!onProbe) return
    if (!chip) {
      onProbe(null)
      return
    }
    const total = totals[chip.id] ?? 0
    const doneCount = countFor(chip)
    const feeds = nets
      .filter(([f]) => f === chip.id)
      .map(([, t]) => chipById.get(t))
      .filter((x): x is ChipDef => Boolean(x))
      .map((x) => `${x.ref} ${x.title}`)
    onProbe({ chip, doneCount, total, pct: total ? Math.min(100, Math.round((doneCount / total) * 100)) : 0, feeds })
  }

  // Power-on sequence: once per session. Traces energise outward from J1, chips wake as current reaches them.
  useGSAP(
    () => {
      const svg = root.current
      if (!svg) return
      let seen = false
      try {
        seen = sessionStorage.getItem('tw-powered') === '1'
      } catch {
        /* storage unavailable */
      }
      if (seen || prefersReducedMotion()) return
      try {
        sessionStorage.setItem('tw-powered', '1')
      } catch {
        /* ignore */
      }
      const paths = gsap.utils.toArray<SVGPathElement>('[data-trace]', svg)
      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } })
      tl.from('[data-led]', { opacity: 0.15, duration: 0.25 })
      tl.from('[data-chip]', { opacity: 0.25, duration: 0.01 }, '<')
      paths.forEach((p) => {
        const len = p.getTotalLength()
        const depth = Number(p.dataset.depth)
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
        tl.to(p, { strokeDashoffset: 0, duration: 0.55 }, 0.25 + depth * 0.45)
        tl.to(`[data-chip="${p.dataset.to}"]`, { opacity: 1, duration: 0.25 }, 0.25 + depth * 0.45 + 0.45)
      })
      tl.to('[data-chip="coa"],[data-chip="languages"],[data-chip="linux"]', { opacity: 1, duration: 0.2 }, 0.7)
      tl.set(paths, { clearProps: 'strokeDasharray,strokeDashoffset' })
      tl.from('[data-finger]', { opacity: 0, y: 8, stagger: 0.05, duration: 0.28 }, '-=0.4')
    },
    { scope: root },
  )

  // Current path to the hovered chip: every ancestor back to J1, each with the time current reaches it.
  const flow = useMemo(() => energisePath(hot), [hot])
  const isHotTrace = (from: string, to: string) => flow.edges.has(`${from}>${to}`)

  return (
    <svg
      ref={root}
      viewBox={`0 0 ${BOARD.w} ${BOARD.h}`}
      className="block h-auto w-full select-none"
      aria-label="Study board: each chip is a subject; traces show the order to learn them in"
    >
      <defs>
        <pattern id="tw-grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="var(--line)" />
        </pattern>
        <linearGradient id="tw-gold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f8de9c" />
          <stop offset="0.52" stopColor="#dfb156" />
          <stop offset="1" stopColor="#9c7428" />
        </linearGradient>
        <radialGradient id="tw-solder" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="var(--tin)" />
          <stop offset="1" stopColor="#6f7a76" />
        </radialGradient>
        <linearGradient id="tw-epoxy" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#182233" />
          <stop offset="1" stopColor="var(--chip)" />
        </linearGradient>
        <filter id="tw-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <style>{`
          @keyframes tw-energise { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
          @keyframes tw-wake { to { opacity: 1; } }
          .tw-energise { stroke-dasharray: 1; stroke-dashoffset: 1; animation: tw-energise ${HOP}s cubic-bezier(.65,0,.35,1) forwards; }
          .tw-wake { opacity: 0; animation: tw-wake .22s ease-out forwards; }
          @keyframes tw-flow { to { stroke-dashoffset: -96; } }
          .tw-pulse { stroke-dasharray: 10 86; animation: tw-flow 1.1s linear infinite; }
          .tw-pulse-slow { stroke-dasharray: 6 140; animation: tw-flow 3.2s linear infinite; }
          @media (prefers-reduced-motion: reduce) { .tw-pulse, .tw-pulse-slow { animation: none; stroke-dasharray: none; opacity: .5 } .tw-energise { animation: none; stroke-dashoffset: 0; } .tw-wake { animation: none; opacity: 1; } }
        `}</style>
      </defs>

      {/* board outline with rounded corners, inner copper keepout, and mounting holes */}
      <rect x="1" y="1" width={BOARD.w - 2} height={BOARD.h - 60} rx="14" fill="var(--mask)" stroke="var(--line-strong)" />
      <rect x="1" y="1" width={BOARD.w - 2} height={BOARD.h - 60} rx="14" fill="url(#tw-grid)" />
      <rect x="10" y="10" width={BOARD.w - 20} height={BOARD.h - 78} rx="10" fill="none" stroke="var(--line)" strokeDasharray="3 5" aria-hidden />
      {[
        [26, 26],
        [BOARD.w - 26, 26],
        [26, BOARD.h - 84],
        [BOARD.w - 26, BOARD.h - 84],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`} aria-hidden>
          <circle cx={x} cy={y} r="9.5" fill="none" stroke="var(--copper)" strokeWidth="3" opacity="0.65" />
          <circle cx={x} cy={y} r="5.5" fill="var(--mask-sunken)" />
        </g>
      ))}
      {/* optical fiducials + SMD crystal oscillator Y1 & decoupling caps */}
      {[
        [64, 26],
        [BOARD.w - 64, 26],
      ].map(([x, y]) => (
        <g key={`f${x}`} aria-hidden>
          <circle cx={x} cy={y} r="6.5" fill="none" stroke="var(--line-strong)" strokeWidth="1" />
          <circle cx={x} cy={y} r="3.8" fill="url(#tw-solder)" />
        </g>
      ))}
      {/* Y1 24MHz crystal oscillator near power rail */}
      <g aria-hidden opacity="0.72">
        <rect x="34" y="294" width="38" height="22" rx="3" fill="var(--mask-raised)" stroke="var(--tin)" strokeWidth="1.2" />
        <rect x="39" y="299" width="28" height="12" rx="1.5" fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="0.8" />
        <text x="53" y="287" textAnchor="middle" className="font-mono" fontSize="9.5" fill="var(--silk-dim)">Y1 24MHz</text>
      </g>
      {/* SMD decoupling capacitors C1..C3 (positioned clear of copper traces) */}
      {[
        [72, 118, 'C1'],
        [72, 372, 'C2'],
        [52, 650, 'C3'],
      ].map(([x, y, label]) => (
        <g key={String(label)} aria-hidden opacity="0.65">
          <rect x={Number(x)} y={Number(y)} width="16" height="8" rx="1" fill="var(--copper-deep)" stroke="var(--tin)" strokeWidth="1" />
          <rect x={Number(x)} y={Number(y)} width="3.5" height="8" fill="var(--tin)" />
          <rect x={Number(x) + 12.5} y={Number(y)} width="3.5" height="8" fill="var(--tin)" />
          <text x={Number(x) + 8} y={Number(y) - 4} textAnchor="middle" className="font-mono" fontSize="9" fill="var(--silk-dim)">{label}</text>
        </g>
      ))}
      <text x={BOARD.w - 86} y="30" textAnchor="end" className="font-mono" fontSize="11" fill="var(--silk-dim)" aria-hidden>
        TRACEWISE REV 2.0 · 4-LAYER FR-4 · CE STUDY BOARD
      </text>

      {/* traces */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {traces.map((t) => (
          <path
            key={`${t.from}-${t.to}`}
            data-trace
            data-depth={t.depth}
            data-to={t.to}
            d={t.d}
            stroke="var(--copper)"
            strokeWidth={isHotTrace(t.from, t.to) ? 4 : 3}
            opacity={hot === null || isHotTrace(t.from, t.to) ? 0.85 : t.from === hot ? 0.6 : 0.24}
            style={{ transition: 'opacity .2s, stroke-width .2s' }}
          />
        ))}
        {hot === null &&
          traces.map((t) =>
            t.from === 'J1' ? <path key={`p-${t.from}-${t.to}`} d={t.d} className="tw-pulse-slow" stroke="var(--copper-bright)" strokeWidth="3" aria-hidden /> : null,
          )}
        {hot !== null &&
          traces.map((t) => {
            const k = `${t.from}>${t.to}`
            const at = flow.edges.get(k)
            if (at !== undefined)
              return (
                <g key={`e-${hot}-${k}`} aria-hidden>
                  <path d={t.d} pathLength={1} className="tw-energise" stroke="var(--copper-bright)" strokeWidth="4.5" style={{ animationDelay: `${at}s` }} />
                  <g className="tw-wake" style={{ animationDelay: `${at + HOP}s` }}>
                    <path d={t.d} className="tw-pulse" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.5" />
                  </g>
                </g>
              )
            if (t.from === hot)
              return (
                <g key={`n-${hot}-${k}`} className="tw-wake" style={{ animationDelay: `${flow.chips.get(hot)! + 0.15}s` }} aria-hidden>
                  <path d={t.d} className="tw-pulse-slow" stroke="var(--copper-bright)" strokeWidth="3" />
                </g>
              )
            return null
          })}
      </g>

      {/* J1 power jack + PWR LED */}
      <g aria-hidden>
        <rect x={POWER.x - 14} y={POWER.y - 38} width="48" height="76" rx="4" fill="url(#tw-epoxy)" stroke="var(--chip-edge)" />
        <circle cx={POWER.x + 10} cy={POWER.y} r="12" fill="var(--mask-sunken)" stroke="var(--tin)" strokeWidth="2" />
        <circle cx={POWER.x + 10} cy={POWER.y} r="4" fill="url(#tw-solder)" />
        <text x={POWER.x - 12} y={POWER.y - 48} className="font-mono" fontSize="11.5" fill="var(--copper-bright)">
          J1 · 5V
        </text>
        <g data-led>
          <rect x={POWER.x - 4} y={POWER.y + 54} width="24" height="12" rx="2" fill="var(--ok)" />
          <circle cx={POWER.x + 8} cy={POWER.y + 60} r="15" fill="var(--ok)" opacity="0.22" />
        </g>
        <text x={POWER.x - 12} y={POWER.y + 84} className="font-mono" fontSize="10.5" fill="var(--silk-dim)">
          D1 PWR
        </text>
      </g>

      {/* chips */}
      {chips.map((c) => (
        <Chip
          key={c.id}
          chip={c}
          ratio={ratio(c)}
          total={totals[c.id] ?? 0}
          dimmed={hot !== null && !flow.chips.has(c.id)}
          litAt={flow.chips.get(c.id) ?? null}
          litKey={hot}
          onHover={(on) => handleHover(on ? c : null)}
          onOpen={() => navigate(c.href)}
        />
      ))}

      {/* gold-finger edge connector (5 PCIe banks: Library, Certs, Projects, Repos, Visual Lab) */}
      <g>
        <path
          d={`M${fingers[0].x - 24} ${BOARD.h - 59} V${BOARD.h - 4} H${fingers[fingers.length - 1].x + fingers[fingers.length - 1].w + 24} V${BOARD.h - 59}`}
          fill="var(--mask)"
          stroke="var(--line-strong)"
        />
        {fingers.map((f) => (
          <a
            key={f.id}
            href={f.href}
            data-finger
            aria-label={`${f.title} (${f.ref})`}
            className="cursor-pointer outline-none [&:focus-visible_.ring]:opacity-100 [&:hover_.f-label]:fill-[var(--copper-bright)]"
            onClick={(e) => {
              e.preventDefault()
              navigate(f.href)
            }}
          >
            {Array.from({ length: 11 }, (_, i) => (
              <rect key={i} x={f.x + 6 + i * 16} y={BOARD.h - 46} width="10" height="38" rx="1.5" fill="url(#tw-gold)" opacity="0.92" />
            ))}
            <text x={f.x + f.w / 2} y={BOARD.h - 68} textAnchor="middle" fontSize="13.5" fill="var(--silk)" className="f-label font-display transition-colors" fontWeight="660">
              {f.title}
            </text>
            <rect className="ring" x={f.x - 4} y={BOARD.h - 72} width={f.w + 8} height="68" rx="4" fill="none" stroke="var(--copper-bright)" strokeWidth="2" opacity="0" />
          </a>
        ))}
      </g>
    </svg>
  )
}

function Chip({
  chip: c,
  ratio,
  total,
  dimmed,
  litAt,
  litKey,
  onHover,
  onOpen,
}: {
  chip: ChipDef
  ratio: number
  total: number
  dimmed: boolean
  litAt: number | null
  litKey: string | null
  onHover: (on: boolean) => void
  onOpen: () => void
}) {
  const pitch = 14
  const pinLen = 9
  const sides = c.kind === 'qfp' ? (['top', 'right', 'bottom', 'left'] as const) : (['top', 'bottom'] as const)
  const pins: { x: number; y: number; w: number; h: number }[] = []
  for (const side of sides) {
    const horizontal = side === 'top' || side === 'bottom'
    const span = horizontal ? c.w : c.h
    const n = Math.max(2, Math.floor((span - 24) / pitch))
    const start = (span - (n - 1) * pitch) / 2
    for (let i = 0; i < n; i++) {
      const o = start + i * pitch
      if (side === 'top') pins.push({ x: c.x + o - 3, y: c.y - pinLen, w: 6, h: pinLen })
      if (side === 'bottom') pins.push({ x: c.x + o - 3, y: c.y + c.h, w: 6, h: pinLen })
      if (side === 'left') pins.push({ x: c.x - pinLen, y: c.y + o - 3, w: pinLen, h: 6 })
      if (side === 'right') pins.push({ x: c.x + c.w, y: c.y + o - 3, w: pinLen, h: 6 })
    }
  }
  const soldered = Math.round(ratio * pins.length)
  const pct = Math.round(ratio * 100)
  const big = c.kind === 'qfp' && c.w >= 200

  return (
    <a
      href={c.href}
      data-chip={c.id}
      aria-label={`${c.title}: ${pct}% complete${total ? ` of ${total} items` : ''}`}
      className="cursor-pointer outline-none [&:focus-visible_.ring]:opacity-100"
      style={{ opacity: dimmed ? 0.5 : 1, transition: 'opacity .2s' }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      onClick={(e) => {
        e.preventDefault()
        onOpen()
      }}
    >
      {/* footprint pads (copper) under pins */}
      {pins.map((p, i) => (
        <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx="1" fill={i < soldered ? 'url(#tw-solder)' : 'none'} stroke={i < soldered ? 'none' : 'var(--copper)'} strokeWidth="1.2" />
      ))}
      {/* energised: pins and package edge light up when current arrives */}
      {litAt !== null && (
        <g key={litKey} className="tw-wake" style={{ animationDelay: `${litAt}s` }} aria-hidden>
          <rect x={c.x - 2} y={c.y - 2} width={c.w + 4} height={c.h + 4} rx="5" fill="none" stroke="var(--copper-bright)" strokeWidth="6" opacity="0.48" filter="url(#tw-glow)" />
          {pins.map((p, i) => (
            <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx="1" fill="var(--copper-bright)" />
          ))}
        </g>
      )}
      {/* package body */}
      <rect x={c.x} y={c.y} width={c.w} height={c.h} rx="3" fill="url(#tw-epoxy)" stroke="var(--chip-edge)" />
      <rect x={c.x + 1.5} y={c.y + 1.5} width={c.w - 3} height={c.h - 3} rx="2" fill="none" stroke="rgba(255,255,255,.07)" />
      {/* pin-1 dot */}
      <circle cx={c.x + 12} cy={c.y + 12} r="3.5" fill="var(--mask-sunken)" stroke="rgba(248,222,156,.35)" />
      {/* silkscreen refdes outside the package */}
      <text x={c.x} y={c.y - (c.kind === 'qfp' ? 15 : 14)} fontSize="11.5" fill="var(--silk-dim)" className="font-mono">
        {c.ref}
      </text>
      {/* laser-etched marking on the package */}
      <text x={c.x + 18} y={c.y + (big ? 52 : c.h / 2 + 2)} fontSize={big ? 30 : 19} fill="var(--chip-ink)" className="font-display" fontWeight="760" style={{ fontStretch: '78%' }}>
        {c.title}
      </text>
      <text x={c.x + 18} y={c.y + (big ? 74 : c.h / 2 + 22)} fontSize="12" fill="var(--chip-ink)" opacity="0.6" className="font-mono">
        {total ? `${pct}% soldered` : 'ready'}
      </text>
      {big && <ChipDetail chip={c} />}
      {litAt !== null && (
        <rect key={`edge-${litKey}`} className="tw-wake" style={{ animationDelay: `${litAt}s` }} x={c.x + 0.75} y={c.y + 0.75} width={c.w - 1.5} height={c.h - 1.5} rx="3" fill="none" stroke="var(--copper-bright)" strokeWidth="1.5" aria-hidden />
      )}
      <rect className="ring" x={c.x - 14} y={c.y - 14} width={c.w + 28} height={c.h + 28} rx="6" fill="none" stroke="var(--copper-bright)" strokeWidth="2" opacity="0" />
    </a>
  )
}

const chipBlurb: Record<string, string> = {
  coa: 'What the machine actually does',
  languages: 'From hello world to internals',
  linux: 'From first boot to kernel builds',
}

function ChipDetail({ chip: c }: { chip: ChipDef }) {
  return (
    <text x={c.x + 18} y={c.y + c.h - 22} fontSize="13.5" fill="var(--chip-ink)" opacity="0.75" className="font-body">
      {chipBlurb[c.id]}
    </text>
  )
}

/** Seconds for current to cross one trace. */
const HOP = 0.36

/**
 * Every net on a path from J1 to `target`, with the time current enters it, and the time each chip on the path lights.
 * A chip with several feeding nets lights once its last feed arrives.
 */
function energisePath(target: string | null) {
  const edges = new Map<string, number>()
  const chipsAt = new Map<string, number>()
  if (!target) return { edges, chips: chipsAt }
  const lit = new Set<string>([target])
  for (let grew = true; grew; ) {
    grew = false
    for (const [f, t] of nets)
      if (lit.has(t) && f !== 'J1' && !lit.has(f)) {
        lit.add(f)
        grew = true
      }
  }
  const time = new Map<string, number>([['J1', 0]])
  const at = (id: string): number => {
    if (time.has(id)) return time.get(id)!
    const feeds = nets.filter(([f, t]) => t === id && (f === 'J1' || lit.has(f)))
    const v = Math.max(...feeds.map(([f]) => at(f) + HOP + 0.06))
    time.set(id, v)
    return v
  }
  for (const id of lit) chipsAt.set(id, at(id))
  for (const [f, t] of nets) if (lit.has(t) && (f === 'J1' || lit.has(f))) edges.set(`${f}>${t}`, at(f) + (f === 'J1' ? 0 : 0.06))
  return { edges, chips: chipsAt }
}
