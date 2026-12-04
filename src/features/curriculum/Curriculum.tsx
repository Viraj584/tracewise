import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { CodeBlock } from '@/components/ui/code-block'
import { SolderPad } from '@/components/ui/solder-pad'
import { LevelTag, Tag } from '@/components/ui/tag'
import type { Lesson, Stage } from '@/content/schema'
import { lessonAnchor, lessonKey, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { LessonResources, StageFinish, StageLearn } from './Guide'
import { useSubject } from './subject-context'
import { PersonalNoteBox, RecallCheckpoint } from '../study/StudyTools'
import { TryItRunner } from '../study/TryItRunner'

/** Stage rail: a single trace with one via per stage. Sticky on desktop. */
export function StageRail({ scope, stages }: { scope: string; stages: Stage[] }) {
  const done = useProgress((s) => s.done)
  return (
    <nav aria-label="Stages" className="relative">
      <span aria-hidden className="absolute bottom-3 left-[11px] top-3 w-[3px] bg-copper/70" />
      <ol className="relative space-y-5">
        {stages.map((s, i) => {
          const total = s.lessons.length
          const n = s.lessons.filter((l) => lessonKey(scope, i, l.id) in done).length
          const full = total > 0 && n === total
          return (
            <li key={i}>
              <a href={`#stage-${i}`} aria-label={`Stage ${i + 1}: ${s.title}, ${n} of ${total} lessons complete`} className="group flex items-start gap-3">
                <span
                  aria-hidden
                  className={cn(
                    'relative mt-0.5 grid size-[25px] shrink-0 place-items-center rounded-full border-[3px] border-copper bg-mask',
                    full && 'bg-[radial-gradient(circle_at_35%_30%,#fff_0,var(--tin)_45%,#6f7a76_100%)] border-tin',
                  )}
                >
                  <span className="size-[7px] rounded-full bg-mask-sunken" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[17px] font-[680] leading-tight group-hover:text-copper-bright">{s.title}</span>
                  <span className="text-sm text-silk-dim">
                    {n}/{total} lessons
                  </span>
                </span>
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function StageJump({ stages }: { stages: Stage[] }) {
  if (stages.length < 3) return null
  return (
    <nav aria-label="Jump to a stage" className="mb-10 flex flex-wrap items-center gap-1.5 rounded-[6px] border border-line bg-mask-raised/60 px-3 py-2.5">
      <span className="mr-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-copper">Stages</span>
      {stages.map((s, i) => (
        <a
          key={i}
          href={`#stage-${i}`}
          className="rounded-[3px] border border-line px-2 py-0.5 font-mono text-[12px] text-silk-dim transition-colors hover:border-copper hover:text-copper-bright"
          title={s.title}
        >
          {i + 1}
        </a>
      ))}
    </nav>
  )
}

export function StageList({ scope, stages }: { scope: string; stages: Stage[] }) {
  const { guide } = useSubject()
  const totalLessons = stages.reduce((n, s) => n + s.lessons.length, 0)
  return (
    <div>
      <StageJump stages={stages} />
      <div className="space-y-14">
        {stages.map((s, i) => (
          <section key={i} id={`stage-${i}`} className="scroll-mt-24">
            <div className="flex flex-wrap items-center gap-3">
              <LevelTag level={s.level} />
              <span className="font-mono text-[12px] text-silk-dim">
                Stage {i + 1} / {stages.length} · {s.lessons.length} lessons
                {guide?.stages[i] ? ` · ≈ ${Math.round(guide.stages[i].hours)} h` : ''}
              </span>
            </div>
            <h2 className="mt-2 text-[clamp(1.6rem,3vw,2.2rem)] font-[720] tracking-[-0.015em] [font-stretch:85%]">{s.title}</h2>
            <p className="mt-1 max-w-[64ch] text-silk-dim">{s.goal}</p>
            <ol className="mt-5 divide-y divide-line border-y border-line">
              {s.lessons.map((l) => (
                <LessonRow key={l.id} lesson={l} stageIndex={i} id={lessonKey(scope, i, l.id)} anchor={lessonAnchor(i, l.id)} />
              ))}
            </ol>
            <div className="mt-4 flex gap-3 rounded-[6px] border border-line bg-mask-raised p-4">
              <span aria-hidden className="mt-1 size-3 shrink-0 rotate-45 border-2 border-copper" />
              <p className="max-w-[68ch]">
                <span className="font-semibold">Checkpoint. </span>
                {s.checkpoint}
              </p>
            </div>
            <div className="mt-4">
              <RecallCheckpoint
                studyKey={`${scope}:s${i}`}
                heading={`Stage ${i + 1} recall check`}
                cards={[
                  {
                    question: `Stage ${i + 1} goal: How do you know you have mastered "${s.title}"?`,
                    answer: `${s.goal} — Verification checkpoint: ${s.checkpoint}`,
                  },
                  ...s.lessons.slice(0, 3).map((l) => ({
                    question: `Explain "${l.title}" in your own words and name its key concepts.`,
                    answer: `${l.summary}${l.topics.length ? ` Key concepts: ${l.topics.join(', ')}.` : ''}`,
                  })),
                ]}
              />
            </div>
            {guide?.stages[i] && <StageLearn g={guide.stages[i]} />}
            {guide?.stages[i] && <StageFinish g={guide.stages[i]} scope={scope} stage={i} pitfalls={guide.pitfalls} />}
            {i < stages.length - 1 && (
              <p className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-t border-line pt-4 text-[13.5px] text-silk-dim">
                <span>
                  Stage {i + 1} of {stages.length} · {totalLessons} lessons in this subject
                </span>
                <a href={`#stage-${i + 1}`} className="inline-flex items-center gap-1.5 font-semibold text-silk hover:text-copper-bright">
                  Next: {stages[i + 1].title} <span aria-hidden>→</span>
                </a>
              </p>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}

function LessonRow({ lesson, stageIndex, id, anchor }: { lesson: Lesson; stageIndex: number; id: string; anchor: string }) {
  const { hash } = useLocation()
  const isTargeted = hash === `#${anchor}`
  const [toggled, setToggled] = useState<boolean | null>(null)
  const open = toggled ?? isTargeted
  useEffect(() => {
    if (isTargeted) {
      requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ block: 'center' }))
    }
  }, [isTargeted, anchor])
  return (
    <li id={anchor} className="scroll-mt-24 py-3">
      <div className="flex items-start gap-3">
        <SolderPad id={id} label={lesson.title} className="mt-0.5" />
        <button type="button" aria-expanded={open} onClick={() => setToggled(!open)} className="group flex min-w-0 flex-1 items-start justify-between gap-3 text-left">
          <span className="min-w-0">
            <span className="block text-[17px] font-semibold group-hover:text-copper-bright">{lesson.title}</span>
            {!open && <span className="line-clamp-1 text-[15px] text-silk-dim">{lesson.summary}</span>}
          </span>
          <ChevronDown aria-hidden className={cn('mt-1 size-4 shrink-0 text-silk-dim transition-transform', open && 'rotate-180')} />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden pl-9"
          >
            <div className="max-w-[72ch] pb-2 pt-2">
              <p>{lesson.summary}</p>
              {lesson.topics.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {lesson.topics.map((t) => (
                    <li key={t}>
                      <Tag>{t}</Tag>
                    </li>
                  ))}
                </ul>
              )}
              {lesson.snippet && <CodeBlock snippet={lesson.snippet} />}
              {lesson.snippet && (
                <TryItRunner code={lesson.snippet.code} lang={lesson.snippet.lang} prompt={lesson.practice} />
              )}
              {lesson.practice && (
                <p className="mt-3 border-l-2 border-copper pl-3 text-[15.5px]">
                  <span className="font-semibold">Try it: </span>
                  {lesson.practice}
                </p>
              )}
              <PersonalNoteBox studyKey={id} title={`Notes · ${lesson.title}`} compact />
              <LessonResources stageIndex={stageIndex} title={lesson.title} topics={lesson.topics} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}
