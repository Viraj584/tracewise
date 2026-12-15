import { ArrowRight, ArrowUpRight, Pin } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router'
import { LevelTag, Tag } from '@/components/ui/tag'
import { books, byId, certifications, languageCatalog, roadmapCatalog, useRoadmap } from '@/content'
import { useGuide } from '@/content/guides'
import { mediaFor } from '@/content/media'
import type { Roadmap } from '@/content/schema'
import { ExpertPath } from '@/features/curriculum/ExpertPath'
import { StageFinish, StageLearn } from '@/features/curriculum/Guide'
import { Instrument } from '@/features/curriculum/Instrument'
import { MediaShelf } from '@/features/curriculum/MediaShelf'
import { ProjectList, ResourceList } from '@/features/curriculum/Projects'
import { DatumRule, LithoFiducial, WaferCornerWatermark } from '@/features/igloo/SiliconDecor'
import { DomainPractice } from '@/features/paths/DomainPractice'
import { LevelPicker } from '@/features/paths/LevelPicker'
import { usePathLevel } from '@/features/paths/level'
import { planSteps } from '@/features/paths/planner'
import { useProgress } from '@/lib/progress'
import { useStudyStore } from '@/lib/study-store'
import { cn } from '@/lib/utils'
import NotFound from './NotFound'
import { layoutRoadmap, NH, NW } from './roadmap-layout'
import { SprintWeekTracker } from '@/features/roadmaps/SprintWeekTracker'

export default function RoadmapPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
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
  const legacyNode = params.get('node')
  if (legacyNode && r.nodes.some((n) => n.id === legacyNode)) {
    return <Navigate to={`/roadmaps/${r.id}/${legacyNode}`} replace />
  }
  return <RoadmapView key={r.id} r={r} />
}

