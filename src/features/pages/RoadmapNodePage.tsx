import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  Cpu,
  Dumbbell,
  ExternalLink,
  FileText,
  GraduationCap,
  ListChecks,
  Play,
  PlayCircle,
  TriangleAlert,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { BoardPanel, SectionRule } from '@/components/ui/board'
import { SolderPad } from '@/components/ui/solder-pad'
import { LevelTag, Tag } from '@/components/ui/tag'
import { roadmapCatalog, useRoadmap } from '@/content'
import { criterionKey, useGuide } from '@/content/guides'
import type { GuideLink, MediaLink, Resource, Roadmap, RoadmapNode } from '@/content/schema'
import { Instrument } from '@/features/curriculum/Instrument'
import { resolveOfficialTopicRefs } from '@/features/curriculum/lesson-resources'
import { ProjectList } from '@/features/curriculum/Projects'
import { Rich } from '@/features/curriculum/Rich'
import { visualForNode } from '@/features/curriculum/stage-visuals'
import { usePathLevel } from '@/features/paths/level'
import { planSteps } from '@/features/paths/planner'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { PersonalNoteBox, ProofOfWorkBox, RecallCheckpoint } from '../study/StudyTools'
import NotFound from './NotFound'
import { resolveNodeContext, roadmapTopicKey } from './roadmap-node-links'

const hostOf = (u?: string) => {
  if (!u) return ''
  try {
    return new URL(u).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

const KIND_META: Record<GuideLink['kind'], { icon: typeof BookOpen; label: string }> = {
  read: { icon: BookOpen, label: 'Read' },
  watch: { icon: PlayCircle, label: 'Watch' },
  do: { icon: Dumbbell, label: 'Practise' },
  course: { icon: GraduationCap, label: 'Course' },
}

const RES_KIND_LABEL: Record<Resource['kind'], string> = {
  book: 'Book',
  docs: 'Docs',
  course: 'Course',
  video: 'Video',
  tool: 'Tool',
  article: 'Article',
  practice: 'Practice',
}

const ytId = (u: string) => u.match(/[?&]v=([\w-]{11})/)?.[1]
const listId = (u: string) => u.match(/[?&]list=([\w-]+)/)?.[1]

export default function RoadmapNodePage() {
  const { id, nodeId } = useParams()
  const r = useRoadmap(id)
  if (r === undefined) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-14 md:px-8">
        <div className="h-44 animate-pulse border-y border-line bg-mask-raised/40" />
        <div className="mt-8 h-96 animate-pulse border-b border-line bg-mask-sunken/40" />
      </div>
    )
  }
  if (!r) return <NotFound what="roadmap" />
  const n = r.nodes.find((x) => x.id === nodeId)
  if (!n) return <NotFound what="roadmap skill" />
  return <NodeStudyView key={`${r.id}:${n.id}`} r={r} n={n} />
}

