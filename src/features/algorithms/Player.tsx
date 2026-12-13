import type React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Pause, Play, Repeat, RotateCcw, Shuffle, SkipBack, SkipForward, SlidersHorizontal } from 'lucide-react'
import { cn, prefersReducedMotion } from '@/lib/utils'
import { ALGO_INPUT_CONFIG, makeRandomArray, sanitizeArray, type AlgoInputConfig } from './custom-inputs'
import { Stage, ToneLegend } from './Stage'
import type { Frame, Tone, Trace, TraceInput, Tracer } from './trace'
import { tracers } from './tracers'
import './player.css'

const SPEEDS = [0.5, 1, 2, 4]
const TONE_ORDER: Tone[] = ['active', 'compare', 'swap', 'frontier', 'visited', 'done', 'found', 'muted']

export function AlgoPlayer({ id }: { id: string }) {
  const [tracer, setTracer] = useState<Tracer>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let alive = true
    tracers[id]()
      .then((m) => { if (alive) setTracer(() => m.trace) })
      .catch(() => { if (alive) setFailed(true) })
    return () => { alive = false }
  }, [id])

  if (failed) return <p role="alert" className="py-6 text-silk-dim">The animation could not load. Reload to try again.</p>
  if (!tracer) return <div aria-label="Loading animation" aria-busy className="h-[460px] rounded-lg border border-line bg-mask-sunken/50" />
  return <Playback tracer={tracer} cfg={ALGO_INPUT_CONFIG[id]} />
}

function CustomInputBar({ cfg, onApply }: { cfg: AlgoInputConfig; onApply: (input: TraceInput) => void }) {
  const [arrText, setArrText] = useState(cfg.defaultArray.join(', '))
  const [targetText, setTargetText] = useState(String(cfg.defaultTarget ?? ''))
  const [error, setError] = useState('')
  const min = cfg.minLen ?? 3
  const max = cfg.maxLen ?? 10
  const lo = cfg.minVal ?? -99
  const hi = cfg.maxVal ?? 99
  const hint = `Use ${min}–${max} integers from ${lo} to ${hi}.`
  function apply(input: TraceInput) {
    const array = sanitizeArray(input.array, cfg.defaultArray, cfg)
    const target = input.target ?? cfg.defaultTarget
    setArrText(array.join(', '))
    setTargetText(String(target ?? ''))
    setError('')
    onApply({ array, target })
  }
  function run(e: React.FormEvent) {
    e.preventDefault()
    const array = arrText.split(/[\s,]+/).filter(Boolean).map(Number)
    if (array.length < min || array.length > max || array.some(v => !Number.isInteger(v) || v < lo || v > hi)) {
      setError(hint)
      return
    }
    const target = cfg.defaultTarget === undefined ? undefined : Number(targetText)
    if (target !== undefined && (!targetText.trim() || !Number.isSafeInteger(target))) {
      setError('Enter an integer target.')
      return
    }
    apply({ array, target })
  }
  return (
    <form onSubmit={run} className="border-b border-line bg-mask-raised px-4 py-3 text-sm">
      <div className="flex flex-wrap gap-1">
        {cfg.presets.map((p) => (
          <button key={p.label} type="button" className="lab-action" onClick={() => apply(p.input)}>
            {p.label}
          </button>
        ))}
        <button type="button" className="lab-action" onClick={() => {
          const array = makeRandomArray(cfg)
          apply({ array, target: cfg.defaultTarget === undefined ? undefined : array[Math.floor(Math.random() * array.length)] })
        }}>
          <Shuffle className="size-4" aria-hidden /> Random
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-end gap-2">
        <label className="flex min-w-0 flex-[1_1_13rem] flex-col gap-1">
          Array
          <input
            type="text" value={arrText} aria-label="Custom comma-separated numbers"
            onChange={e => setArrText(e.target.value)} className="lab-field"
          />
        </label>
        {cfg.defaultTarget !== undefined && (
          <label className="flex w-24 flex-col gap-1">
            Target
            <input
              type="number" value={targetText} aria-label="Custom search target"
              onChange={e => setTargetText(e.target.value)} className="lab-field"
            />
          </label>
        )}
        <button type="submit" className="lab-action lab-primary">Run</button>
      </div>
      <output className={cn('mt-2 block', error ? 'text-led' : 'text-silk-dim')}>
        {error || hint} {cfg.mustSort && 'Values are sorted before the run.'}
      </output>
    </form>
  )
}

function legend(frames: Frame[]) {
  const used = new Set<Tone>()
  for (const f of frames) {
    for (const a of f.arrays ?? []) {
      Object.values(a.tones ?? {}).forEach(t => used.add(t))
      a.ranges?.forEach(r => used.add(r.tone))
    }
    for (const table of [f.grid?.tones, f.graph?.nodeTones, f.graph?.edgeTones]) {
      Object.values(table ?? {}).forEach(t => used.add(t))
    }
  }
  return TONE_ORDER.filter(t => used.has(t))
}

