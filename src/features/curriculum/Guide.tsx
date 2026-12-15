import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Clock,
  Dumbbell,
  FileText,
  GraduationCap,
  ListChecks,
  PlayCircle,
  TriangleAlert,
} from 'lucide-react'
import { SolderPad } from '@/components/ui/solder-pad'
import { criterionKey } from '@/content/guides'
import type { GuideLink, StageGuide } from '@/content/schema'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { resolveLessonResources } from './lesson-resources'
import { Rich } from './Rich'
import { useSubject } from './subject-context'


const KIND = {
  read: { icon: BookOpen, label: 'Read' },
  watch: { icon: PlayCircle, label: 'Watch' },
  do: { icon: Dumbbell, label: 'Practise' },
  course: { icon: GraduationCap, label: 'Course' },
} as const

const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}
const fmtHours = (h: number) => (h >= 10 ? `${Math.round(h)} h` : `${Math.round(h * 2) / 2} h`)

export function LinkRow({ l }: { l: GuideLink }) {
  const K = KIND[l.kind] ?? KIND.read
  return (
    <li>
      <a href={l.url} target="_blank" rel="noreferrer" className="group flex items-start gap-3 rounded-[4px] px-2 py-2 hover:bg-mask-raised">
        <K.icon aria-hidden className="mt-0.5 size-4 shrink-0 text-copper" />
        <span className="min-w-0">
          <span className="font-semibold text-silk group-hover:text-copper-bright">{l.title}</span>
          {l.part && <span className="text-silk"> · <Rich text={l.part} /></span>}
          <span className="block text-[13.5px] text-silk-dim">
            {K.label} · {l.by ? `${l.by} · ` : ''}
            {hostOf(l.url)}
          </span>
        </span>
      </a>
    </li>
  )
}

/**
 * The resource deck for one stage: collapsible, because the lessons are the main event.
 * Opening it reveals the same act-on-able cards, with the first marked as the starting point.
 */
export function StageLearn({ g }: { g: StageGuide }) {
  if (!g.learn.length) return null
  return (
    <details className="group mt-4 overflow-hidden rounded-[6px] border border-line">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-mask-raised/60 px-3.5 py-2.5 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2 text-[14px] font-semibold text-silk">
          <BookOpen aria-hidden className="size-4 text-copper" />
          Study resources
        </span>
        <span className="flex items-center gap-3 font-mono text-[12px] text-silk-dim">
          <span>{g.learn.length} links</span>
          <span className="flex items-center gap-1.5">
            <Clock aria-hidden className="size-3.5" />≈ {fmtHours(g.hours)}
          </span>
          <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
        </span>
      </summary>
      <ol className="grid gap-px border-t border-line bg-line sm:grid-cols-2">
        {g.learn.map((l, i) => {
          const K = KIND[l.kind] ?? KIND.read
          return (
            <li key={l.url + l.part} className="min-w-0 bg-mask">
              <a
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="group/link flex h-full flex-col gap-1.5 p-3.5 transition-colors hover:bg-mask-raised"
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-copper">
                    <K.icon aria-hidden className="size-3.5" />
                    {K.label}
                  </span>
                  {i === 0 ? (
                    <span className="rounded-[3px] bg-copper px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-mask">
                      01 · Start here
                    </span>
                  ) : (
                    <span className="tnum rounded-[3px] border border-line-strong px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-silk-dim">
                      {String(i + 1).padStart(2, '0')} · {i === 1 ? 'Next' : i === 2 ? 'Then' : 'After'}
                    </span>
                  )}
                  <ArrowUpRight aria-hidden className="ml-auto size-3.5 shrink-0 text-silk-dim transition-colors group-hover/link:text-copper-bright" />
                </span>
                <span className="text-[15px] font-semibold leading-snug text-silk group-hover/link:text-copper-bright">
                  {l.title}
                </span>
                {l.part && (
                  <span className="text-[13px] leading-snug text-silk-dim">
                    <span className="font-semibold text-silk">Use: </span>
                    <Rich text={l.part} />
                  </span>
                )}
                {(l.by || hostOf(l.url)) && (
                  <span className="mt-auto pt-1 text-[12px] text-silk-dim">
                    {[l.by, hostOf(l.url)].filter(Boolean).join(' · ')}
                  </span>
                )}
              </a>
            </li>
          )
        })}
      </ol>
    </details>
  )
}

/**
 * How to finish a stage: collapsed by default so the lessons stay in front.
 * Opening it shows the ordered actions, the traps to avoid, and the exit checklist.
 */
