import { ArrowRight, BrainCircuit, CalendarClock, CheckCircle2, Compass, Pin, RotateCcw, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { BoardPanel, SectionRule } from '@/components/ui/board'
import { LevelTag } from '@/components/ui/tag'
import { roadmapCatalog, type RoadmapNodeLite } from '@/content'
import type { Level } from '@/content/schema'
import { useProgress } from '@/lib/progress'
import { getDueReviews, SRS_INTERVAL_DAYS, useStudyStore } from '@/lib/study-store'
import { cn } from '@/lib/utils'
import { ActivityAndSprintRow } from './ActivityHeatmapCard'

const HOURS_BY_LEVEL: Record<Level, number> = {
  foundation: 6,
  core: 10,
  advanced: 14,
  expert: 18,
}

const DAY_PRESETS = [2, 4, 6, 8] as const
const WEEK_PRESETS = [10, 20, 35, 50] as const

export function StudyPlannerSection() {
  const done = useProgress((s) => s.done)
  const goal = useStudyStore((s) => s.goal)
  const reviews = useStudyStore((s) => s.reviews)
  const setGoal = useStudyStore((s) => s.setGoal)
  const recordReview = useStudyStore((s) => s.recordReview)

  const paceUnit = goal.paceUnit ?? 'week'
  const paceAmount = goal.paceAmount ?? goal.hoursPerWeek
  const [draftPace, setDraftPace] = useState<string | null>(null)

  const selectedRoadmap = useMemo(
    () => (goal.roadmapId ? roadmapCatalog.find((r) => r.id === goal.roadmapId) ?? null : null),
    [goal.roadmapId],
  )

  const plan = useMemo(() => {
    if (!selectedRoadmap) return null
    const isDoneNode = (id: string) => `roadmap:${selectedRoadmap.id}:${id}` in done
    const requiredNodes = selectedRoadmap.nodesLite.filter((n) => !n.optional)
    const completedAll = selectedRoadmap.nodesLite.filter((n) => isDoneNode(n.id))
    const remaining = selectedRoadmap.nodesLite.filter((n) => !isDoneNode(n.id))

    const unlocked: RoadmapNodeLite[] = remaining.filter((n) =>
      n.dependsOn.every((depId) => isDoneNode(depId)),
    )
    unlocked.sort((a, b) => Number(Boolean(a.optional)) - Number(Boolean(b.optional)))

    const remainingHours = remaining
      .filter((n) => !n.optional)
      .reduce((sum, n) => sum + (HOURS_BY_LEVEL[n.level] ?? 10), 0)
    const hoursPerDay = Math.max(0.5, goal.hoursPerWeek / 7)
    const daysLeft = remainingHours > 0 ? Math.ceil(remainingHours / hoursPerDay) : 0
    const weeksLeft = remainingHours > 0 ? Math.max(1, Math.ceil(remainingHours / Math.max(1, goal.hoursPerWeek))) : 0
    const finishDate =
      daysLeft > 0
        ? new Date(Date.now() + daysLeft * 24 * 60 * 60 * 1000).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: daysLeft > 240 ? 'numeric' : undefined,
          })
        : null
    const pct = selectedRoadmap.nodeCount
      ? Math.round((completedAll.length / selectedRoadmap.nodeCount) * 100)
      : 0

    return {
      completedCount: completedAll.length,
      totalCount: selectedRoadmap.nodeCount,
      requiredCount: requiredNodes.length,
      unlocked: unlocked.slice(0, 3),
      remainingHours,
      daysLeft,
      weeksLeft,
      finishDate,
      pct,
    }
  }, [selectedRoadmap, done, goal.hoursPerWeek])

  const dueItems = useMemo(() => getDueReviews(done, reviews), [done, reviews])
  const featuredIds = ['devops', 'ml-engineer', 'backend', 'systems', 'frontend', 'security']
  const quickRoadmaps = useMemo(
    () => featuredIds.map((id) => roadmapCatalog.find((r) => r.id === id)).filter((r): r is (typeof roadmapCatalog)[number] => Boolean(r)),
    [],
  )

  const presets = paceUnit === 'day' ? DAY_PRESETS : WEEK_PRESETS
  const maxVal = paceUnit === 'day' ? 16 : 112
  const minVal = paceUnit === 'day' ? 0.5 : 1

  const commitDraft = (raw: string) => {
    const num = Number(raw)
    if (Number.isFinite(num) && num > 0) {
      setGoal({ paceUnit, paceAmount: num })
    }
    setDraftPace(null)
  }

  return (
    <section className="mt-14" aria-labelledby="study-planner-heading">
      <SectionRule
        id="study-planner-heading"
        title="Mission control · Study planner & recall"
        note="Pin a target roadmap with your custom daily or weekly pace, and review soldered topics before they fade"
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* Pinned Roadmap + Next Unlocked Step */}
        <BoardPanel className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
                <Pin className="size-3.5" aria-hidden /> Pinned career track
              </p>
              <h3 className="mt-1 font-display text-2xl font-[740] [font-stretch:84%]">
                {selectedRoadmap ? selectedRoadmap.title : 'Pick your primary roadmap'}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="planner-roadmap-select">
                Target roadmap
              </label>
              <select
                id="planner-roadmap-select"
                value={goal.roadmapId ?? ''}
                onChange={(e) => setGoal({ roadmapId: e.target.value || null })}
                className="h-9 rounded-[4px] border border-line-strong bg-mask-sunken px-2.5 font-mono text-[12.5px] text-silk outline-none focus:border-copper"
              >
                <option value="">Choose a roadmap ({roadmapCatalog.length})…</option>
                {roadmapCatalog.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Custom Daily / Weekly Study Pace Controls */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 rounded-[5px] border border-line bg-mask-sunken/55 px-3 py-2 font-mono text-[12px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.07em] text-copper">Study pace</span>
              <div className="inline-flex rounded-[4px] border border-line bg-mask p-0.5" role="group" aria-label="Pace unit">
                <button
                  type="button"
                  aria-pressed={paceUnit === 'day'}
                  onClick={() => {
                    setDraftPace(null)
                    setGoal({ paceUnit: 'day' })
                  }}
                  className={cn(
                    'rounded-[3px] px-2 py-0.5 text-[11.5px] transition-colors',
                    paceUnit === 'day' ? 'bg-copper font-semibold text-mask' : 'text-silk-dim hover:text-silk',
                  )}
                >
                  Per day
                </button>
                <button
                  type="button"
                  aria-pressed={paceUnit === 'week'}
                  onClick={() => {
                    setDraftPace(null)
                    setGoal({ paceUnit: 'week' })
                  }}
                  className={cn(
                    'rounded-[3px] px-2 py-0.5 text-[11.5px] transition-colors',
                    paceUnit === 'week' ? 'bg-copper font-semibold text-mask' : 'text-silk-dim hover:text-silk',
                  )}
                >
                  Per week
                </button>
              </div>

              <label className="inline-flex items-center gap-1.5">
                <span className="sr-only">Custom hours per {paceUnit}</span>
                <input
                  type="number"
                  min={minVal}
                  max={maxVal}
                  step={paceUnit === 'day' ? 0.5 : 1}
                  value={draftPace ?? String(paceAmount)}
                  onChange={(e) => {
                    const val = e.target.value
                    setDraftPace(val)
                    const num = Number(val)
                    if (Number.isFinite(num) && num >= minVal && num <= maxVal) {
                      setGoal({ paceUnit, paceAmount: num })
                    }
                  }}
                  onBlur={(e) => commitDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitDraft((e.target as HTMLInputElement).value)
                  }}
                  aria-label={`Hours per ${paceUnit}`}
                  className="h-7 w-16 rounded-[4px] border border-copper/55 bg-mask px-2 text-center font-semibold text-silk tabular-nums outline-none focus:border-copper-bright"
                />
                <span className="text-silk-dim">hrs/{paceUnit === 'day' ? 'day' : 'wk'}</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Quick pace presets">
              {presets.map((hrs) => (
                <button
                  key={hrs}
                  type="button"
                  aria-pressed={paceAmount === hrs}
                  onClick={() => {
                    setDraftPace(null)
                    setGoal({ paceUnit, paceAmount: hrs })
                  }}
                  className={cn(
                    'rounded-[3px] border px-2 py-0.5 text-[11.5px] transition-colors',
                    paceAmount === hrs
                      ? 'border-copper bg-copper/20 font-semibold text-copper-bright'
                      : 'border-line bg-mask text-silk-dim hover:border-line-strong hover:text-silk',
                  )}
                >
                  {hrs}h/{paceUnit === 'day' ? 'd' : 'w'}
                </button>
              ))}
            </div>
          </div>

          {!selectedRoadmap || !plan ? (
            <div className="mt-4 space-y-4">
              <p className="max-w-[60ch] text-[14.5px] leading-relaxed text-silk-dim">
                Pin one target role and Tracewise automatically traces its prerequisite DAG to surface your exact next unlocked skill and completion ETA at your custom pace.
              </p>
              <div className="flex flex-wrap gap-2">
                {quickRoadmaps.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setGoal({ roadmapId: r.id })}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-line bg-mask-sunken/70 px-3 py-1.5 font-mono text-[12px] text-silk transition-colors hover:border-copper hover:text-copper-bright"
                  >
                    <Compass className="size-3.5 text-copper" aria-hidden />
                    {r.title}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* Progress bar + ETA */}
              <div className="rounded-[5px] border border-line bg-mask-sunken/65 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px]">
                  <span className="text-silk">
                    <strong className="text-copper-bright tabular-nums">{plan.completedCount}</strong> / {plan.totalCount} skills soldered ({plan.pct}%)
                  </span>
                  <span className="flex flex-wrap items-center gap-1.5 text-silk-dim">
                    <CalendarClock className="size-3.5 text-copper" aria-hidden />
                    {plan.daysLeft === 0 ? (
                      'Track complete!'
                    ) : (
                      <>
                        ≈ <strong className="text-silk">{plan.daysLeft}d</strong> ({plan.weeksLeft} wk{plan.weeksLeft === 1 ? '' : 's'}) at{' '}
                        {paceAmount}h/{paceUnit === 'day' ? 'day' : 'wk'} · ~{plan.remainingHours}h left
                        {plan.finishDate && <span className="text-copper-bright">· est. {plan.finishDate}</span>}
                      </>
                    )}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-copper to-copper-bright transition-[width] duration-300"
                    style={{ width: `${Math.max(plan.pct, plan.completedCount > 0 ? 3 : 0)}%` }}
                  />
                </div>
              </div>

              {/* Next unlocked steps */}
              {plan.unlocked.length > 0 ? (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
                    Ready now · Prerequisites satisfied
                  </p>
                  <ul className="mt-2 space-y-2">
                    {plan.unlocked.map((node, idx) => (
                      <li key={node.id}>
                        <Link
                          to={`/roadmaps/${selectedRoadmap.id}/${node.id}`}
                          className={cn(
                            'group flex items-center justify-between gap-3 rounded-[5px] border px-3.5 py-2.5 transition-colors',
                            idx === 0
                              ? 'border-copper/60 bg-copper/10 hover:border-copper-bright hover:bg-copper/15'
                              : 'border-line bg-mask/60 hover:border-copper/60',
                          )}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {idx === 0 && (
                                <span className="rounded-[2px] bg-copper px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-mask">
                                  Next up
                                </span>
                              )}
                              <span className="truncate font-semibold text-silk group-hover:text-copper-bright">{node.title}</span>
                              <LevelTag level={node.level} />
                            </div>
                            <p className="mt-0.5 truncate text-[13px] text-silk-dim">
                              {node.dependsOn.length === 0 ? 'Entry foundation skill — ready immediately' : `Builds on ${node.dependsOn.length} completed prerequisite${node.dependsOn.length === 1 ? '' : 's'}`}
                            </p>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[12px] font-semibold text-copper-bright">
                            Study <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-center justify-between text-[13px]">
                    <Link to={`/roadmaps/${selectedRoadmap.id}`} className="font-mono text-[12px] text-copper-bright hover:underline">
                      Open full {selectedRoadmap.title} PCB graph →
                    </Link>
                    <button
                      type="button"
                      onClick={() => setGoal({ roadmapId: null })}
                      className="font-mono text-[11.5px] text-silk-dim hover:text-silk"
                    >
                      Unpin
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-[5px] border border-ok/40 bg-ok/10 p-3.5 text-sm text-ok">
                  <CheckCircle2 className="size-5 shrink-0" aria-hidden />
                  <span>Every node in {selectedRoadmap.title} is soldered! Switch to another track or explore capstone projects.</span>
                </div>
              )}
            </div>
          )}
        </BoardPanel>

        {/* Spaced Repetition Review Queue */}
        <BoardPanel className="flex flex-col p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
                <BrainCircuit className="size-3.5" aria-hidden /> Spaced repetition queue
              </p>
              <h3 className="mt-1 font-display text-2xl font-[740] [font-stretch:84%]">
                {dueItems.length > 0 ? `${dueItems.length} topic${dueItems.length === 1 ? '' : 's'} due for recall` : 'Recall memory fresh'}
              </h3>
            </div>
            <span className="rounded-[3px] border border-line bg-mask-sunken px-2 py-0.5 font-mono text-[11px] text-silk-dim">
              3d · 7d · 21d · 60d
            </span>
          </div>

          {dueItems.length === 0 ? (
            <div className="mt-4 flex flex-col gap-3.5 rounded-[5px] border border-line bg-mask-sunken/50 p-4 text-[14px] text-silk-dim">
              <p className="leading-relaxed">
                Whenever you solder a lesson, algorithm, or roadmap node, Tracewise automatically schedules it for recall checks at{' '}
                <strong className="text-silk">3 days</strong>, <strong className="text-silk">7 days</strong>, <strong className="text-silk">21 days</strong>, and{' '}
                <strong className="text-silk">60 days</strong>.
              </p>
              <div className="flex items-center gap-2 font-mono text-[11.5px] text-copper">
                <Sparkles className="size-3.5 shrink-0" aria-hidden />
                {Object.keys(done).length === 0
                  ? 'Solder your first lesson or roadmap node to start your recall schedule.'
                  : `${Object.keys(done).length} soldered pads are tracked and currently within retention window.`}
              </div>
              <div className="flex flex-wrap gap-2 border-t border-line/70 pt-3 font-mono text-[12px]">
                <Link
                  to="/drills"
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-line-strong bg-mask px-2.5 py-1 text-silk hover:border-copper hover:text-copper-bright"
                >
                  Timed Mock Drills <ArrowRight className="size-3" aria-hidden />
                </Link>
                <Link
                  to="/dsa/practice"
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-line bg-mask px-2.5 py-1 text-silk-dim hover:border-copper hover:text-silk"
                >
                  DSA &amp; LeetCode Hub
                </Link>
              </div>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {dueItems.slice(0, 4).map((item) => {
                const nextDays = SRS_INTERVAL_DAYS[Math.min(SRS_INTERVAL_DAYS.length - 1, item.level + 1)]
                return (
                  <li key={item.key} className="rounded-[5px] border border-line bg-mask-sunken/65 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <Link to={item.href} className="min-w-0 group">
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-copper">{item.category}</span>
                        <p className="truncate font-semibold text-silk group-hover:text-copper-bright">{item.label}</p>
                      </Link>
                      <span className="shrink-0 font-mono text-[11px] text-silk-dim">
                        {item.overdueDays === 0 ? 'due today' : `${item.overdueDays}d overdue`}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 font-mono text-[11.5px]">
                      <Link
                        to={item.href}
                        className="rounded-[3px] border border-line bg-mask px-2 py-1 text-silk-dim hover:border-copper hover:text-silk"
                      >
                        Open
                      </Link>
                      <button
                        type="button"
                        onClick={() => recordReview(item.key, 'again')}
                        className="inline-flex items-center gap-1 rounded-[3px] border border-led/45 bg-led/10 px-2 py-1 text-led hover:bg-led/20"
                      >
                        <RotateCcw className="size-3" aria-hidden /> Again (1d)
                      </button>
                      <button
                        type="button"
                        onClick={() => recordReview(item.key, 'good')}
                        className="rounded-[3px] border border-ok/45 bg-ok/10 px-2 py-1 text-ok hover:bg-ok/20"
                      >
                        Recalled (+{nextDays}d)
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </BoardPanel>
      </div>

      <ActivityAndSprintRow
        roadmapId={selectedRoadmap?.id ?? null}
        roadmapTitle={selectedRoadmap?.title ?? null}
        nextNode={plan?.unlocked[0] ?? null}
        dueCount={dueItems.length}
      />
    </section>
  )
}