function NodeStudyView({ r, n }: { r: Roadmap; n: RoadmapNode }) {
  const guide = useGuide(`roadmap:${r.id}`)
  const done = useProgress((s) => s.done)
  const setProgress = useProgress((s) => s.set)
  const ctx = useMemo(() => resolveNodeContext(r, n, guide), [r, n, guide])

  const nodeKey = `roadmap:${r.id}:${n.id}`
  const isNodeDone = nodeKey in done
  const [level] = usePathLevel(r.id)
  const roadmap = roadmapCatalog.find((item) => item.id === r.id)
  const plan = roadmap && planSteps(roadmap, level, done)
  const studyingNext = plan?.next?.id === n.id
  const recommendation = studyingNext ? plan.upcoming[0] : plan?.next
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    const panel = target?.closest('details')
    if (panel) panel.open = true
    target?.scrollIntoView({ block: 'start' })
  }, [hash, guide])
  const topicsDone = n.topics.filter((_, i) => roadmapTopicKey(r.id, n.id, i) in done).length
  const nodeVisual = visualForNode(r.visual, n)
  const existingUrls = useMemo(() => {
    const s = new Set<string>()
    for (const res of n.resources ?? []) if (res.url) s.add(res.url)
    for (const l of ctx.stageGuide?.learn ?? []) s.add(l.url)
    return s
  }, [n.resources, ctx.stageGuide])
  const extraOfficialRefs = useMemo(
    () =>
      resolveOfficialTopicRefs(`${r.title} ${n.title} ${n.topics.join(' ')}`, {
        excludeUrls: existingUrls,
        limit: 4,
      }),
    [r.title, n.title, n.topics, existingUrls],
  )

  const completeAllTopicsAndNode = () => {
    n.topics.forEach((_, i) => setProgress(roadmapTopicKey(r.id, n.id, i), true))
    setProgress(nodeKey, true)
  }

  const stageGuide = ctx.stageGuide
  const firstResource = n.resources?.find((item) => item.url && item.free)
    ?? n.resources?.find((item) => item.url)
    ?? stageGuide?.learn[0]
    ?? extraOfficialRefs[0]
  const exitChecked = stageGuide
    ? stageGuide.doneWhen.filter((_, j) => criterionKey(`roadmap:${r.id}`, ctx.phaseIndex, j) in done).length
    : 0

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 [overflow-wrap:anywhere] md:px-8 [&_[id]]:scroll-mt-24">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 pt-4 text-sm text-silk-dim [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
        <Link to="/roadmaps" className="hover:text-copper-bright">
          Roadmaps
        </Link>
        <span aria-hidden>/</span>
        <Link to={`/roadmaps/${r.id}`} className="hover:text-copper-bright">
          {r.title}
        </Link>
        {ctx.phaseTitle && (
          <>
            <span aria-hidden>/</span>
            <span className="text-silk">{ctx.phaseTitle}</span>
          </>
        )}
      </nav>

      <BoardPanel className="mt-3 mb-8">
        <div className="grid gap-4 py-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-center lg:gap-10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <LevelTag level={n.level} />
              {n.optional && <Tag>Optional</Tag>}
            </div>

            <h1 className="mt-3 max-w-[26ch] text-balance text-[clamp(1.8rem,4vw,3.2rem)] font-[740] leading-[1.02] tracking-[-0.025em] [font-stretch:78%]">
              {n.title}
            </h1>
            <p className="mt-3 max-w-[68ch] text-[17.5px] leading-relaxed text-silk-dim">{n.summary}</p>

            <div className="mt-4 flex flex-wrap items-center gap-x-6">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 border-b-2 border-copper transition-colors hover:border-copper-bright">
                <SolderPad id={nodeKey} label={n.title} className={padStyle} />
                <span className="text-[15px] font-semibold text-silk">
                  {isNodeDone ? 'Skill complete' : 'Mark this skill complete'}
                </span>
              </label>

              {(!isNodeDone || topicsDone < n.topics.length) && (
                <button
                  type="button"
                  onClick={completeAllTopicsAndNode}
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm text-silk-dim underline-offset-4 transition-colors hover:text-copper-bright hover:underline"
                >
                  <CheckCircle2 className="size-4" aria-hidden />
                  Complete skill and all topics
                </button>
              )}
            </div>
          </div>

          <div className="min-w-0 border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
            {firstResource?.url && (
              <div>
                <p className="text-sm text-silk-dim">Suggested resource</p>
                <a
                  href={firstResource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 py-2 font-semibold leading-snug text-copper-bright hover:underline"
                >
                  {firstResource.title}
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            )}
            {plan && (
              <div aria-live="polite" className="mt-2 text-sm text-silk-dim">
                <span className="tnum">{plan.completed} of {plan.total} path skills complete</span>
                {recommendation && (
                  <Link
                    to={`/roadmaps/${r.id}/${recommendation.id}`}
                    className="flex min-h-11 items-center justify-between gap-3 py-2 font-medium text-silk hover:text-copper-bright"
                  >
                    <span>{studyingNext ? 'After this skill' : 'Next on your path'} — {recommendation.title}</span>
                    <ArrowRight className="size-4 shrink-0 text-copper" aria-hidden />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </BoardPanel>

      {/* Main 3-column PCB Study Workspace */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_330px]">
        {/* Left Rail: Prerequisites, Unlocks, Phase Siblings */}
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          {ctx.prereqNodes.length > 0 && (
            <section aria-label="Prerequisites">
              <h2 className="font-display text-xl font-semibold">Prerequisites</h2>
              <ul className="mt-2.5 space-y-1.5">
                {ctx.prereqNodes.map((p) => (
                  <li key={p.id}>
                    <NodeChipLink roadmapId={r.id} node={p} done={`roadmap:${r.id}:${p.id}` in done} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {ctx.unlockNodes.length > 0 && (
            <details className="mt-2 border-t border-line">
              <summary className={summaryStyle}>Related next skills</summary>
              <ul className="mt-2.5 space-y-1.5">
                {ctx.unlockNodes.map((u) => (
                  <li key={u.id}>
                    <NodeChipLink roadmapId={r.id} node={u} done={`roadmap:${r.id}:${u.id}` in done} />
                  </li>
                ))}
              </ul>
            </details>
          )}

          {ctx.phaseNodes.length > 1 && (
            <details className="border-t border-line">
              <summary className={summaryStyle}>
                {ctx.phaseIndex >= 0 ? `Phase ${ctx.phaseIndex + 1} skills` : 'Skills at this level'}
              </summary>
              <ol className="relative mt-3 space-y-1.5 before:absolute before:bottom-3 before:left-[9px] before:top-3 before:w-[2px] before:bg-copper/45">
                {ctx.phaseNodes.map((pn) => {
                  const active = pn.id === n.id
                  const pDone = `roadmap:${r.id}:${pn.id}` in done
                  return (
                    <li key={pn.id} className="relative pl-6">
                      <span
                        aria-hidden
                        className={cn(
                          'absolute left-1 top-1/2 size-3 -translate-y-1/2 rounded-full border-2',
                          pDone
                            ? 'border-tin bg-tin'
                            : active
                              ? 'border-copper-bright bg-copper'
                              : 'border-copper/70 bg-mask',
                        )}
                      />
                      <Link
                        to={`/roadmaps/${r.id}/${pn.id}`}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex min-h-11 items-center px-2 py-1 text-[14px] leading-snug transition-colors',
                          active ? 'bg-mask-raised font-semibold text-copper-bright' : 'text-silk-dim hover:bg-mask-raised/50 hover:text-silk',
                        )}
                      >
                        {pn.title}{pDone && <span className="sr-only">, complete</span>}
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </details>
          )}
        </aside>

        {/* Center Column: Topics, All Resources, How to Complete, Projects */}
        <div className="min-w-0 divide-y divide-line">
          {/* 1. Sub-topic checklist */}
          <section aria-labelledby="topics-heading">
            <SectionRule
              id="topics-heading"
              title="Practice checklist"
              note={`${topicsDone} of ${n.topics.length} topics`}
            />
            <ol className="divide-y divide-line">
              {n.topics.map((topic, idx) => {
                const tk = roadmapTopicKey(r.id, n.id, idx)
                const checked = tk in done
                return (
                  <li key={topic} className="signal-row">
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 py-2">
                      <SolderPad id={tk} label={topic} className={padStyle} />
                      <span className={cn('text-base leading-snug', checked && 'text-silk-dim line-through decoration-tin/60')}>
                        {topic}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ol>
          </section>

          {/* 2. All Resources to Complete This Node */}
          <details id="resources-heading" className="open:pb-6" hidden={!firstResource && !n.resources?.length}>
            <summary className={summaryStyle}>References and courses</summary>

            {/* Direct node-specific resources */}
            {n.resources && n.resources.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-3 font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper">
                  For this skill
                </h3>
                <ul className="divide-y divide-line border-y border-line">
                  {n.resources.map((res) => (
                    <li key={res.title}>
                      {res.url ? (
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noreferrer"
                          className="signal-row group flex items-start gap-4 px-1 py-3.5"
                        >
                          <span className="inline-flex w-20 shrink-0 items-center gap-1.5 pt-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-copper-bright">
                            <BookOpen className="size-3.5" aria-hidden />
                            {RES_KIND_LABEL[res.kind]}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-[18px] font-[720] leading-snug text-silk [font-stretch:86%] group-hover:text-copper-bright">
                                {res.title}
                              </span>
                              {res.free && <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ok">Free</span>}
                            </span>
                            {res.note && <span className="mt-0.5 block text-[14px] leading-snug text-silk-dim">{res.note}</span>}
                            <span className="tnum mt-1 block font-mono text-[12px] text-silk-dim">
                              {[res.author, hostOf(res.url)].filter(Boolean).join(' · ')}
                            </span>
                          </span>
                          <ArrowUpRight className="mt-1 size-4 shrink-0 text-silk-dim transition-colors group-hover:text-copper-bright" aria-hidden />
                        </a>
                      ) : (
                        <div className="flex items-start gap-4 px-1 py-3.5">
                          <span className="inline-flex w-20 shrink-0 items-center gap-1.5 pt-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-copper">
                            {RES_KIND_LABEL[res.kind]}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-display text-[18px] font-[720] leading-snug [font-stretch:86%]">{res.title}</span>
                            {res.author && <span className="mt-0.5 block text-[13.5px] text-silk-dim">{res.author}</span>}
                            {res.note && <span className="mt-0.5 block text-[14px] leading-snug text-silk-dim">{res.note}</span>}
                          </span>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Phase curated study deck from guides.json */}
            {stageGuide && stageGuide.learn.length > 0 && (
              <div className="mb-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper">
                    For the phase — {ctx.phaseTitle ?? `Phase ${ctx.phaseIndex + 1}`}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-silk-dim">
                    <Clock className="size-3.5" aria-hidden />≈ {Math.round(stageGuide.hours)} h for this phase
                  </span>
                </div>
                <ol className="divide-y divide-line border-y border-line">
                  {stageGuide.learn.map((l, i) => {
                    const K = KIND_META[l.kind] ?? KIND_META.read
                    return (
                      <li key={l.url + (l.part ?? '')}>
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noreferrer"
                          className="signal-row group flex items-start gap-4 px-1 py-3.5"
                        >
                          <span className="inline-flex w-20 shrink-0 items-center gap-1.5 pt-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-copper">
                            <K.icon aria-hidden className="size-3.5" />
                            {K.label}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="text-[15.5px] font-semibold leading-snug text-silk group-hover:text-copper-bright">
                                {l.title}
                              </span>
                              {i === 0 && (
                                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-copper-bright">
                                  Start here
                                </span>
                              )}
                            </span>
                            {l.part && (
                              <span className="mt-0.5 block text-[13.5px] leading-snug text-silk-dim">
                                <span className="font-semibold text-silk">Use: </span>
                                <Rich text={l.part} />
                              </span>
                            )}
                            <span className="tnum mt-1 block text-[12px] text-silk-dim">
                              {[l.by, hostOf(l.url)].filter(Boolean).join(' · ')}
                            </span>
                          </span>
                          <ArrowUpRight aria-hidden className="mt-1 size-3.5 shrink-0 text-silk-dim group-hover:text-copper-bright" />
                        </a>
                      </li>
                    )
                  })}
                </ol>
              </div>
            )}

            {/* Verified official manuals & interactive guides matched to this skill */}
            {extraOfficialRefs.length > 0 && (
              <div>
                <h3 className="mb-3 font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper">
                  Manuals and interactive guides
                </h3>
                <ul className="divide-y divide-line border-y border-line">
                  {extraOfficialRefs.map((ref) => (
                    <li key={ref.url}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        className="signal-row group flex items-start gap-3 px-1 py-3"
                      >
                        <FileText className="mt-0.5 size-4 shrink-0 text-copper" aria-hidden />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14.5px] font-semibold leading-snug text-silk group-hover:text-copper-bright">
                            {ref.title}
                          </span>
                          {ref.note && <span className="mt-0.5 block text-[13px] leading-snug text-silk-dim">{ref.note}</span>}
                          <span className="tnum mt-1 block font-mono text-[11px] text-silk-dim">
                            {[ref.by, hostOf(ref.url)].filter(Boolean).join(' · ')}
                          </span>
                        </span>
                        <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-silk-dim group-hover:text-copper-bright" aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </details>

          {/* 3. How to complete it: ordered steps + exit checklist + pitfalls */}
          {stageGuide && (
            <details id="how-to-complete" className="open:pb-6">
              <summary className={summaryStyle}>Phase exercises and checks <span className="tnum ml-2 text-sm font-normal text-silk-dim">{exitChecked} of {stageGuide.doneWhen.length}</span></summary>
              <div className="border-y border-line">
                <div className="grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:divide-x md:divide-line">
                  <div className="py-5 md:pr-6">
                    <h3 className="flex items-center gap-2 font-display text-[19px] font-[720] [font-stretch:86%]">
                      <ListChecks className="size-4 text-copper" aria-hidden />
                      Do this, in order
                    </h3>
                    <ol className="mt-3.5 space-y-3">
                      {stageGuide.steps.map((step, i) => (
                        <li key={i} className="flex gap-3 text-[15px] leading-snug">
                          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-copper font-mono text-[11px] text-copper-bright">
                            {i + 1}
                          </span>
                          <span>
                            <Rich text={step} />
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="py-5 md:pl-6">
                    <h3 className="flex items-baseline justify-between gap-2 font-display text-[19px] font-[720] [font-stretch:86%]">
                      <span>Done when</span>
                      <span className={cn('font-mono text-[12px]', exitChecked === stageGuide.doneWhen.length ? 'text-ok' : 'text-silk-dim')}>
                        {exitChecked}/{stageGuide.doneWhen.length}
                      </span>
                    </h3>
                    <ul className="mt-3.5 space-y-3">
                      {stageGuide.doneWhen.map((crit, j) => {
                        const ck = criterionKey(`roadmap:${r.id}`, ctx.phaseIndex, j)
                        const checked = ck in done
                        return (
                          <li key={j} className="flex items-center gap-3 text-[14.5px] leading-snug">
                            <SolderPad id={ck} label={crit} className={padStyle} />
                            <span className={cn(checked && 'text-silk-dim line-through decoration-tin/60')}>
                              <Rich text={crit} />
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </div>

                {guide?.pitfalls && guide.pitfalls.length > 0 && (
                  <div className="border-t border-line bg-led/5 px-5 py-4">
                    <h3 className="flex items-center gap-2 font-display text-[16px] font-[720] [font-stretch:86%]">
                      <TriangleAlert className="size-4 text-led" aria-hidden />
                      Common traps to avoid
                    </h3>
                    <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {guide.pitfalls.slice(0, 4).map((p) => (
                        <li key={p} className="flex gap-2.5 text-[14px] leading-snug text-silk-dim">
                          <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rotate-45 border border-led" />
                          <span>
                            <Rich text={p} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </details>
          )}

          {/* 4. Study Inside Tracewise (Languages, Core Tracks, Repos) */}
          {(ctx.relatedLanguages.length > 0 || ctx.internalModules.length > 0) && (
            <details id="inside-tracewise" className="open:pb-6">
              <summary className={summaryStyle}>Related Tracewise lessons</summary>
              <div className="grid gap-3 sm:grid-cols-2">
                {ctx.internalModules.map((mod) => (
                  <Link
                    key={mod.to}
                    to={mod.to}
                    className="group flex min-h-11 flex-col gap-1 border-t border-line py-4 hover:border-copper"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
                        <Cpu className="size-3.5" aria-hidden />
                        {mod.kind}
                      </span>
                      <ArrowRight className="size-4 text-silk-dim transition-colors group-hover:text-copper-bright" aria-hidden />
                    </span>
                    <span className="font-display text-[18px] font-[720] [font-stretch:86%] group-hover:text-copper-bright">{mod.title}</span>
                    <span className="text-[14px] text-silk-dim">{mod.reason}</span>
                  </Link>
                ))}
                {ctx.relatedLanguages.map((lang) => (
                  <Link
                    key={lang.id}
                    to={`/languages/${lang.id}`}
                    className="group flex min-h-11 flex-col gap-1 border-t border-line py-4 hover:border-copper"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-copper">Language curriculum · 4 stages</span>
                      <ArrowRight className="size-4 text-silk-dim transition-colors group-hover:text-copper-bright" aria-hidden />
                    </span>
                    <span className="font-display text-[18px] font-[720] [font-stretch:86%] group-hover:text-copper-bright">{lang.name}</span>
                    <span className="text-[14px] text-silk-dim">{lang.tagline}</span>
                  </Link>
                ))}
              </div>
            </details>
          )}

          {/* 5. Verified Videos & Courses */}
          {ctx.relatedMedia.length > 0 && (
            <details id="media-heading" className="open:pb-6">
              <summary className={summaryStyle}>Videos and walkthroughs</summary>
              <ul className="grid gap-4 sm:grid-cols-2">
                {ctx.relatedMedia.map((m) => (
                  <li key={m.url}>
                    <CompactMediaCard item={m} />
                  </li>
                ))}
              </ul>
            </details>
          )}

          {/* 6. Projects to prove mastery */}
          {ctx.relatedProjects.length > 0 && (
            <details id="projects-heading" className="open:pb-6">
              <summary className={summaryStyle}>Practice projects</summary>
              <ProjectList scope={`roadmap:${r.id}`} projects={ctx.relatedProjects} />
            </details>
          )}

          {/* 6b. Recall Check, Proof-of-Work & Personal Study Notes */}
          <details id="study-tools-heading" className="open:pb-6 open:space-y-4">
            <summary className={summaryStyle}>Recall, notes and portfolio</summary>
            <RecallCheckpoint
              studyKey={`roadmap:${r.id}:${n.id}`}
              heading={`Recall check · ${n.title}`}
              cards={[
                {
                  question: `Why does "${n.title}" matter in ${r.title}, and what should you be able to do after mastering it?`,
                  answer: n.summary,
                },
                ...(n.topics.length > 0
                  ? [
                      {
                        question: `List and explain the core topics inside "${n.title}" without looking.`,
                        answer: n.topics.join(' · '),
                      },
                    ]
                  : []),
                ...(ctx.prereqNodes.length > 0
                  ? [
                      {
                        question: `Which earlier skills does "${n.title}" build directly on top of?`,
                        answer: ctx.prereqNodes.map((p) => p.title).join(', '),
                      },
                    ]
                  : []),
              ]}
            />
            <ProofOfWorkBox studyKey={`roadmap:${r.id}:${n.id}`} topicTitle={n.title} />
            <PersonalNoteBox
              studyKey={`roadmap:${r.id}:${n.id}`}
              title={`Personal notes · ${n.title}`}
              placeholder={`Commands, architecture notes, interview talking points, or pitfalls for ${n.title}…`}
            />
          </details>

          {/* 7. Matching Curated Repos & Books */}
          {(ctx.relatedRepos.length > 0 || ctx.relatedBooks.length > 0) && (
            <details className="open:pb-6">
              <summary className={summaryStyle}>Books and repositories</summary>
              <div className="grid gap-8 md:grid-cols-2">
                {ctx.relatedBooks.length > 0 && (
                  <div>
                    <SectionRule title="Recommended books" note={`${ctx.relatedBooks.length} picks`} />
                    <ul className="divide-y divide-line border-y border-line">
                      {ctx.relatedBooks.map((b) => (
                        <li key={b.id} className="py-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <Link to={`/library?book=${b.id}`} className="inline-flex min-h-11 items-center font-semibold hover:text-copper-bright">
                              {b.title}
                            </Link>
                            {b.free && <Tag className="border-ok/40 text-ok">free</Tag>}
                          </div>
                          <p className="text-[13.5px] text-silk-dim">{b.authors}</p>
                          <p className="mt-1 text-[14px] text-silk-dim">{b.why}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {ctx.relatedRepos.length > 0 && (
                  <div>
                    <SectionRule title="Related GitHub repositories" note="From Tracewise Repos" />
                    <ul className="divide-y divide-line border-y border-line">
                      {ctx.relatedRepos.map((repo) => (
                        <li key={repo.repo} className="py-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <a href={`https://github.com/${repo.repo}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold hover:text-copper-bright">
                              {repo.name}
                            </a>
                            <Link to={`/repos?q=${encodeURIComponent(repo.repo)}`} className="inline-flex min-h-11 min-w-11 items-center text-sm text-copper hover:underline">
                              Guide
                            </Link>
                          </div>
                          <p className="font-mono text-[12px] text-silk-dim">{repo.repo}</p>
                          <p className="mt-1 text-[14px] text-silk-dim">
                            <Rich text={repo.what} />
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </details>
          )}
        </div>

        {/* Right Rail: Animated Instrument, Rhythm, Certs */}
        <aside className="min-w-0 lg:col-start-2 xl:col-start-auto xl:sticky xl:top-24 xl:self-start">
          <Instrument visual={nodeVisual} title={`Live model · ${n.title}`} />

          {guide && (
            <details className="mt-5 border-t border-line open:pb-4">
              <summary className={summaryStyle}>
                <CalendarClock className="mr-2 inline size-4 text-copper" aria-hidden />
                Study schedule
              </summary>
              <p className="mt-2 text-[14.5px] leading-snug text-silk">
                <Rich text={guide.weekly} />
              </p>
              <p className="mt-2 text-[13.5px] text-silk-dim">
                <Rich text={guide.approach} />
              </p>
            </details>
          )}

          {ctx.relatedCerts.length > 0 && (
            <details className="border-t border-line open:pb-4">
              <summary className={summaryStyle}>
                <Award className="mr-2 inline size-4 text-copper" aria-hidden />
                Certifications
              </summary>
              <ul className="mt-2.5 space-y-2">
                {ctx.relatedCerts.map((c) => (
                  <li key={c.id} className="text-[14px]">
                    <Link to={`/certifications#${c.id}`} className="inline-flex min-h-11 items-center font-semibold hover:text-copper-bright">
                      {c.name}
                    </Link>
                    <span className="block text-[12.5px] text-silk-dim">
                      {c.issuer} · {c.value}
                      {c.costUSD ? ` · ${c.costUSD}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </aside>
      </div>

      <nav aria-label="Skill navigation" className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
        <Link
          to={ctx.prevNode ? `/roadmaps/${r.id}/${ctx.prevNode.id}` : `/roadmaps/${r.id}`}
          className="inline-flex min-h-11 items-center gap-2 text-sm text-silk-dim hover:text-copper-bright"
        >
          <ArrowLeft className="size-4 shrink-0 text-copper" aria-hidden />
          {ctx.prevNode ? `Previous skill — ${ctx.prevNode.title}` : r.title}
        </Link>
        {ctx.nextNode && ctx.nextNode.id !== recommendation?.id && (
          <Link
            to={`/roadmaps/${r.id}/${ctx.nextNode.id}`}
            className="inline-flex min-h-11 items-center gap-2 text-sm text-silk-dim hover:text-copper-bright"
          >
            Browse next — {ctx.nextNode.title}
          </Link>
        )}
        <Link
          to={recommendation ? `/roadmaps/${r.id}/${recommendation.id}` : `/roadmaps/${r.id}`}
          className="inline-flex min-h-11 items-center gap-3 bg-copper-bright px-4 py-3 font-semibold leading-snug text-mask hover:underline hover:underline-offset-4"
        >
          {recommendation ? `${studyingNext ? 'After this skill' : 'Next on your path'} — ${recommendation.title}` : 'Return to roadmap'}
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </Link>
      </nav>
    </div>
  )
}

const summaryStyle = 'min-h-12 cursor-pointer py-3.5 font-display text-lg font-semibold marker:text-copper hover:text-copper-bright'
const padStyle = 'size-11 [&>span:first-child]:inset-3'

function NodeChipLink({ roadmapId, node, done }: { roadmapId: string; node: RoadmapNode; done: boolean }) {
  return (
    <Link
      to={`/roadmaps/${roadmapId}/${node.id}`}
      className="flex min-h-11 items-center gap-2.5 py-2 text-sm leading-snug transition-colors hover:text-copper-bright"
    >
      <span
        aria-hidden
        className={cn(
          'size-2.5 shrink-0 rounded-full border-2',
          done ? 'border-tin bg-tin' : 'border-copper',
        )}
      />
      <span>{node.title}{done && <span className="sr-only">, complete</span>}</span>
    </Link>
  )
}

function CompactMediaCard({ item }: { item: MediaLink }) {
  const [playing, setPlaying] = useState(false)
  const id = ytId(item.url)
  const list = listId(item.url)
  const embedSrc = id
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
    : list
      ? `https://www.youtube-nocookie.com/embed/videoseries?list=${list}&autoplay=1&rel=0`
      : null

  if (item.kind === 'course' || !embedSrc) {
    return (
      <a
        href={item.url}
        target="_blank"
        rel="noreferrer"
        className="group flex h-full flex-col gap-1.5 border-t border-line py-4 hover:border-copper"
      >
        <span className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
            <GraduationCap className="size-3.5" aria-hidden />
            {item.kind}
          </span>
          <ExternalLink className="size-3.5 text-silk-dim group-hover:text-copper-bright" aria-hidden />
        </span>
        <span className="font-semibold leading-snug text-silk group-hover:text-copper-bright">{item.title}</span>
        <span className="text-[13.5px] text-silk-dim">
          {item.by} · {hostOf(item.url)}
        </span>
        <span className="mt-1 text-[14px] text-silk-dim">{item.note}</span>
        <span className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {item.level && <LevelTag level={item.level} />}
          <Tag>{item.free ? 'free' : 'paid'}</Tag>
        </span>
      </a>
    )
  }

  const thumb = id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : item.thumb
  return (
    <article className="flex h-full flex-col overflow-hidden border-t border-line">
      <div className="relative aspect-video bg-mask-sunken">
        {playing ? (
          <iframe
            src={embedSrc}
            title={item.title}
            className="absolute inset-0 size-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block size-full" aria-label={`Play ${item.title}`}>
            {thumb && <img src={thumb} alt="" loading="lazy" className="size-full object-cover opacity-90 transition-opacity group-hover:opacity-100" />}
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid size-11 place-items-center rounded-full bg-mask/80 text-copper-bright ring-1 ring-line-strong transition-transform group-hover:scale-110">
                <Play className="ml-0.5 size-5 fill-current" />
              </span>
            </span>
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 py-3.5">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-silk">{item.title}</h3>
        <p className="text-[13px] text-silk-dim">{item.by}</p>
        <p className="line-clamp-2 text-[13.5px] text-silk-dim">{item.note}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          {item.level ? <LevelTag level={item.level} /> : <span />}
          <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm text-silk-dim hover:text-copper-bright">
            YouTube <ExternalLink className="size-3" aria-hidden />
          </a>
        </div>
      </div>
    </article>
  )
}