function RoadmapView({ r }: { r: Roadmap }) {
  const done = useProgress((s) => s.done)
  const pinnedId = useStudyStore((s) => s.goal.roadmapId)
  const setGoal = useStudyStore((s) => s.setGoal)
  const isPinned = pinnedId === r.id
  const { pos, width, height, layers: cols, edges } = useMemo(() => layoutRoadmap(r), [r])
  const [hover, setHover] = useState<string | null>(null)
  const certs = r.certifications.map((c) => byId(certifications, c)).filter(Boolean)
  const bks = r.books.map((b) => byId(books, b)).filter(Boolean)
  const guide = useGuide(`roadmap:${r.id}`)
  const [level, setLevel] = usePathLevel(r.id)
  const roadmap = roadmapCatalog.find((item) => item.id === r.id)
  const plan = roadmap && planSteps(roadmap, level, done)
  const { hash } = useLocation()

  // A phase or project may arrive after the router has tried its initial hash scroll.
  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash.slice(1).replace(/%3A/gi, ':'))
    const panel = target?.closest('details')
    if (panel) panel.open = true
    target?.scrollIntoView({ block: 'start' })
  }, [hash, guide])

  const doneCount = r.nodes.filter((n) => `roadmap:${r.id}:${n.id}` in done).length
  const activeNode = hover ? r.nodes.find((n) => n.id === hover) : undefined
  const phaseProgress = (nodes: string[]) => (nodes.length ? nodes.filter((nid) => `roadmap:${r.id}:${nid}` in done).length / nodes.length : 0)

  const phaseForNode = (nid: string) => {
    if (!guide?.phases) return null
    const idx = guide.phases.findIndex((p) => p.nodes.includes(nid))
    return idx >= 0 ? { index: idx, title: guide.phases[idx].title, links: guide.stages[idx]?.learn.length ?? 0 } : null
  }
  const activePhase = activeNode ? phaseForNode(activeNode.id) : null
  const activeResCount = activeNode ? (activeNode.resources?.length ?? 0) + (activePhase?.links ?? 0) : 0
  const reqLangs = (roadmap?.requiredLanguages ?? [])
    .map((lid) => languageCatalog.find((l) => l.id === lid))
    .filter((l): l is (typeof languageCatalog)[number] => Boolean(l))

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 [overflow-wrap:anywhere] md:px-8 [&_[id]]:scroll-mt-24">
      <header className="relative grid items-center gap-6 pb-6 pt-5 lg:grid-cols-[minmax(0,1fr)_350px]">
        <WaferCornerWatermark className="pointer-events-none absolute right-0 top-2 hidden h-24 w-44 opacity-55 lg:block" />
        <div className="relative min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2.5">
            <LithoFiducial code={`ROUTE // ${r.id.toUpperCase()}`} />
            <span aria-hidden className="font-mono text-[11px] text-line-strong">/</span>
            <Link to="/roadmaps" className="inline-flex min-h-11 items-center text-sm text-silk-dim hover:text-copper-bright">
              Roadmaps
            </Link>
          </div>
          <h1 className="mt-1 text-balance text-[clamp(2rem,5vw,4rem)] font-[740] leading-[1.04] [overflow-wrap:anywhere] tracking-[-0.03em] [font-stretch:76%]">
            {r.title}
          </h1>
          <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-silk-dim">{r.summary}</p>

          {plan && (
            <section className="mt-6 border-t border-line pt-4" aria-label="Your study path">
              <LevelPicker level={level} onChange={setLevel} />
              <div aria-live="polite" className="mt-4">
                <p className="tnum text-sm text-silk-dim">
                  {plan.completed} of {plan.total} skills complete on this path
                </p>
                {plan.next ? (
                  <Link
                    className="group mt-2 inline-flex min-h-12 items-center gap-4 bg-copper-bright px-4 py-3 font-semibold leading-snug text-mask hover:underline hover:underline-offset-4"
                    to={`/roadmaps/${r.id}/${plan.next.id}`}
                  >
                    {plan.completed ? 'Continue with' : 'Start with'} {plan.next.title}
                    <ArrowRight aria-hidden className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                  </Link>
                ) : (
                  <p className="py-3 font-semibold text-ok">Path complete. Try a project below.</p>
                )}
              </div>
              {plan.prior.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-x-4 text-sm text-silk-dim">
                  Review if needed
                  {plan.prior.map((node) => (
                    <Link key={node.id} className="inline-flex min-h-11 items-center text-copper-bright hover:underline" to={`/roadmaps/${r.id}/${node.id}`}>
                      {node.title}
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-6 text-sm">
            <button
              type="button"
              onClick={() => setGoal({ roadmapId: isPinned ? null : r.id })}
              aria-pressed={isPinned}
              className={cn('inline-flex min-h-11 items-center gap-2 hover:text-copper-bright', isPinned ? 'text-copper' : 'text-silk-dim')}
            >
              <Pin className="size-4" aria-hidden />
              {isPinned ? 'Pinned to home' : 'Pin to home'}
            </button>
            <a
              href="#skill-map"
              className="inline-flex min-h-11 items-center text-silk-dim hover:text-copper-bright"
              onClick={() => {
                const map = document.getElementById('skill-map')
                if (map instanceof HTMLDetailsElement) map.open = true
              }}
            >
              View all {r.nodes.length} skills
            </a>
            {guide?.phases && (
              <a
                href="#study-guide"
                className="inline-flex min-h-11 items-center text-copper-bright hover:underline"
                onClick={() => {
                  const el = document.getElementById('study-guide')
                  if (el instanceof HTMLDetailsElement) el.open = true
                }}
              >
                Courses &amp; study order
              </a>
            )}
          </div>
        </div>
        <Instrument visual={r.visual} title={r.title} compact />
      </header>

      <DomainPractice domain={r.id} level={level} />

      {(r.id === 'cpp-dsa-rust-games' || r.id === 'genai-langchain-mastery') && <SprintWeekTracker roadmap={r} />}

      <div className="mt-8 divide-y divide-line border-y border-line">
        <details>
          <summary className={summaryStyle}>Career outcome and languages</summary>
          <p className="mb-2 text-silk-dim">{r.outcome}</p>
          {reqLangs.length > 0 && (
            <div className="pb-3">
              <ul className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[12px]">
                {reqLangs.map((lang, idx) => {
                  const completed = Object.keys(done).filter((k) => k.startsWith(`lang:${lang.id}:`)).length
                  return (
                    <li key={lang.id} className="flex items-center gap-3">
                      {idx > 0 && <span aria-hidden className="h-3.5 w-px bg-line" />}
                      <Link
                        to={`/languages/${lang.id}`}
                        className={cn(
                          'group inline-flex min-h-11 items-center gap-2 transition-colors',
                          idx === 0 ? 'font-semibold text-copper-bright hover:text-copper' : 'text-silk hover:text-copper-bright',
                        )}
                      >
                        <span>{lang.name}</span>
                        {idx === 0 && (
                          <span className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-copper">
                            Primary
                          </span>
                        )}
                        <span className="tnum text-[11px] text-silk-dim">
                          {completed}/{lang.lessonCount}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </details>

        <details id="skill-map" className="scroll-mt-24">
          <summary className={summaryStyle}>
            Skill map
            <span className="tnum ml-3 text-sm font-normal text-silk-dim">{doneCount} of {r.nodes.length} complete</span>
          </summary>
          {/* Reserve room for the focused skill without shifting the board. */}
          <div
            aria-live="polite"
            className="mb-3 hidden min-h-16 items-center border-y border-line px-1 py-2 text-sm md:flex"
          >
            {activeNode ? (
              <span className="flex flex-wrap items-center gap-2 text-silk">
                <LevelTag level={activeNode.level} />
                <span className="font-semibold text-copper-bright">{activeNode.title}</span>
                <span className="tnum text-silk-dim">
                  {activeNode.topics.length} topics, {activeResCount} resources
                </span>
              </span>
            ) : (
              <span className="flex items-center gap-2 text-silk-dim">
                <span className="size-1.5 rounded-full bg-copper" aria-hidden />
                Focus a skill to trace its prerequisites. Select it to open the lesson.
              </span>
            )}
          </div>

          {/* desktop: routed PCB graph on an open datum band */}
          <div
            className="relative hidden overflow-x-auto border-y border-line py-6 md:block"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--etch) 1px, transparent 1px), linear-gradient(to bottom, var(--etch) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            <div className="relative mx-auto" style={{ width, height }}>
              <svg width={width} height={height} className="pointer-events-none absolute inset-0" aria-hidden>
                {edges.map((e) => {
                  const hot = hover !== null && (e.from === hover || e.to === hover)
                  const lit = `roadmap:${r.id}:${e.from}` in done
                  return (
                    <path
                      key={`${e.from}-${e.to}`}
                      d={e.d}
                      fill="none"
                      stroke={hot ? 'var(--copper-bright)' : 'var(--copper)'}
                      strokeWidth={hot ? 3 : 2}
                      strokeDasharray={e.optional ? '6 6' : undefined}
                      opacity={hover ? (hot ? 1 : 0.18) : lit ? 0.95 : 0.55}
                      strokeLinejoin="round"
                      className="motion-safe:transition-[opacity,stroke]"
                    />
                  )
                })}
                {hover &&
                  edges
                    .filter((e) => e.from === hover || e.to === hover)
                    .map((e) => <path key={`p-${e.from}-${e.to}`} d={e.d} fill="none" stroke="var(--copper-bright)" strokeWidth="3" className="tw-pulse" />)}
              </svg>
              {r.nodes.map((n) => {
                const p = pos.get(n.id)!
                const isDone = `roadmap:${r.id}:${n.id}` in done
                return (
                  <Link
                    key={n.id}
                    to={`/roadmaps/${r.id}/${n.id}`}
                    onMouseEnter={() => setHover(n.id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(n.id)}
                    onBlur={() => setHover(null)}
                    style={{ left: p.x, top: p.y, width: NW, height: NH }}
                    className={cn(
                      'group absolute flex items-center gap-2.5 border px-3 pr-5 text-left text-[13.5px] leading-snug transition-colors hover:z-10 focus-visible:z-10',
                      'bg-chip text-chip-ink hover:border-copper-bright',
                      isDone ? 'border-l-2 border-l-tin border-tin/55' : 'border-chip-edge',
                      n.optional && 'border-dashed',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'size-3.5 shrink-0 rounded-full border-2',
                        isDone ? 'border-tin bg-tin' : 'border-copper',
                      )}
                    />
                    <span className="line-clamp-2 flex-1">
                      {n.title}
                      {isDone && <span className="sr-only">, complete</span>}
                      {n.optional && <span className="sr-only">, optional</span>}
                    </span>
                    <ArrowUpRight className="absolute right-1.5 top-1.5 size-3.5 text-silk-dim opacity-0 transition-opacity group-hover:text-copper-bright group-hover:opacity-100" aria-hidden />
                  </Link>
                )
              })}
            </div>
          </div>

          {/* mobile: ordered layers — hairline ledger rows, no boxed chips */}
          <ol className="space-y-8 pb-6 md:hidden">
            {cols.map((c, i) => (
              <li key={i}>
                <p className="font-mono text-xs uppercase tracking-[0.08em] text-copper">
                  Step <span className="tnum">{String(i + 1).padStart(2, '0')}</span>
                </p>
                <ul className="mt-2 border-t border-line">
                  {c.map((nid) => r.nodes.find((x) => x.id === nid)!).map((n) => {
                    const isDone = `roadmap:${r.id}:${n.id}` in done
                    return (
                      <li key={n.id} className="border-b border-line">
                        <Link
                          to={`/roadmaps/${r.id}/${n.id}`}
                          className={cn(
                            'group flex min-h-11 w-full items-center justify-between gap-2.5 border-l-2 py-3 pl-3 pr-1 text-left transition-colors hover:bg-mask-raised/45',
                            isDone ? 'border-l-tin' : 'border-l-transparent hover:border-l-copper',
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              aria-hidden
                              className={cn(
                                'size-3 shrink-0 rounded-full border-2',
                                isDone ? 'border-tin bg-tin' : 'border-copper',
                              )}
                            />
                            <span className={cn(isDone && 'text-silk-dim')}>{n.title}{isDone && <span className="sr-only">, complete</span>}</span>
                            {n.optional && (
                              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-silk-dim">optional</span>
                            )}
                          </span>
                          <ArrowUpRight className="size-4 shrink-0 text-silk-dim transition-colors group-hover:text-copper-bright" aria-hidden />
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </details>

        {guide?.phases && (
          <details id="study-guide" className="scroll-mt-24 open:pb-8">
            <summary className={summaryStyle}>Study guide by phase</summary>
            <ExpertPath
              guide={guide}
              scope={`roadmap:${r.id}`}
              stages={guide.phases.map((p, i) => ({ title: p.title, href: `#phase-${i}`, progress: phaseProgress(p.nodes) }))}
            >
              <section>
                <LithoFiducial code={`PHASE // ${String(guide.phases.length).padStart(2, '0')} PHASES`} className="mb-2" />
                <h2 className="text-3xl font-[720] [font-stretch:84%]">Phase by phase</h2>
                <DatumRule accentWidth="28%" className="mt-4" />
                <div className="mt-8 space-y-12">
                  {guide.phases.map((p, i) => (
                    <div key={i} id={`phase-${i}`} className="scroll-mt-28">
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">
                        Phase{' '}
                        <span className="tnum">
                          {String(i + 1).padStart(2, '0')} / {String(guide.phases!.length).padStart(2, '0')}
                        </span>
                      </p>
                      <h3 className="mt-1 text-[clamp(1.4rem,2.6vw,1.9rem)] font-[720] [font-stretch:85%]">{p.title}</h3>
                      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                        {p.nodes.map((nid, ni) => {
                          const n = r.nodes.find((x) => x.id === nid)
                          if (!n) return null
                          const isDone = `roadmap:${r.id}:${nid}` in done
                          return (
                            <li key={nid}>
                              <Link
                                to={`/roadmaps/${r.id}/${nid}`}
                                className={cn(
                                  'inline-flex min-h-11 items-center gap-1.5 border-b border-transparent py-1 text-[14px] transition-colors hover:border-copper hover:text-copper-bright',
                                  isDone && 'text-silk-dim line-through decoration-tin/60',
                                )}
                              >
                                <span className="tnum font-mono text-[11px] text-silk-dim">{String(ni + 1).padStart(2, '0')}</span>
                                <span>{n.title}</span>
                                <ArrowUpRight className="size-3 text-copper" aria-hidden />
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                      {guide.stages[i] && <StageLearn g={guide.stages[i]} />}
                      {guide.stages[i] && <StageFinish g={guide.stages[i]} scope={`roadmap:${r.id}`} stage={i} pitfalls={guide.pitfalls} />}
                    </div>
                  ))}
                </div>
              </section>
            </ExpertPath>
          </details>
        )}

        {r.projects.length > 0 && (
          <details>
            <summary className={summaryStyle}>Projects ({r.projects.length})</summary>
            <ProjectList scope={`roadmap:${r.id}`} projects={r.projects} />
          </details>
        )}
        {mediaFor(`roadmap:${r.id}`).length > 0 && (
          <details className="open:pb-8">
            <summary className={summaryStyle}>Videos and courses</summary>
            <MediaShelf mediaKey={`roadmap:${r.id}`} />
          </details>
        )}
        {(certs.length > 0 || bks.length > 0) && (
          <details className="open:pb-8">
            <summary className={summaryStyle}>Books and certifications</summary>
            <div className="grid gap-12 lg:grid-cols-2">
              {certs.length > 0 && (
                <section>
                  <SectionHead code="CERT // CREDENTIALS" count={certs.length} title="Certifications" />
                  <ul className="mt-4 divide-y divide-line border-y border-line">
                    {certs.map((c) => (
                      <li key={c!.id} className="py-3">
                        <Link to={`/certifications#${c!.id}`} className="inline-flex min-h-11 items-center font-semibold hover:text-copper-bright">
                          {c!.name}
                        </Link>
                        <span className="text-silk-dim">, {c!.issuer}</span>
                        <span className="ml-2">
                          <Tag>{c!.value}</Tag>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {bks.length > 0 && (
                <section>
                  <SectionHead code="REF // BOOKS" count={bks.length} title="Books" />
                  <ResourceList items={bks.map((b) => ({ title: b!.title, author: b!.authors, kind: 'book' as const, note: b!.why, url: b!.url, free: b!.free }))} />
                </section>
              )}
            </div>
          </details>
        )}
      </div>
    </div>
  )
}

const summaryStyle = 'min-h-14 cursor-pointer py-4 font-display text-xl font-semibold marker:text-copper hover:text-copper-bright'

/** Zero-box section head: litho fiducial index, tabular count, display title, datum rule. */
function SectionHead({ code, count, title }: { code: string; count: number; title: string }) {
  return (
    <div className="mb-5">
      <div className="mb-1.5 flex items-center justify-between gap-4">
        <LithoFiducial code={code} />
        <span className="tnum font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">{count}</span>
      </div>
      <h2 className="text-3xl font-[720] [font-stretch:84%]">{title}</h2>
      <DatumRule accentWidth="22%" className="mt-3" />
    </div>
  )
}
