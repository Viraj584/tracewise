import { Pause, Play, Plus, RotateCcw, Timer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { dateKeyOf, useStudyStore } from '@/lib/study-store'
import { cn } from '@/lib/utils'

const PRESETS = [
  { label: '25m', mins: 25, kind: 'focus' as const },
  { label: '50m', mins: 50, kind: 'focus' as const },
  { label: '90m', mins: 90, kind: 'focus' as const },
  { label: '5m break', mins: 5, kind: 'break' as const },
]

function playOscillatorChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime
    ;[523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.001, now + idx * 0.14)
      gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.14 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.14)
      osc.stop(now + idx * 0.14 + 0.36)
    })
  } catch {
    /* ignore audio restriction */
  }
}

export function FocusTimer() {
  const [open, setOpen] = useState(false)
  const [sessionMins, setSessionMins] = useState(25)
  const [isBreak, setIsBreak] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [customDraft, setCustomDraft] = useState('45')
  const wrapRef = useRef<HTMLDivElement>(null)

  const todayMins = useStudyStore((s) => s.activity[dateKeyOf()] ?? 0)
  const dailyTargetMins = useStudyStore((s) => Math.round((s.goal.hoursPerWeek / 7) * 60))
  const logStudyMinutes = useStudyStore((s) => s.logStudyMinutes)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false)
          playOscillatorChime()
          if (!isBreak) logStudyMinutes(sessionMins)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running, isBreak, sessionMins, logStudyMinutes])

  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    window.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      window.removeEventListener('keydown', onEsc)
    }
  }, [open])

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const pctToday = dailyTargetMins > 0 ? Math.min(100, Math.round((todayMins / dailyTargetMins) * 100)) : 0

  const selectPreset = (mins: number, brk = false) => {
    setRunning(false)
    setIsBreak(brk)
    setSessionMins(mins)
    setSecondsLeft(mins * 60)
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Focus timer ${mm}:${ss}`}
        title="Deep-work oscillator timer"
        className={cn(
          'flex h-9 items-center gap-1.5 rounded-[4px] border px-2.5 font-mono text-[12px] transition-colors',
          running
            ? 'border-ok/70 bg-ok/15 text-ok'
            : 'border-line bg-mask-sunken/60 text-silk-dim hover:border-copper/60 hover:text-silk',
        )}
      >
        {running ? (
          <span className="tw-led-live size-1.5 rounded-full bg-ok" aria-hidden />
        ) : (
          <Timer className="size-3.5 text-copper" aria-hidden />
        )}
        <span className="hidden tabular-nums sm:inline">{running ? `${mm}:${ss}` : `${todayMins}m`}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-72 rounded-[6px] border border-copper/45 bg-mask p-4 shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
            <span>Deep-work oscillator</span>
            <span className="text-silk-dim">{isBreak ? 'BREAK' : 'FOCUS'}</span>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between rounded-[5px] border border-line bg-mask-sunken px-3.5 py-2.5 font-mono">
            <span className="text-3xl font-bold tracking-wider text-silk tabular-nums">
              {mm}:{ss}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0) setSecondsLeft(sessionMins * 60)
                  setRunning((r) => !r)
                }}
                aria-label={running ? 'Pause focus timer' : 'Start focus timer'}
                className="grid size-8 place-items-center rounded-[4px] bg-copper text-mask hover:bg-copper-bright"
              >
                {running ? <Pause className="size-4" /> : <Play className="ml-0.5 size-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false)
                  setSecondsLeft(sessionMins * 60)
                }}
                aria-label="Reset focus timer"
                className="grid size-8 place-items-center rounded-[4px] border border-line text-silk-dim hover:border-copper hover:text-silk"
              >
                <RotateCcw className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Presets */}
          <div className="mt-3 flex flex-wrap gap-1 font-mono text-[11.5px]">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => selectPreset(p.mins, p.kind === 'break')}
                className={cn(
                  'rounded-[3px] border px-2 py-0.5 transition-colors',
                  sessionMins === p.mins && isBreak === (p.kind === 'break')
                    ? 'border-copper bg-copper/20 font-semibold text-copper-bright'
                    : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom minutes */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const n = Math.max(1, Math.min(180, Math.round(Number(customDraft) || 25)))
              setCustomDraft(String(n))
              selectPreset(n, false)
            }}
            className="mt-2.5 flex items-center gap-1.5 font-mono text-[11.5px]"
          >
            <input
              type="number"
              min={1}
              max={180}
              value={customDraft}
              onChange={(e) => setCustomDraft(e.target.value)}
              aria-label="Custom focus minutes"
              className="h-7 w-16 rounded-[3px] border border-line bg-mask-sunken px-2 text-center text-silk outline-none focus:border-copper"
            />
            <span className="text-silk-dim">min</span>
            <button type="submit" className="ml-auto rounded-[3px] border border-line bg-mask-sunken px-2 py-1 text-silk hover:border-copper">
              Set timer
            </button>
          </form>

          {/* Today's progress against daily pace */}
          <div className="mt-3.5 border-t border-line pt-3 font-mono text-[11.5px]">
            <div className="flex items-center justify-between text-silk-dim">
              <span>Today logged</span>
              <span className="text-silk tabular-nums">
                {todayMins}m / {dailyTargetMins}m ({pctToday}%)
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-line">
              <div className="h-full bg-ok transition-[width] duration-300" style={{ width: `${pctToday}%` }} />
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-silk-dim">Studied in your IDE?</span>
              <button
                type="button"
                onClick={() => logStudyMinutes(15)}
                className="inline-flex items-center gap-1 rounded-[3px] border border-copper/50 bg-copper/10 px-2 py-0.5 text-[11px] font-semibold text-copper-bright hover:bg-copper/20"
              >
                <Plus className="size-3" aria-hidden /> Log +15m
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
