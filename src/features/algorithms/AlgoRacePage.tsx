import { ArrowLeft, Pause, Play, RotateCcw, Shuffle, SkipForward, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { BoardPanel } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { cn } from '@/lib/utils'
import { Stage } from './Stage'
import type { Trace, TraceInput } from './trace'
import { tracers } from './tracers'

const SORT_RACERS = [
  { id: 'bubble-sort', label: 'Bubble sort', complexity: 'O(n²)' },
  { id: 'insertion-sort', label: 'Insertion sort', complexity: 'O(n²) / O(n) sorted' },
  { id: 'selection-sort', label: 'Selection sort', complexity: 'O(n²)' },
  { id: 'shell-sort', label: 'Shell sort', complexity: 'O(n log² n)' },
  { id: 'merge-sort', label: 'Merge sort', complexity: 'O(n log n)' },
  { id: 'quick-sort', label: 'Quicksort', complexity: 'O(n log n) avg' },
  { id: 'heap-sort', label: 'Heap sort', complexity: 'O(n log n)' },
] as const

const RACE_PRESETS: { label: string; arr: number[] }[] = [
  { label: 'Unsorted', arr: [8, 3, 7, 1, 9, 2, 6, 4] },
  { label: 'Reversed (worst)', arr: [9, 8, 7, 6, 5, 4, 3, 2] },
  { label: 'Nearly sorted', arr: [1, 2, 4, 3, 5, 7, 6, 8] },
  { label: 'Duplicates', arr: [5, 2, 5, 1, 5, 2, 6, 1] },
]

export default function AlgoRacePage() {
  const [mode, setMode] = useState<'sort' | 'search'>('sort')
  const [leftId, setLeftId] = useState('insertion-sort')
  const [rightId, setRightId] = useState('quick-sort')
  const [arrText, setArrText] = useState('8, 3, 7, 1, 9, 2, 6, 4')
  const [targetText, setTargetText] = useState('7')
  const [input, setInput] = useState<TraceInput>({ array: [8, 3, 7, 1, 9, 2, 6, 4], target: 7 })

  const [leftTrace, setLeftTrace] = useState<Trace | null>(null)
  const [rightTrace, setRightTrace] = useState<Trace | null>(null)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(2)

  const activeLeftId = mode === 'search' ? 'linear-search' : leftId
  const activeRightId = mode === 'search' ? 'binary-search' : rightId

  useEffect(() => {
    let alive = true
    const loadL = tracers[activeLeftId]
    const loadR = tracers[activeRightId]
    if (!loadL || !loadR) return
    Promise.all([loadL(), loadR()]).then(([mL, mR]) => {
      if (!alive) return
      const runInput: TraceInput =
        mode === 'search'
          ? { array: [...(input.array ?? [2, 5, 8, 12, 16, 23, 38, 56])].sort((a, b) => a - b), target: input.target ?? 23 }
          : { array: [...(input.array ?? [8, 3, 7, 1, 9, 2, 6, 4])] }
      setLeftTrace(mL.trace(runInput))
      setRightTrace(mR.trace(runInput))
      setStep(0)
      setPlaying(true)
    })
    return () => {
      alive = false
    }
  }, [activeLeftId, activeRightId, input, mode])

  const maxSteps = Math.max((leftTrace?.frames.length ?? 1) - 1, (rightTrace?.frames.length ?? 1) - 1)

  useEffect(() => {
    if (!playing) return
    if (step >= maxSteps) {
      setPlaying(false)
      return
    }
    const t = window.setTimeout(() => setStep((s) => Math.min(maxSteps, s + 1)), 750 / speed)
    return () => window.clearTimeout(t)
  }, [playing, step, maxSteps, speed])

  const applyCustom = (rawArr: string, rawTarget = targetText) => {
    const nums = rawArr
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n))
      .map((n) => Math.max(1, Math.min(99, Math.round(n))))
      .slice(0, 10)
    const arr = nums.length >= 3 ? nums : [8, 3, 7, 1, 9, 2, 6, 4]
    const target = Number.isFinite(Number(rawTarget)) ? Math.round(Number(rawTarget)) : arr[arr.length - 2]
    setArrText(arr.join(', '))
    setTargetText(String(target))
    setInput({ array: arr, target })
  }

  const leftDone = leftTrace ? step >= leftTrace.frames.length - 1 : false
  const rightDone = rightTrace ? step >= rightTrace.frames.length - 1 : false
  const leftTotal = leftTrace?.frames.length ?? 0
  const rightTotal = rightTrace?.frames.length ?? 0
  const winner =
    leftTotal > 0 && rightTotal > 0 && (leftDone || rightDone)
      ? leftTotal < rightTotal
        ? 'left'
        : rightTotal < leftTotal
          ? 'right'
          : 'tie'
      : null

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <nav aria-label="Breadcrumb" className="pt-8 font-mono text-[12.5px] text-silk-dim">
        <Link to="/dsa/algorithms" className="inline-flex items-center gap-1.5 hover:text-copper-bright">
          <ArrowLeft className="size-3.5" aria-hidden /> Algorithm Atlas
        </Link>
        <span className="mx-2">/</span>
        <span className="text-silk">Side-by-Side Algorithm Race</span>
      </nav>

      <PageHeader
        title="Algorithm Race"
        lede="Run two algorithms simultaneously on the exact same input array at the same clock tick to feel the difference between O(n²) and O(n log n) or O(n) and O(log n)."
      />

      <BoardPanel className="mb-6 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
            <button
              type="button"
              onClick={() => {
                setMode('sort')
                applyCustom('8, 3, 7, 1, 9, 2, 6, 4')
              }}
              className={cn(
                'rounded-[4px] border px-3 py-1',
                mode === 'sort' ? 'border-copper bg-copper font-bold text-mask' : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
              )}
            >
              Sorting Race
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('search')
                applyCustom('2, 5, 8, 12, 16, 23, 38, 56, 72, 91', '72')
              }}
              className={cn(
                'rounded-[4px] border px-3 py-1',
                mode === 'search' ? 'border-copper bg-copper font-bold text-mask' : 'border-line bg-mask-sunken text-silk-dim hover:text-silk',
              )}
            >
              Linear vs Binary Search
            </button>
          </div>

          {mode === 'sort' && (
            <div className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
              <select
                aria-label="Left algorithm"
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                className="h-8 rounded-[4px] border border-line-strong bg-mask-sunken px-2 text-silk outline-none focus:border-copper"
              >
                {SORT_RACERS.map((r) => (
                  <option key={r.id} value={r.id}>
                    Lane A: {r.label} ({r.complexity})
                  </option>
                ))}
              </select>
              <span className="text-copper">VS</span>
              <select
                aria-label="Right algorithm"
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                className="h-8 rounded-[4px] border border-line-strong bg-mask-sunken px-2 text-silk outline-none focus:border-copper"
              >
                {SORT_RACERS.map((r) => (
                  <option key={r.id} value={r.id}>
                    Lane B: {r.label} ({r.complexity})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11.5px]">
            {mode === 'sort' &&
              RACE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyCustom(p.arr.join(', '))}
                  className="rounded-[3px] border border-line bg-mask-sunken px-2 py-1 text-silk-dim hover:border-copper hover:text-silk"
                >
                  {p.label}
                </button>
              ))}
            <button
              type="button"
              onClick={() => {
                const rand = Array.from({ length: 8 }, () => 1 + Math.floor(Math.random() * 25))
                applyCustom(rand.join(', '), String(rand[rand.length - 1]))
              }}
              className="inline-flex items-center gap-1 rounded-[3px] border border-line bg-mask-sunken px-2 py-1 text-silk-dim hover:border-copper hover:text-silk"
            >
              <Shuffle className="size-3" aria-hidden /> Random
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              applyCustom(arrText, targetText)
            }}
            className="flex flex-wrap items-center gap-2 font-mono text-[12px]"
          >
            <input
              type="text"
              value={arrText}
              onChange={(e) => setArrText(e.target.value)}
              aria-label="Shared race array"
              className="h-8 w-48 rounded-[4px] border border-line bg-mask-sunken px-2 text-silk outline-none focus:border-copper"
            />
            {mode === 'search' && (
              <input
                type="number"
                value={targetText}
                onChange={(e) => setTargetText(e.target.value)}
                aria-label="Shared search target"
                className="h-8 w-16 rounded-[4px] border border-line bg-mask-sunken px-2 text-silk outline-none focus:border-copper"
              />
            )}
            <button type="submit" className="h-8 rounded-[4px] bg-copper px-3 font-semibold text-mask hover:bg-copper-bright">
              Race!
            </button>
          </form>
        </div>

        {/* Shared transport */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 font-mono text-[12px]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (step >= maxSteps) setStep(0)
                setPlaying((p) => !p)
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-[4px] bg-copper px-3.5 font-semibold text-mask hover:bg-copper-bright"
            >
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
              {playing ? 'Pause' : step >= maxSteps ? 'Replay' : 'Start Race'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false)
                setStep((s) => Math.min(maxSteps, s + 1))
              }}
              className="inline-flex h-9 items-center gap-1 rounded-[4px] border border-line px-2.5 text-silk-dim hover:border-copper hover:text-silk"
            >
              <SkipForward className="size-4" /> Step
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false)
                setStep(0)
              }}
              className="inline-flex h-9 items-center gap-1 rounded-[4px] border border-line px-2.5 text-silk-dim hover:border-copper hover:text-silk"
            >
              <RotateCcw className="size-3.5" /> Reset
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-silk-dim tabular-nums">
              Clock tick <strong className="text-silk">{step + 1}</strong> / {maxSteps + 1}
            </span>
            <div className="flex gap-1">
              {[1, 2, 4].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={cn(
                    'rounded-[3px] border px-2 py-0.5',
                    speed === s ? 'border-copper bg-copper/20 font-semibold text-copper-bright' : 'border-line text-silk-dim',
                  )}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>
        </div>
      </BoardPanel>

      {/* Side-by-side Race Lanes */}
      <div className="grid gap-5 lg:grid-cols-2">
        {(
          [
            { side: 'left' as const, id: activeLeftId, trace: leftTrace, done: leftDone },
            { side: 'right' as const, id: activeRightId, trace: rightTrace, done: rightDone },
          ] as const
        ).map(({ side, id, trace, done }) => {
          const total = trace?.frames.length ?? 1
          const curIdx = Math.min(step, total - 1)
          const frame = trace?.frames[curIdx]
          const isWinner = winner === side
          const pct = Math.round(((curIdx + 1) / total) * 100)
          return (
            <BoardPanel key={`${side}-${id}`} className={cn('flex flex-col overflow-hidden p-0', isWinner && 'border-ok')}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-mask-raised/70 px-4 py-3 font-mono text-[12px]">
                <div className="flex items-center gap-2">
                  <span className="rounded-[2px] bg-copper px-1.5 py-0.5 text-[10.5px] font-bold text-mask">
                    {side === 'left' ? 'LANE A' : 'LANE B'}
                  </span>
                  <Link to={`/dsa/algorithms/${id}`} className="font-semibold text-silk hover:text-copper-bright">
                    {id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  </Link>
                </div>
                <div className="flex items-center gap-2">
                  {isWinner && (
                    <span className="inline-flex items-center gap-1 rounded-[3px] border border-ok/60 bg-ok/15 px-2 py-0.5 text-[11px] font-bold text-ok">
                      <Trophy className="size-3" aria-hidden /> FASTER ({total} steps)
                    </span>
                  )}
                  <span className={cn('tabular-nums', done ? 'text-ok' : 'text-silk-dim')}>
                    Step {curIdx + 1} / {total}
                  </span>
                </div>
              </div>
              <div className="h-1 w-full bg-line">
                <div
                  className={cn('h-full transition-[width] duration-150', done ? 'bg-ok' : 'bg-copper')}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex min-h-[280px] flex-1 flex-col justify-center bg-mask-sunken p-5">
                {frame ? <Stage frame={frame} /> : <div className="h-44 animate-pulse rounded bg-mask-raised/40" />}
              </div>
              <div className="border-t border-line bg-mask/60 px-4 py-2.5 text-[13px] text-silk-dim">
                {frame?.note ?? 'Loading trace…'}
              </div>
            </BoardPanel>
          )
        })}
      </div>
    </div>
  )
}
