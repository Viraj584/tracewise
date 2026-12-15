import { ArrowUpRight, Check, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import type { Roadmap } from '@/content/schema'
import { DatumRule, LithoFiducial } from '@/features/igloo/SiliconDecor'
import {
  DAILY_STUDY_BLOCKS,
  useCustomRoadmaps,
  WEEK_SPRINT_PLAN,
  type DailyBlockId,
} from '@/lib/custom-roadmaps'
import {
  GENAI_DAILY_BLOCKS,
  GENAI_PHASE_META,
  GENAI_WEEK_SPRINT_PLAN,
} from '@/lib/genai-sprint-plan'
import { useProgress } from '@/lib/progress'
import { dateKeyOf } from '@/lib/study-store'
import { cn } from '@/lib/utils'
import { SprintCircuitCanvas, type SprintPhaseDatum } from './SprintCircuitCanvas'

interface NormalizedPhaseMeta {
  code: string
  label: string
  weeks: string
  startWeek: number
}

interface NormalizedDailyBlock {
  id: DailyBlockId
  label: string
  hoursLabel: string
  detail: string
}

interface NormalizedWeekSpec {
  week: number
  phaseIndex: number
  phaseCode: string
  title: string
  focus: string
  targetProject: string
  nodeIds: readonly string[]
  dailyHours: number
}

const CPP_PHASE_META: readonly NormalizedPhaseMeta[] = [
  { code: 'P01', label: 'Modern C++ foundations & 2D Raylib games', weeks: 'W1–W4', startWeek: 1 },
  { code: 'P02', label: 'RAII, core DSA, maze visualizer & ray tracer', weeks: 'W5–W9', startWeek: 5 },
  { code: 'P03', label: 'Rust ownership, traits & CHIP-8 emulator', weeks: 'W10–W13', startWeek: 10 },
  { code: 'P04', label: 'Roguelike or AI bot capstone & timed DSA', weeks: 'W14–W16', startWeek: 14 },
] as const

const GENAI_NORMALIZED_PHASES: readonly NormalizedPhaseMeta[] = GENAI_PHASE_META.map((p) => ({
  code: p.code,
  label: p.label,
  weeks: p.weekRange,
  startWeek: p.startWeek,
}))

const CPP_NORMALIZED_BLOCKS: readonly NormalizedDailyBlock[] = DAILY_STUDY_BLOCKS.map((b) => ({
  id: b.id,
  label: b.label,
  hoursLabel: b.hours,
  detail: b.detail,
}))

const GENAI_NORMALIZED_BLOCKS: readonly NormalizedDailyBlock[] = GENAI_DAILY_BLOCKS.map((b) => ({
  id: b.id,
  label: b.label,
  hoursLabel: `${b.hours.toFixed(1)} h`,
  detail: b.detail,
}))

export function SprintWeekTracker({ roadmap }: { roadmap: Roadmap }) {
  const isGenai = roadmap.id === 'genai-langchain-mastery'
  const totalWeeks = isGenai ? 12 : 16
  const weekPlan: readonly NormalizedWeekSpec[] = isGenai ? GENAI_WEEK_SPRINT_PLAN : WEEK_SPRINT_PLAN
  const phaseMeta = isGenai ? GENAI_NORMALIZED_PHASES : CPP_PHASE_META
  const dailyBlocks = isGenai ? GENAI_NORMALIZED_BLOCKS : CPP_NORMALIZED_BLOCKS

  const done = useProgress((s) => s.done)
  const sprint = useCustomRoadmaps((s) => (isGenai ? s.genaiSprint ?? s.sprint : s.sprint))
  const setActiveWeek = useCustomRoadmaps((s) => s.setActiveWeek)
  const toggleDailyBlock = useCustomRoadmaps((s) => s.toggleDailyBlock)
  const resetSprint = useCustomRoadmaps((s) => s.resetSprint)

  const clampedWeek = Math.max(1, Math.min(totalWeeks, sprint.activeWeek))
  const todayKey = dateKeyOf()
  const todayChecks = sprint.dailyChecks[todayKey] ?? { dsa: false, lang: false, project: false, review: false }
  const currentSpec = weekPlan[clampedWeek - 1] ?? weekPlan[0]
  const nodeById = new Map(roadmap.nodes.map((n) => [n.id, n]))

  const phases: SprintPhaseDatum[] = phaseMeta.map((meta, idx) => {
    const phaseWeeks = weekPlan.filter((w) => w.phaseIndex === idx)
    const uniqueNodeIds = Array.from(new Set(phaseWeeks.flatMap((w) => w.nodeIds)))
    const completed = uniqueNodeIds.filter((nid) => `roadmap:${roadmap.id}:${nid}` in done).length
    return {
      index: idx,
      code: meta.code,
      label: meta.label,
      weeks: meta.weeks,
      completed,
      total: uniqueNodeIds.length,
      active: currentSpec.phaseIndex === idx,
    }
  })

  const completedBlocksToday = dailyBlocks.filter((b) => todayChecks[b.id]).length

  const sectionLabel = isGenai ? '12-week personal GenAI sprint tracker' : '16-week personal sprint tracker'
  const fiducialCode = isGenai ? 'SPRINT // 12-WEEK GENAI TRACK' : 'SPRINT // 16-WEEK PERSONAL TRACK'
  const heading = isGenai ? 'Personal 12-week GenAI sprint rhythm' : 'Personal 16-week sprint rhythm'
  const blurb = isGenai
    ? 'Structured around 7.5 focused hours per day from Python foundations and local Ollama APIs through pure-Python RAG, modern LangChain v1, LangGraph agents, MCP, evals, and production deployment.'
    : 'Structured around 7.5 focused hours per day starting from cpp-academy Lesson 22 (vectors) and Neovim + clangd on Linux, with your Udemy ML A-Z course parked until Month 5.'
  const workspaceHint = isGenai ? 'Stack: Python, Ollama, LangChain & LangGraph' : 'Workspace: ~/projects/prac'

  return (
    <section aria-label={sectionLabel} className="mt-8 border-t border-line-strong pt-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <LithoFiducial code={fiducialCode} className="mb-1.5" />
          <h2 className="text-3xl font-[720] tracking-tight [font-stretch:84%]">{heading}</h2>
          <p className="mt-1.5 max-w-[62ch] text-[15px] text-silk-dim">{blurb}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveWeek(clampedWeek - 1, roadmap.id)}
            disabled={clampedWeek <= 1}
            aria-label="Previous week"
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-line text-silk transition-colors hover:border-copper hover:text-copper-bright disabled:opacity-35"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <span className="tnum min-w-24 text-center font-mono text-sm text-silk">
            Week {String(clampedWeek).padStart(2, '0')} / {totalWeeks}
          </span>
          <button
            type="button"
            onClick={() => setActiveWeek(clampedWeek + 1, roadmap.id)}
            disabled={clampedWeek >= totalWeeks}
            aria-label="Next week"
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-line text-silk transition-colors hover:border-copper hover:text-copper-bright disabled:opacity-35"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <DatumRule accentWidth="26%" className="my-5" />

      <SprintCircuitCanvas
        phases={phases}
        activeWeek={clampedWeek}
        totalWeeks={totalWeeks}
        title={isGenai ? '12-week GenAI, LangChain, and LangGraph sprint circuit bus' : '16-week C++, DSA, and Rust sprint circuit bus'}
        busCode={isGenai ? 'BUS // 12-WEEK GENAI ROUTE' : 'BUS // 16-WEEK SIGNAL ROUTE'}
        onSelectPhase={(idx) => setActiveWeek(phaseMeta[idx]?.startWeek ?? 1, roadmap.id)}
      />

      {/* Active week details & daily 4-block study checklist */}
      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-copper">
              {currentSpec.phaseCode} // WEEK {String(currentSpec.week).padStart(2, '0')} FOCUS
            </p>
            <span className="tnum font-mono text-xs text-silk-dim">{currentSpec.dailyHours} h / day target</span>
          </div>
          <h3 className="mt-1 font-display text-2xl font-[700] leading-snug text-silk">
            {currentSpec.title}
          </h3>
          <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-silk-dim">
            {currentSpec.focus}
          </p>
          <p className="mt-3 text-sm text-silk">
            <span className="font-semibold text-copper-bright">Target build:</span> {currentSpec.targetProject}
          </p>

          <div className="mt-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim">
              Skills scheduled this week
            </p>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {currentSpec.nodeIds.map((nid) => {
                const node = nodeById.get(nid)
                if (!node) return null
                const completed = `roadmap:${roadmap.id}:${nid}` in done
                return (
                  <li key={nid}>
                    <Link
                      to={`/roadmaps/${roadmap.id}/${nid}`}
                      className="group flex min-h-11 items-center justify-between gap-3 py-2 text-[15px] transition-colors hover:text-copper-bright"
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          aria-hidden
                          className={cn(
                            'size-3 shrink-0 rounded-full border-2',
                            completed ? 'border-tin bg-tin' : 'border-copper',
                          )}
                        />
                        <span className={cn(completed && 'text-silk-dim line-through decoration-tin/60')}>
                          {node.title}
                        </span>
                      </span>
                      <ArrowUpRight className="size-4 shrink-0 text-copper transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Week scrubber rail */}
          <fieldset className="mt-5 flex flex-wrap gap-1.5 border-0 p-0">
            <legend className="sr-only">Jump to week</legend>
            {weekPlan.map((w) => {
              const active = w.week === clampedWeek
              const allDone = w.nodeIds.length > 0 && w.nodeIds.every((nid) => `roadmap:${roadmap.id}:${nid}` in done)
              return (
                <button
                  key={w.week}
                  type="button"
                  onClick={() => setActiveWeek(w.week, roadmap.id)}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'tnum inline-flex min-h-11 min-w-11 items-center justify-center border font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper',
                    active
                      ? 'border-copper-bright bg-copper-bright font-semibold text-mask'
                      : allDone
                        ? 'border-tin/70 text-tin hover:border-copper'
                        : 'border-line text-silk-dim hover:border-copper hover:text-silk',
                  )}
                >
                  W{w.week}
                </button>
              )
            })}
          </fieldset>
        </div>

        {/* Today's 4 anti-burnout study blocks */}
        <div className="border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-copper">
              TODAY // {todayKey}
            </p>
            <span className="tnum font-mono text-xs text-silk-dim">
              {completedBlocksToday} / {dailyBlocks.length} blocks
            </span>
          </div>
          <p className="mt-1 text-sm text-silk-dim">
            Check off each focused block as you finish it. Keep hours 9–11 low-friction or off screens.
          </p>

          <ul className="mt-3 divide-y divide-line border-y border-line">
            {dailyBlocks.map((block) => {
              const checked = Boolean(todayChecks[block.id])
              return (
                <li key={block.id}>
                  <button
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleDailyBlock(block.id, todayKey, roadmap.id)}
                    className="flex min-h-14 w-full items-start gap-3 py-3 text-left transition-colors hover:bg-mask-raised/35 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-copper"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                        checked ? 'border-tin bg-tin text-mask' : 'border-copper',
                      )}
                    >
                      {checked && <Check className="size-3 stroke-[3]" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={cn('text-[15px] font-medium', checked ? 'text-silk-dim line-through' : 'text-silk')}>
                          {block.label}
                        </span>
                        <span className="tnum shrink-0 font-mono text-xs text-copper">{block.hoursLabel}</span>
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-silk-dim">{block.detail}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="mt-3 flex items-center justify-between gap-3 text-xs text-silk-dim">
            <span>{workspaceHint}</span>
            <button
              type="button"
              onClick={() => resetSprint(roadmap.id)}
              className="inline-flex min-h-11 items-center gap-1.5 text-silk-dim hover:text-copper-bright"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Reset sprint
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
