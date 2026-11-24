import { BookOpen, Clock, Dumbbell, GraduationCap, PlayCircle, Search, Video } from 'lucide-react'
import { SolderPad } from '@/components/ui/solder-pad'
import { criterionKey } from '@/content/guides'
import type { GuideLink, StageGuide } from '@/content/schema'
import { useSubject } from './subject-context'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { Rich } from './Rich'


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

/** Where to learn a stage. Sits above the lessons. */
export function StageLearn({ g }: { g: StageGuide }) {
  if (!g.learn.length) return null
  return (
    <div className="mt-5 rounded-[6px] border border-line bg-mask-raised/50 p-3">
      <p className="flex items-center gap-2 px-2 text-[14px] text-silk-dim">
        <Clock aria-hidden className="size-3.5" /> About {fmtHours(g.hours)} of focused work. Learn this stage from:
      </p>
      <ul className="mt-1 grid gap-x-4 md:grid-cols-2">
        {g.learn.map((l) => (
          <LinkRow key={l.url + l.part} l={l} />
        ))}
      </ul>
    </div>
  )
}

/** How to finish a stage: ordered steps and the exit checklist. Sits below the checkpoint. */
export function StageFinish({ g, scope, stage }: { g: StageGuide; scope: string; stage: number }) {
  const done = useProgress((s) => s.done)
  const ticked = g.doneWhen.filter((_, i) => criterionKey(scope, stage, i) in done).length
  return (
    <div className="mt-4 grid gap-6 rounded-[6px] border border-line p-4 lg:grid-cols-2">
      <div>
        <h3 className="font-display text-[19px] font-[700] [font-stretch:86%]">How to work through it</h3>
        <ol className="mt-2 space-y-2">
          {g.steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-[15.5px]">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-copper font-mono text-[11px] text-copper">{i + 1}</span>
              <span><Rich text={s} /></span>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <h3 className="flex items-baseline justify-between gap-3 font-display text-[19px] font-[700] [font-stretch:86%]">
          You're done when
          <span className={cn('font-body text-[13.5px] font-normal', ticked === g.doneWhen.length ? 'text-tin' : 'text-silk-dim')}>
            {ticked}/{g.doneWhen.length}
          </span>
        </h3>
        <ul className="mt-2 space-y-2">
          {g.doneWhen.map((c, i) => (
            <li key={i} className="flex items-start gap-3 text-[15.5px]">
              <SolderPad id={criterionKey(scope, stage, i)} label={c} className="mt-0.5" />
              <span className={cn(criterionKey(scope, stage, i) in done && 'text-silk-dim line-through decoration-tin/60')}><Rich text={c} /></span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Search links for a single lesson. Always valid because they are searches, not guesses. */
export function LessonSearch({ title }: { title: string }) {
  const { name, docsUrl } = useSubject()
  if (!name) return null
  const q = `${name} ${title}`
  const docsHost = docsUrl ? hostOf(docsUrl) : ''
  const cls = 'inline-flex items-center gap-1.5 rounded-[4px] border border-line px-2.5 py-1 text-[13.5px] text-silk-dim hover:border-copper hover:text-copper-bright'
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <a className={cls} target="_blank" rel="noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`}>
        <Video aria-hidden className="size-3.5" /> Find a video on this
      </a>
      {docsHost && (
        <a className={cls} target="_blank" rel="noreferrer" href={`https://duckduckgo.com/?q=${encodeURIComponent(`site:${docsHost} ${title}`)}`}>
          <Search aria-hidden className="size-3.5" /> Search {docsHost}
        </a>
      )}
    </div>
  )
}