export function StageFinish({
  g,
  scope,
  stage,
  pitfalls = [],
}: {
  g: StageGuide
  scope: string
  stage: number
  /** subject-level traps, shown next to the actions they apply to */
  pitfalls?: string[]
}) {
  const done = useProgress((s) => s.done)
  const ticked = g.doneWhen.filter((_, i) => criterionKey(scope, stage, i) in done).length
  const avoid = pitfalls.slice(0, 3)
  const complete = ticked === g.doneWhen.length
  return (
    <details className="group mt-3 overflow-hidden rounded-[6px] border border-line">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-mask-raised/60 px-3.5 py-2.5 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2 text-[14px] font-semibold text-silk">
          <ListChecks aria-hidden className="size-4 text-copper" />
          Finish this stage
        </span>
        <span className="flex items-center gap-3 font-mono text-[12px] text-silk-dim">
          <span>{g.steps.length} actions</span>
          <span className={cn(complete ? 'text-tin' : 'text-silk-dim')}>{ticked}/{g.doneWhen.length} checks</span>
          <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
        </span>
      </summary>
      <div className="border-t border-line">
        {avoid.length > 0 && (
          <details className="group/pitfall border-b border-line bg-led/5">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
              <TriangleAlert aria-hidden className="size-4 shrink-0 text-led" />
              <span className="font-display text-[16px] font-[700] [font-stretch:86%]">Don't do this</span>
              <span className="ml-auto text-[12px] text-silk-dim">{avoid.length} traps</span>
              <ChevronDown aria-hidden className="size-4 shrink-0 text-silk-dim transition-transform group-open/pitfall:rotate-180" />
            </summary>
            <ul className="grid gap-2 px-4 pb-3 md:grid-cols-2">
              {avoid.map((p) => (
                <li key={p} className="flex gap-2.5 text-[14px] leading-snug text-silk-dim">
                  <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rotate-45 border border-led" />
                  <span><Rich text={p} /></span>
                </li>
              ))}
            </ul>
          </details>
        )}

        <div className="grid gap-px bg-line md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="bg-mask p-4">
            <h3 className="flex items-center gap-2 font-display text-[18px] font-[700] [font-stretch:86%]">
              <ListChecks aria-hidden className="size-4 text-copper" />
              Do this, in order
            </h3>
            <ol className="mt-3 space-y-2.5">
              {g.steps.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-[14.5px] leading-snug">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-copper font-mono text-[11px] text-copper">{i + 1}</span>
                  <span><Rich text={s} /></span>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-mask p-4">
            <h3 className="flex items-baseline justify-between gap-3 font-display text-[18px] font-[700] [font-stretch:86%]">
              <span>Done when</span>
              <span className={cn('font-body text-[13px] font-normal', complete ? 'text-tin' : 'text-silk-dim')}>
                {ticked}/{g.doneWhen.length}
              </span>
            </h3>
            <ul className="mt-3 space-y-2.5">
              {g.doneWhen.map((c, i) => (
                <li key={i} className="flex items-start gap-3 text-[14.5px] leading-snug">
                  <SolderPad id={criterionKey(scope, stage, i)} label={c} className="mt-0.5" />
                  <span className={cn(criterionKey(scope, stage, i) in done && 'text-silk-dim line-through decoration-tin/60')}><Rich text={c} /></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </details>
  )
}

const LESSON_RES_KIND = {
  docs: { icon: FileText, label: 'Official docs' },
  read: { icon: BookOpen, label: 'Read' },
  watch: { icon: PlayCircle, label: 'Watch' },
  do: { icon: Dumbbell, label: 'Practise' },
  course: { icon: GraduationCap, label: 'Course' },
} as const

/** Direct, verified official docs, tutorials, and videos matched to this lesson (no generic search links). */
export function LessonResources({ stageIndex, title, topics }: { stageIndex: number; title: string; topics: string[] }) {
  const { scope, name, guide, resources } = useSubject()
  const items = resolveLessonResources({ scope, subjectName: name, stageIndex, title, topics, guide, resources })
  if (!items.length) return null

  return (
    <div className="mt-4">
      <p className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-copper">Official resources for this lesson</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const K = LESSON_RES_KIND[item.kind] ?? LESSON_RES_KIND.docs
          return (
            <li key={item.url} className="min-w-0">
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="group flex h-full items-start gap-2.5 rounded-[5px] border border-line bg-mask-raised/55 px-3 py-2.5 text-left transition-colors hover:border-copper hover:bg-mask-raised"
              >
                <K.icon aria-hidden className="mt-0.5 size-4 shrink-0 text-copper" />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-[13.5px] font-semibold leading-snug text-silk group-hover:text-copper-bright">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-[11px] text-silk-dim">
                    {K.label} · {hostOf(item.url)}
                  </span>
                </span>
                <ArrowUpRight aria-hidden className="mt-0.5 size-3.5 shrink-0 text-silk-dim group-hover:text-copper-bright" />
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
