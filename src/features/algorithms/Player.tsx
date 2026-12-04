import type React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Pause, Play, Repeat, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import { cn, prefersReducedMotion } from '@/lib/utils'
import { Stage, ToneLegend } from './Stage'
import type { Tone, Trace } from './trace'
import { tracers } from './tracers'

const SPEEDS = [0.5, 1, 2, 4]

/** Loads the tracer for `id` and plays its frames. */
export function AlgoPlayer({ id }: { id: string }) {
  const [trace, setTrace] = useState<Trace | null>(null)
  const [err, setErr] = useState(false)
  useEffect(() => {
    let alive = true
    const load = tracers[id]
    if (!load) return
    load()
      .then((m) => alive && setTrace(m.trace()))
      .catch(() => alive && setErr(true))
    return () => {
      alive = false
    }
  }, [id])
  if (!tracers[id]) return null
  if (err) return <p className="text-silk-dim">The animation failed to load.</p>
  if (!trace) return <div className="h-[440px] animate-pulse rounded-[8px] border border-line bg-mask-sunken/50" />
  return <Playback key={id} id={id} trace={trace} />
}

function Playback({ id, trace }: { id: string; trace: Trace }) {
  const { frames, pseudo } = trace
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const [loop, setLoop] = useState(true)
  const [speed, setSpeed] = useState(1)
  const last = frames.length - 1
  const f = frames[i]
  const prevVars = i > 0 ? frames[i - 1]?.vars : undefined
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!playing) return
    const delay = i >= last ? 1800 / speed : 1250 / speed
    const t = setTimeout(() => {
      if (i >= last) {
        if (loop) setI(0)
        else setPlaying(false)
      } else {
        setI((x) => Math.min(last, x + 1))
      }
    }, delay)
    return () => clearTimeout(t)
  }, [playing, i, last, speed, loop])

  const tones = useMemo(() => {
    const s = new Set<Tone>()
    for (const fr of frames) {
      fr.arrays?.forEach((a) => Object.values(a.tones ?? {}).forEach((t) => s.add(t)))
      Object.values(fr.grid?.tones ?? {}).forEach((t) => s.add(t))
      Object.values(fr.graph?.nodeTones ?? {}).forEach((t) => s.add(t))
    }
    return (['active', 'compare', 'swap', 'frontier', 'visited', 'done', 'found', 'muted'] as Tone[]).filter((t) => s.has(t))
  }, [frames])

  const go = (n: number) => {
    setPlaying(false)
    setI(Math.max(0, Math.min(last, n)))
  }

  /** Clicking a pseudocode line jumps to the next step executing that line (wrapping around). */
  const jumpToLine = (lineIdx: number) => {
    let target = frames.findIndex((fr, idx) => idx > i && fr.line === lineIdx)
    if (target === -1) target = frames.findIndex((fr) => fr.line === lineIdx)
    if (target !== -1) go(target)
  }

  const toggle = () => {
    if (i >= last) {
      setI(0)
      setPlaying(true)
    } else setPlaying((p) => !p)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
    const keys: Record<string, () => void> = {
      ArrowRight: () => go(i + 1),
      ArrowLeft: () => go(i - 1),
      ' ': () => toggle(),
      k: () => toggle(),
      Home: () => go(0),
      End: () => go(last),
    }
    const fn = keys[e.key]
    if (!fn) return
    e.preventDefault()
    fn()
  }

  const pct = last > 0 ? Math.round((i / last) * 100) : 100

  return (
    <div
      ref={root}
      role="application"
      tabIndex={0}
      onKeyDown={onKey}
      aria-label="Interactive algorithm trace. Space plays or pauses, arrow keys step, click any pseudocode line to jump."
      className="grid gap-px overflow-hidden rounded-[8px] border border-line-strong bg-line shadow-[var(--plate-shadow)] outline-none focus-visible:ring-2 focus-visible:ring-copper lg:grid-cols-[minmax(0,1fr)_360px]"
    >
      {/* stage */}
      <div className="flex min-w-0 flex-col bg-mask-sunken">
        {/* PCB Telemetry Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-mask-raised/55 px-4 py-2.5 font-mono text-[12px]">
          <span className="flex min-w-0 items-center gap-2 text-silk">
            <span
              className={cn(
                'size-2 shrink-0 rounded-full',
                playing ? 'tw-led-live bg-ok' : i === last ? 'bg-tin' : 'bg-copper',
              )}
              aria-hidden
            />
            <span className="truncate">{trace.input}</span>
          </span>
          <span className="flex shrink-0 items-center gap-3 text-silk-dim tabular-nums">
            <span className="hidden rounded-[3px] border border-line bg-mask-sunken px-1.5 py-0.5 text-[10.5px] uppercase tracking-[0.06em] sm:inline">
              {playing ? 'LIVE' : i === last ? 'DONE' : 'PAUSED'}
            </span>
            <span>
              Step {i + 1} / {frames.length}
            </span>
          </span>
        </div>

        {/* Animated Workbench Canvas with subtle PCB drill grid */}
        <div className="relative min-h-[340px] flex-1 overflow-x-auto px-4 pb-8 pt-9 sm:px-6">
          <div aria-hidden className="board-drill pointer-events-none absolute inset-0 opacity-85" />
          <div className="relative">
            <Stage frame={f} />
          </div>
        </div>

        {/* Live Step Progress Copper Trace */}
        <div aria-hidden className="h-[2px] w-full bg-line/60">
          <div
            className="h-full bg-copper-bright transition-[width] duration-300 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Prominent "Happening now" narration box */}
        <div className="border-t border-line bg-mask px-4 py-3.5 sm:px-6">
          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-copper">
            Step {i + 1} of {frames.length} · What’s happening now
          </p>
          <p aria-live="polite" className="mt-1 min-h-[2.8rem] text-[16px] leading-snug text-silk">
            {f.note}
          </p>
        </div>

        {/* Interactive Transport Controls */}
        <div className="flex flex-wrap items-center gap-2 border-t border-line bg-mask-raised/45 px-3 py-2.5 sm:px-5">
          <Btn label="Restart" onClick={() => go(0)}>
            <RotateCcw className="size-4" />
          </Btn>
          <Btn label="Previous step" onClick={() => go(i - 1)} disabled={i === 0}>
            <SkipBack className="size-4" />
          </Btn>
          <button
            type="button"
            onClick={toggle}
            className="grid size-10 place-items-center rounded-full bg-copper text-mask shadow-[0_0_16px_-4px_var(--copper-glow)] transition-transform hover:scale-105 hover:bg-copper-bright active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-bright focus-visible:ring-offset-2 focus-visible:ring-offset-mask"
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
          </button>
          <Btn label="Next step" onClick={() => go(i + 1)} disabled={i === last}>
            <SkipForward className="size-4" />
          </Btn>
          <button
            type="button"
            aria-pressed={loop}
            aria-label={loop ? 'Loop playback on' : 'Loop playback off'}
            title={loop ? 'Loop on' : 'Loop off'}
            onClick={() => setLoop((l) => !l)}
            className={cn(
              'grid size-9 place-items-center rounded-full border transition-colors',
              loop ? 'border-copper/60 bg-copper/15 text-copper-bright' : 'border-transparent text-silk-dim hover:bg-mask-raised hover:text-silk',
            )}
          >
            <Repeat className="size-3.5" />
          </button>

          <input
            type="range"
            min={0}
            max={last}
            value={i}
            onChange={(e) => go(+e.target.value)}
            aria-label="Scrub through steps"
            className="mx-1.5 h-1.5 min-w-[110px] flex-1 cursor-pointer accent-[var(--copper)]"
          />

          <div role="group" aria-label="Speed" className="flex overflow-hidden rounded-[4px] border border-line bg-mask-sunken">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={speed === s}
                onClick={() => setSpeed(s)}
                className={cn('px-2 py-1 font-mono text-[12px] transition-colors', speed === s ? 'bg-copper text-mask font-semibold' : 'text-silk-dim hover:text-silk')}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Pseudocode + Live Diff Variables */}
      <aside className="flex min-w-0 flex-col bg-mask">
        <div className="flex items-center justify-between gap-2 border-b border-line bg-mask-raised/35 px-4 py-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">Pseudocode</p>
          <span className="font-mono text-[10.5px] text-silk-dim">Click line to jump</span>
        </div>
        <ol className="py-2 font-mono text-[13px] leading-[1.7]">
          {pseudo.map((l, k) => {
            const active = f.line === k
            const clickable = Boolean(l.trim())
            return (
              <li key={k} className="relative">
                {active && (
                  <motion.span
                    layoutId={reduce ? undefined : `algo-line-${id}`}
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                    aria-hidden
                    className="pointer-events-none absolute inset-0 border-l-[3px] border-copper-bright bg-copper/15"
                  />
                )}
                {clickable ? (
                  <button
                    type="button"
                    onClick={() => jumpToLine(k)}
                    className={cn(
                      'relative block w-full whitespace-pre-wrap break-words py-px pl-11 pr-4 text-left -indent-7 transition-colors hover:bg-mask-raised/50',
                      active ? 'font-semibold text-copper-bright' : 'text-silk-dim hover:text-silk',
                    )}
                  >
                    <span className="mr-3 inline-block w-4 indent-0 text-right text-silk-dim/50">{k + 1}</span>
                    {l}
                  </button>
                ) : (
                  <span className="block py-1" aria-hidden />
                )}
              </li>
            )
          })}
        </ol>

        {f.vars && Object.keys(f.vars).length > 0 && (
          <>
            <div className="flex items-center justify-between border-y border-line bg-mask-raised/35 px-4 py-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">Live Registers / Variables</p>
              <span className="font-mono text-[10.5px] text-silk-dim">Changed values flash</span>
            </div>
            <dl className="grid grid-cols-2 gap-2 p-3 font-mono text-[12.5px]">
              {Object.entries(f.vars).map(([k, v]) => {
                const prev = prevVars?.[k]
                const changed = prev !== undefined && String(prev) !== String(v)
                return (
                  <div
                    key={k}
                    className={cn(
                      'rounded-[4px] border px-2.5 py-1.5 transition-colors',
                      changed ? 'border-copper bg-copper/12' : 'border-line bg-mask-sunken/70',
                    )}
                  >
                    <dt className="text-[10.5px] text-silk-dim">{k}</dt>
                    <dd className={cn('mt-0.5 truncate font-semibold', changed ? 'text-copper-bright' : 'text-silk')} title={String(v)}>
                      {changed ? `${String(prev)} → ${String(v)}` : String(v)}
                    </dd>
                  </div>
                )
              })}
            </dl>
          </>
        )}

        <div className="mt-auto border-t border-line bg-mask-sunken/40 px-4 py-3">
          <ToneLegend tones={tones} />
          <p className="mt-2 font-mono text-[11px] text-silk-dim/80">Space play/pause · ← → step · Home/End jump</p>
        </div>
      </aside>
    </div>
  )
}

function Btn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-9 place-items-center rounded-full text-silk-dim transition-colors hover:bg-mask-raised hover:text-silk disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper"
    >
      {children}
    </button>
  )
}
