import { ArrowRight, Flame, ListChecks, Plus } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { BoardPanel } from '@/components/ui/board'
import type { RoadmapNodeLite } from '@/content'
import { useProgress } from '@/lib/progress'
import { dateKeyOf, useStudyStore } from '@/lib/study-store'
import { cn } from '@/lib/utils'

const WEEKS = 16
const TOTAL_DAYS = WEEKS * 7

export function ActivityAndSprintRow({
  roadmapId,
  roadmapTitle,
  nextNode,
  dueCount,
}: {
  roadmapId: string | null
  roadmapTitle: string | null
  nextNode: RoadmapNodeLite | null
  dueCount: number
}) {
  const done = useProgress((s) => s.done)
  const activity = useStudyStore((s) => s.activity)
  const hoursPerWeek = useStudyStore((s) => s.goal.hoursPerWeek)
  const logStudyMinutes = useStudyStore((s) => s.logStudyMinutes)

  const dailyTargetMins = Math.max(30, Math.round((hoursPerWeek / 7) * 60))

  // Merge logged timer minutes + 15m credit per soldered pad on its completion date
  const combined = useMemo(() => {
    const map: Record<string, number> = { ...activity }
    for (const ts of Object.values(done)) {
      const k = dateKeyOf(new Date(ts))
      map[k] = (map[k] ?? 0) + 15
    }
    return map
  }, [activity, done])

  const cells = useMemo(() => {
    const out: { key: string; label: string; mins: number; level: 0 | 1 | 2 | 3 | 4 }[] = []
    const now = new Date()
    for (let offset = TOTAL_DAYS - 1; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset)
      const key = dateKeyOf(d)
      const mins = combined[key] ?? 0
      const ratio = mins / dailyTargetMins
      const level: 0 | 1 | 2 | 3 | 4 =
        mins === 0 ? 0 : ratio >= 1 ? 4 : ratio >= 0.6 ? 3 : ratio >= 0.25 ? 2 : 1
      out.push({
        key,
        label: `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${mins} min`,
        mins,
        level,
      })
    }
    return out
  }, [combined, dailyTargetMins])

  const streak = useMemo(() => {
    let s = 0
    const now = new Date()
    for (let offset = 0; offset < 365; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset)
      const k = dateKeyOf(d)
      if ((combined[k] ?? 0) > 0) {
        s++
      } else if (offset === 0) {
        // Still allow streak from yesterday if user hasn't studied yet today
        continue
      } else {
        break
      }
    }
    return s
  }, [combined])

  const todayMins = combined[dateKeyOf()] ?? 0
  const totalHours = (Object.values(combined).reduce((a, b) => a + b, 0) / 60).toFixed(1)

  // Auto-generated Today's Sprint tailored to daily target minutes
  const recallMins = Math.min(25, Math.max(10, Math.round(dailyTargetMins * 0.15)))
  const labMins = Math.min(60, Math.max(20, Math.round(dailyTargetMins * 0.25)))
  const coreMins = Math.max(20, dailyTargetMins - recallMins - labMins)

  const sprintBlocks = [
    {
      step: '01',
      mins: recallMins,
      title: dueCount > 0 ? `Review ${dueCount} due recall topic${dueCount === 1 ? '' : 's'}` : 'Run a quick 10-min Mock Drill',
      sub: dueCount > 0 ? 'Keep soldered topics locked in via spaced repetition' : 'Test architecture, Linux/Git & DSA recall under a timer',
      to: dueCount > 0 ? '#study-planner-heading' : '/drills',
      isAnchor: dueCount > 0,
    },
    {
      step: '02',
      mins: coreMins,
      title: nextNode && roadmapId ? `${nextNode.title} (${roadmapTitle})` : 'Start Computer Architecture or pin a roadmap',
      sub: nextNode ? `${nextNode.level} skill · all prerequisites satisfied` : 'Pin a role above to auto-populate your daily deep-work skill',
      to: nextNode && roadmapId ? `/roadmaps/${roadmapId}/${nextNode.id}` : '/coa',
      isAnchor: false,
    },
    {
      step: '03',
      mins: labMins,
      title: 'Hands-on Algo Race, Pathfinding, or Hardware Lab',
      sub: 'Compare sorting algorithms live or wire up the 4-bit ALU, Cache & Pipeline',
      to: '/dsa/algorithms/race',
      isAnchor: false,
    },
  ]

  const LEVEL_CLASS: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: 'bg-mask-sunken border-line/70',
    1: 'bg-copper/25 border-copper/40',
    2: 'bg-copper/50 border-copper/60',
    3: 'bg-copper/80 border-copper-bright/70',
    4: 'bg-copper-bright border-copper-bright shadow-[0_0_8px_-2px_var(--copper-glow)]',
  }

  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      {/* Copper Study Heatmap */}
      <BoardPanel className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
              <Flame className="size-3.5" aria-hidden /> Copper study heatmap · 16 weeks
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-4 font-mono text-[13px]">
              <span className="text-silk">
                <strong className="text-xl text-copper-bright tabular-nums">{streak}</strong> day streak
              </span>
              <span className="text-silk-dim">
                Today: <strong className="text-silk tabular-nums">{todayMins}m</strong> / {dailyTargetMins}m
              </span>
              <span className="text-silk-dim">
                Total: <strong className="text-silk tabular-nums">{totalHours}h</strong>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => logStudyMinutes(30)}
            className="inline-flex items-center gap-1 rounded-[4px] border border-copper/50 bg-copper/10 px-2.5 py-1 font-mono text-[11.5px] font-semibold text-copper-bright hover:bg-copper/20"
          >
            <Plus className="size-3.5" aria-hidden /> Log +30m
          </button>
        </div>

        <div className="mt-4 overflow-x-auto pb-1">
          <div className="grid min-w-[440px] grid-flow-col grid-rows-7 gap-1" role="img" aria-label={`16-week study heatmap: ${streak} day streak, ${todayMins} minutes today`}>
            {cells.map((c) => (
              <span
                key={c.key}
                title={c.label}
                className={cn('size-3.5 rounded-[2px] border transition-colors', LEVEL_CLASS[c.level])}
              />
            ))}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between font-mono text-[10.5px] text-silk-dim">
          <span>Use the header oscillator timer or solder pads to light up pads</span>
          <span className="flex items-center gap-1">
            Less
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span key={lvl} className={cn('inline-block size-2.5 rounded-[2px] border', LEVEL_CLASS[lvl])} />
            ))}
            More
          </span>
        </div>
      </BoardPanel>

      {/* Auto-generated Today's Sprint */}
      <BoardPanel className="p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
            <ListChecks className="size-3.5" aria-hidden /> Today&apos;s sprint plan
          </p>
          <span className="rounded-[3px] border border-line bg-mask-sunken px-2 py-0.5 font-mono text-[11px] text-silk-dim">
            {Math.round((dailyTargetMins / 60) * 10) / 10}h budget
          </span>
        </div>

        <ol className="mt-3 space-y-2">
          {sprintBlocks.map((b) => {
            const inner = (
              <div className="group flex items-center justify-between gap-3 rounded-[5px] border border-line bg-mask-sunken/65 px-3 py-2 transition-colors hover:border-copper/60">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] text-copper">
                    <span>BLOCK {b.step}</span>
                    <span>·</span>
                    <span>{b.mins} min</span>
                  </div>
                  <p className="line-clamp-2 text-[14px] font-semibold leading-snug text-silk group-hover:text-copper-bright">{b.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-silk-dim">{b.sub}</p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-silk-dim transition-transform group-hover:translate-x-0.5 group-hover:text-copper-bright" aria-hidden />
              </div>
            )
            return (
              <li key={b.step}>
                {b.isAnchor ? <a href={b.to}>{inner}</a> : <Link to={b.to}>{inner}</Link>}
              </li>
            )
          })}
        </ol>
      </BoardPanel>
    </div>
  )
}