function Playback({ tracer, cfg }: { tracer: Tracer; cfg?: AlgoInputConfig }) {
  const [trace, setTrace] = useState<Trace>(() => tracer())
  const { frames, pseudo } = trace
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [editing, setEditing] = useState(false)
  const [flat, setFlat] = useState(false)
  const [renderer, setRenderer] = useState<'webgl' | 'flat'>('flat')
  const [reduce, setReduce] = useState(prefersReducedMotion)
  const editButton = useRef<HTMLButtonElement>(null)
  const last = frames.length - 1
  const f = frames[i]
  const tones = useMemo(() => legend(frames), [frames])
  const prevVars = frames[i - 1]?.vars
  const step = `Step ${i + 1} of ${frames.length}`
  const atEnd = i === last

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => {
      setReduce(media.matches)
      if (media.matches) setPlaying(false)
    }
    const stopWhenHidden = () => { if (document.hidden) setPlaying(false) }
    media.addEventListener('change', change)
    document.addEventListener('visibilitychange', stopWhenHidden)
    return () => {
      media.removeEventListener('change', change)
      document.removeEventListener('visibilitychange', stopWhenHidden)
    }
  }, [])

  useEffect(() => {
    if (!playing || !f) return
    // Allow more reading time on long explanations. Manual steps always pause.
    const delay = Math.max(1450, Math.min(4000, f.note.length * 31))
    const t = setTimeout(() => {
      if (!loop && i + 1 >= last) setPlaying(false)
      setI(atEnd ? 0 : i + 1)
    }, delay / speed)
    return () => clearTimeout(t)
  }, [playing, i, atEnd, f, last, speed, loop])

  if (!f) return <p>No steps were recorded for this input.</p>

  function go(n: number) {
    setPlaying(false)
    setI(Math.max(0, Math.min(last, n)))
  }
  function toggle() {
    if (atEnd && !playing) setI(0)
    setPlaying(!playing)
  }
  function onKey(e: React.KeyboardEvent) {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return
    if ((e.target as HTMLElement).closest('input,select,textarea,form,[contenteditable]')) return
    if (e.key === ' ' && e.target !== e.currentTarget) return
    switch (e.key) {
      case 'ArrowRight': go(i + 1); break
      case 'ArrowLeft': go(i - 1); break
      case ' ':
      case 'k': if (!e.repeat) toggle(); break
      case 'Home': go(0); break
      case 'End': go(last); break
      default: return
    }
    e.preventDefault()
  }

  return (
    <section
      tabIndex={-1} onKeyDownCapture={onKey} aria-label="Algorithm walkthrough"
      aria-describedby="lab-shortcuts"
      className="trace-lab overflow-hidden rounded-lg border border-line-strong bg-mask"
    >
      <div className="flex min-w-0 flex-col bg-mask-sunken">
        <div className="flex flex-wrap items-center justify-between gap-x-2 border-b border-line bg-mask-raised/60 px-3 py-1">
          <span className="flex min-h-9 min-w-0 flex-1 items-center gap-2 font-mono text-xs [overflow-wrap:anywhere]">
            <span className={cn('size-1.5 shrink-0 rounded-full', playing || atEnd ? 'bg-ok' : 'bg-copper')} aria-hidden />
            {trace.input}
          </span>
          <div className="flex items-center gap-1">
            {cfg && (
              <button
                type="button" ref={editButton} aria-expanded={editing} aria-controls="lab-input" className="lab-action"
                onClick={() => { setPlaying(false); setEditing(!editing) }}
              >
                <SlidersHorizontal className="size-4" aria-hidden /> {editing ? 'Close' : 'Edit input'}
              </button>
            )}
            {!reduce && (flat || renderer === 'webgl') && (
              <button
                type="button" className="lab-action" aria-pressed={!flat} aria-label="3D view"
                title={flat ? 'Use 3D view' : 'Use flat view'} onClick={() => setFlat(!flat)}
              >
                <Box className="size-4" aria-hidden /> {flat ? '2D' : '3D'}
              </button>
            )}
          </div>
        </div>
        {cfg && (
          <div id="lab-input" hidden={!editing}>
            <CustomInputBar cfg={cfg} onApply={(input) => {
              setTrace(tracer(input))
              go(0)
              setEditing(false)
              editButton.current?.focus({ preventScroll: true })
            }} />
          </div>
        )}

        <div className="lab-scene">
          <Stage frame={f} flat={flat || reduce} onRendererChange={setRenderer} />
        </div>
        <div className="lab-narration px-4 pt-4 sm:px-5">
          <div aria-live={playing ? 'off' : 'polite'} aria-atomic>
            <p className="flex items-center gap-2 font-mono text-xs font-semibold text-copper tabular-nums">
              {step}
              {atEnd && <span className="text-ok">· Complete</span>}
              {f.line !== undefined && <span className="ml-auto text-silk-dim">Line {f.line + 1}</span>}
            </p>
            <p className="mt-1.5 min-h-[3em] text-base leading-normal text-silk [overflow-wrap:anywhere]">{f.note}</p>
          </div>
          {f.line !== undefined && (
            <code className="lab-current-line mt-2 block text-xs text-copper-bright [overflow-wrap:anywhere]">{pseudo[f.line]?.trim()}</code>
          )}
          <input
            type="range" min={0} max={last} value={i} onChange={e => go(+e.target.value)}
            aria-label="Scrub through steps" aria-valuetext={step}
            className="block h-8 w-full cursor-pointer accent-[var(--copper)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-x-1 gap-y-2 pb-3">
            <div className="flex items-center gap-0.5">
              <Btn label="Restart" onClick={() => go(0)}><RotateCcw /></Btn>
              <Btn label="Previous step" onClick={() => go(i - 1)} disabled={!i}><SkipBack /></Btn>
              <button
                type="button" onClick={toggle} disabled={last === 0}
                className="lab-action lab-primary min-w-24"
              >
                {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
                {playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
              </button>
              <Btn label="Next step" onClick={() => go(i + 1)} disabled={atEnd}><SkipForward /></Btn>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Btn label="Loop playback" pressed={loop} onClick={() => setLoop(!loop)}><Repeat /></Btn>
              <select aria-label="Playback speed" className="lab-field" value={speed} onChange={e => setSpeed(Number(e.target.value))}>
                {SPEEDS.map(s => <option key={s} value={s}>{s}×</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>
      <aside className="lab-inspector min-w-0">
        <div className="lab-heading">
          <h2>Pseudocode</h2>
          <span>Choose a line to jump</span>
        </div>
        <LinkedCode trace={trace} index={i} go={go} />
        {f.vars && Object.keys(f.vars).length > 0 && (
          <>
            <div className="lab-heading"><h2>Variables</h2><span>Before → now</span></div>
            <dl className="flex flex-wrap gap-x-5 gap-y-2 px-4 py-3 font-mono text-xs [overflow-wrap:anywhere]">
              {Object.entries(f.vars).map(([key, value]) => {
                const prev = prevVars?.[key]
                const changed = prev !== undefined && prev !== value
                return (
                  <div key={key} className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                    <dt className="text-silk-dim">{key}</dt>
                    <dd className={cn('font-semibold', changed && 'text-copper-bright')}>
                      {changed && <span className="font-normal text-silk-dim">{String(prev)} → </span>}{String(value)}
                    </dd>
                  </div>
                )
              })}
            </dl>
          </>
        )}
        <div className="mt-auto border-t border-line px-4 py-3">
          <ToneLegend tones={tones} />
          <p id="lab-shortcuts" className="mt-2 font-mono text-[11px] text-silk-dim">K play or pause · ← → step · Home / End jump</p>
        </div>
      </aside>
    </section>
  )
}

function LinkedCode({ trace, index, go }: { trace: Trace; index: number; go: (n: number) => void }) {
  const list = useRef<HTMLOListElement>(null)
  const line = trace.frames[index].line
  const executions = useMemo(() => {
    const hits = trace.pseudo.map(() => [] as number[])
    trace.frames.forEach((frame, step) => {
      if (frame.line !== undefined) hits[frame.line]?.push(step)
    })
    return hits
  }, [trace])
  useEffect(() => {
    const el = list.current
    const item = line === undefined ? null : el?.children[line]
    if (!el || !item) return
    const bounds = el.getBoundingClientRect()
    const active = item.getBoundingClientRect()
    // Scroll only the code panel. Page scroll would move the playback controls out of reach.
    if (active.top < bounds.top || active.bottom > bounds.bottom) {
      el.scrollTop += active.top - bounds.top - (bounds.height - active.height) / 2
    }
  }, [line, trace])

  return (
    <ol ref={list} className="lab-code">
      {trace.pseudo.map((text, n) => {
        const hits = executions[n]
        const target = hits.find(step => step > index) ?? hits[0]
        const content = <><span aria-hidden>{n + 1}</span><span>{text}</span></>
        return (
          <li key={n} aria-current={n === line ? 'step' : undefined}>
            {hits.length && text.trim() ? (
              <button
                type="button" onClick={() => go(target)}
                aria-label={`Line ${n + 1}, ${text.trim()}, jump to step ${target + 1}`}
                title={`Jump to step ${target + 1}`}
              >{content}</button>
            ) : <div>{content}</div>}
          </li>
        )
      })}
    </ol>
  )
}

function Btn({ label, onClick, disabled, pressed, children }: {
  label: string; onClick: () => void; disabled?: boolean; pressed?: boolean; children: React.ReactNode
}) {
  return (
    <button
      type="button" aria-label={label} title={label} onClick={onClick} aria-pressed={pressed}
      disabled={disabled} className="lab-action"
    >
      {children}
    </button>
  )
}
