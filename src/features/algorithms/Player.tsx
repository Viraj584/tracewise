import type React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import { cn } from '@/lib/utils'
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
    setTrace(null)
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
  if (!trace) return <div className="h-[420px] animate-pulse rounded-[8px] border border-line bg-mask-sunken/50" />
  return <Playback key={id} trace={trace} />
}

function Playback({ trace }: { trace: Trace }) {
  const { frames, pseudo } = trace
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const last = frames.length - 1
  const f = frames[i]
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!playing) return
    if (i >= last) {
      setPlaying(false)
      return
    }
    const t = setTimeout(() => setI((x) => Math.min(last, x + 1)), 1100 / speed)
    return () => clearTimeout(t)
  }, [playing, i, last, speed])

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

  return (
    <div
      ref={root}
      role="application"
      tabIndex={0}
      onKeyDown={onKey}
      aria-label="Algorithm animation. Space plays or pauses, arrow keys step."
      className="grid gap-px overflow-hidden rounded-[8px] border border-line-strong bg-line outline-none focus-visible:ring-2 focus-visible:ring-copper lg:grid-cols-[minmax(0,1fr)_340px]"
    >
      {/* stage */}
      <div className="flex min-w-0 flex-col bg-mask-sunken">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2 font-mono text-[12px] text-silk-dim">
          <span className="truncate">{trace.input}</span>
          <span className="shrink-0 tabular-nums">
            {i + 1} / {frames.length}
          </span>
        </div>
        <div className="min-h-[320px] flex-1 px-4 pb-6 pt-8 sm:px-6">
          <Stage frame={f} />
        </div>
        <p aria-live="polite" className="min-h-[4.5rem] border-t border-line bg-mask px-4 py-3 text-[16px] leading-snug text-silk sm:px-6">
          {f.note}
        </p>
        {/* transport */}
        <div className="flex flex-wrap items-center gap-2 border-t border-line bg-mask px-3 py-2.5 sm:px-5">
          <Btn label="Restart" onClick={() => go(0)}>
            <RotateCcw className="size-4" />
          </Btn>
          <Btn label="Previous step" onClick={() => go(i - 1)} disabled={i === 0}>
            <SkipBack className="size-4" />
          </Btn>
          <button
            type="button"
            onClick={toggle}
            className="grid size-10 place-items-center rounded-full bg-copper text-mask transition-colors hover:bg-copper-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-bright focus-visible:ring-offset-2 focus-visible:ring-offset-mask"
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
          </button>
          <Btn label="Next step" onClick={() => go(i + 1)} disabled={i === last}>
            <SkipForward className="size-4" />
          </Btn>
          <input
            type="range"
            min={0}
            max={last}
            value={i}
            onChange={(e) => go(+e.target.value)}
            aria-label="Scrub through steps"
            className="mx-2 h-1 min-w-[120px] flex-1 cursor-pointer accent-[var(--copper)]"
          />
          <div role="group" aria-label="Speed" className="flex overflow-hidden rounded-[4px] border border-line">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={speed === s}
                onClick={() => setSpeed(s)}
                className={cn('px-2 py-1 font-mono text-[12px] transition-colors', speed === s ? 'bg-mask-raised text-copper-bright' : 'text-silk-dim hover:text-silk')}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* code + variables */}
      <aside className="flex min-w-0 flex-col bg-mask">
        <p className="border-b border-line px-4 py-2 text-[12.5px] text-silk-dim">Pseudocode</p>
        <ol className="py-2 font-mono text-[13px] leading-[1.65]">
          {pseudo.map((l, k) => (
            <li
              key={k}
              className={cn(
                'relative whitespace-pre-wrap break-words py-px pl-11 pr-4 -indent-7 transition-colors duration-150',
                f.line === k ? 'bg-copper/15 text-copper-bright before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-copper' : 'text-silk-dim',
              )}
            >
              <span className="mr-3 inline-block w-4 indent-0 text-right text-silk-dim/50">{l ? k + 1 : ''}</span>
              {l}
            </li>
          ))}
        </ol>
        {f.vars && Object.keys(f.vars).length > 0 && (
          <>
            <p className="border-y border-line px-4 py-2 text-[12.5px] text-silk-dim">Variables</p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 px-4 py-3 font-mono text-[13px]">
              {Object.entries(f.vars).map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-silk-dim">{k}</dt>
                  <dd className="truncate text-silk">{String(v)}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        <div className="mt-auto border-t border-line px-4 py-3">
          <ToneLegend tones={tones} />
          <p className="mt-2 text-[12px] text-silk-dim/80">Space play / pause · ← → step</p>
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
