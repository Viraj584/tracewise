import type React from 'react'
import { AlertTriangle, CalendarClock, Flag, Target } from 'lucide-react'
import { Link } from 'react-router'
import { criterionKey } from '@/content/guides'
import type { SubjectGuide } from '@/content/schema'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { Rich } from './Rich'
import { LinkRow } from './Guide'

export interface PathStage {
  title: string
  /** where the stage lives on the page (anchor or route) */
  href?: string
  /** 0..1 share of the stage's lessons/nodes done */
  progress: number
}

/**
 * The whole route from zero to expert on one screen: how to work, the stages as a timeline with hours and progress,
 * what expert means for this subject, and where people get stuck.
 */
export function ExpertPath({
  guide,
  scope,
  stages,
  onJumpStage,
  children,
}: {
  guide: SubjectGuide
  scope: string
  stages: PathStage[]
  onJumpStage?: (stageIdx: number) => void
  children?: React.ReactNode
}) {
  const done = useProgress((s) => s.done)
  const crit = (i: number) => {
    const g = guide.stages[i]
    if (!g?.doneWhen.length) return 0
    return g.doneWhen.filter((_, j) => criterionKey(scope, i, j) in done).length / g.doneWhen.length
  }
  const maxH = Math.max(...guide.stages.map((s) => s.hours), 1)
  const doneHours = guide.stages.reduce((n, s, i) => n + s.hours * Math.min(1, ((stages[i]?.progress ?? 0) + crit(i)) / 2), 0)

  return (
    <div className="space-y-14">
      {/* how to work */}
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <h2 className="text-3xl font-[720] [font-stretch:84%]">How to work through this</h2>
          <p className="mt-3 max-w-[68ch] text-[17px]"><Rich text={guide.approach} /></p>
        </div>
        <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-[6px] border border-line bg-line">
          <div className="bg-mask-raised p-4">
            <dt className="flex items-center gap-2 text-[13.5px] text-silk-dim">
              <CalendarClock aria-hidden className="size-4 text-copper" /> Each week
            </dt>
            <dd className="mt-1 text-[15px]"><Rich text={guide.weekly} /></dd>
          </div>
          <div className="bg-mask-raised p-4">
            <dt className="flex items-center gap-2 text-[13.5px] text-silk-dim">
              <Target aria-hidden className="size-4 text-copper" /> Whole curriculum
            </dt>
            <dd className="mt-1 font-display text-[28px] font-[720] leading-none [font-stretch:84%]">≈ {guide.totalHours} h</dd>
            <dd className="mt-1 text-[13.5px] text-silk-dim">about {Math.round(doneHours)} h of it done</dd>
          </div>
        </dl>
      </section>

      {/* stage timeline */}
      <section>
        <h2 className="text-3xl font-[720] [font-stretch:84%]">The route</h2>
        <p className="mt-1 text-silk-dim">Each stage is finished when its lessons are soldered and every “done when” item is ticked.</p>
        <ol className="relative mt-6 space-y-4 before:absolute before:bottom-4 before:left-[11px] before:top-4 before:w-[3px] before:bg-copper/50">
          {guide.stages.map((g, i) => {
            const s = stages[i]
            const p = s?.progress ?? 0
            const c = crit(i)
            const complete = p >= 1 && c >= 1
            return (
              <li key={i} className="relative flex gap-4">
                <span
                  aria-hidden
                  className={cn('relative z-10 mt-1 grid size-[25px] shrink-0 place-items-center rounded-full border-[3px] border-copper bg-mask', complete && 'border-tin bg-tin')}
                >
                  <span className="font-mono text-[10px] text-silk">{complete ? '' : i + 1}</span>
                </span>
                <div className="min-w-0 flex-1 rounded-[6px] border border-line bg-mask-raised/50 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    {onJumpStage ? (
                      <button
                        type="button"
                        onClick={() => onJumpStage(i)}
                        className="text-left font-display text-[20px] font-[700] [font-stretch:86%] hover:text-copper-bright"
                      >
                        {s?.title ?? `Stage ${i + 1}`}
                      </button>
                    ) : s?.href?.startsWith('/') ? (
                      <Link to={s.href} className="font-display text-[20px] font-[700] [font-stretch:86%] hover:text-copper-bright">
                        {s.title}
                      </Link>
                    ) : s?.href ? (
                      <a href={s.href} className="font-display text-[20px] font-[700] [font-stretch:86%] hover:text-copper-bright">
                        {s.title}
                      </a>
                    ) : (
                      <span className="font-display text-[20px] font-[700] [font-stretch:86%]">{s?.title ?? `Stage ${i + 1}`}</span>
                    )}
                    <span className="font-mono text-[12.5px] text-silk-dim">≈ {g.hours} h</span>
                  </div>
                  {/* hours bar: length = share of total effort, fill = progress */}
                  <div className="mt-2 h-1.5 rounded-full bg-mask-sunken" style={{ width: `${Math.max(18, (g.hours / maxH) * 100)}%` }}>
                    <div className="h-full rounded-full bg-copper" style={{ width: `${Math.round(((p + c) / 2) * 100)}%` }} />
                  </div>
                  <p className="mt-2 text-[14px] text-silk-dim">
                    {Math.round(p * 100)}% of lessons · {g.doneWhen.filter((_, j) => criterionKey(scope, i, j) in done).length}/{g.doneWhen.length} exit checks
                    {g.learn[0] && (
                      <>
                        {' '}
                        · start with{' '}
                        <a href={g.learn[0].url} target="_blank" rel="noreferrer" className="text-silk underline decoration-copper/50 underline-offset-4 hover:decoration-copper">
                          {g.learn[0].title}
                        </a>
                      </>
                    )}
                  </p>
                </div>
              </li>
            )
          })}
          <li className="relative flex gap-4">
            <span aria-hidden className="relative z-10 mt-1 grid size-[25px] shrink-0 place-items-center rounded-full border-[3px] border-copper-bright bg-copper">
              <Flag className="size-3 text-mask" />
            </span>
            <a href="#expert" className="mt-1 font-display text-[20px] font-[700] [font-stretch:86%] hover:text-copper-bright">
              Beyond the curriculum: expert
            </a>
          </li>
        </ol>
      </section>

      {children}

      {/* expert */}
      <section id="expert" className="scroll-mt-28">
        <h2 className="text-3xl font-[720] [font-stretch:84%]">What expert means here</h2>
        <p className="mt-3 max-w-[72ch] text-[17px]"><Rich text={guide.expert.meaning} /></p>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="font-display text-[20px] font-[700] [font-stretch:86%]">After the curriculum, do this</h3>
            <ol className="mt-3 space-y-2.5">
              {guide.expert.steps.map((s, i) => (
                <li key={i} className="flex gap-3 text-[15.5px]">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-copper font-mono text-[11px] text-mask">{i + 1}</span>
                  <span><Rich text={s} /></span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="font-display text-[20px] font-[700] [font-stretch:86%]">Signs you are there</h3>
            <ul className="mt-3 space-y-2.5">
              {guide.expert.signals.map((s, i) => (
                <li key={i} className="flex gap-3 text-[15.5px]">
                  <span aria-hidden className="mt-2 size-2 shrink-0 rotate-45 border-2 border-tin" />
                  <span><Rich text={s} /></span>
                </li>
              ))}
            </ul>
            {guide.expert.learn.length > 0 && (
              <>
                <h3 className="mt-6 font-display text-[18px] font-[700] [font-stretch:86%]">Advanced material</h3>
                <ul className="-mx-2 mt-1">
                  {guide.expert.learn.map((l) => (
                    <LinkRow key={l.url + l.part} l={l} />
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      {/* pitfalls */}
      <section>
        <h2 className="text-3xl font-[720] [font-stretch:84%]">Where people get stuck</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {guide.pitfalls.map((p, i) => (
            <li key={i} className="flex gap-3 rounded-[6px] border border-line p-4 text-[15.5px]">
              <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-led" />
              <span><Rich text={p} /></span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
