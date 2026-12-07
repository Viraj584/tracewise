import { ArrowUpRight, Code2, Pin } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { Tag } from '@/components/ui/tag'
import { books, byId, certifications, languageCatalog, roadmapCatalog, useRoadmap } from '@/content'
import { useGuide } from '@/content/guides'
import type { Roadmap } from '@/content/schema'
import { ExpertPath } from '@/features/curriculum/ExpertPath'
import { StageFinish, StageLearn } from '@/features/curriculum/Guide'
import { Instrument } from '@/features/curriculum/Instrument'
import { MediaShelf } from '@/features/curriculum/MediaShelf'
import { ProjectList, ResourceList } from '@/features/curriculum/Projects'
import { useProgress } from '@/lib/progress'
import { useStudyStore } from '@/lib/study-store'
import { cn } from '@/lib/utils'
import NotFound from './NotFound'
import { layoutRoadmap, NH, NW } from './roadmap-layout'

export default function RoadmapPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const r = useRoadmap(id)
  if (r === undefined) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-14 md:px-8">
        <div className="h-44 animate-pulse rounded-[8px] border border-line bg-mask-raised/40" />
        <div className="mt-8 h-96 animate-pulse rounded-[8px] border border-line bg-mask-sunken/40" />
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
  const activeNode = hover ? r.nodes.find((n) => n.id === hover) : undefined
  const phaseProgress = (nodes: string[]) => (nodes.length ? nodes.filter((nid) => `roadmap:${r.id}:${nid}` in done).length / nodes.length : 0)

  const phaseForNode = (nid: string) => {
    if (!guide?.phases) return null
    const idx = guide.phases.findIndex((p) => p.nodes.includes(nid))
    return idx >= 0 ? { index: idx, title: guide.phases[idx].title, links: guide.stages[idx]?.learn.length ?? 0 } : null
  }
  const activePhase = activeNode ? phaseForNode(activeNode.id) : null
  const activeResCount = activeNode ? (activeNode.resources?.length ?? 0) + (activePhase?.links ?? 0) : 0
  const reqLangIds = useMemo(() => roadmapCatalog.find((x) => x.id === r.id)?.requiredLanguages ?? [], [r.id])
  const reqLangs = useMemo(
    () =>
      reqLangIds
        .map((lid) => languageCatalog.find((l) => l.id === lid))
        .filter((l): l is (typeof languageCatalog)[number] => Boolean(l)),
    [reqLangIds],
  )

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <header className="grid items-start gap-8 pb-6 pt-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <Link to="/roadmaps" className="text-sm text-silk-dim hover:text-copper-bright">
            Roadmaps
          </Link>
          <h1 className="mt-1 text-[clamp(2.6rem,6vw,4.6rem)] font-[790] leading-[0.95] tracking-[-0.03em] [font-stretch:76%]">
            {r.title}
          </h1>
          <p className="mt-3 max-w-[60ch] text-[18px] text-silk-dim">{r.summary}</p>
          <p className="mt-3 text-[15px]">
            <span className="text-silk-dim">Where it leads: </span>
            {r.outcome}
          </p>
          <p className="mt-1 text-[15px] text-silk-dim">
            {r.nodes.filter((n) => `roadmap:${r.id}:${n.id}` in done).length} of {r.nodes.length} nodes soldered. Click any chip to open its full study guide, resources &amp; steps.
          </p>

          {reqLangs.length > 0 && (
            <div className="mt-4 rounded-[6px] border border-line bg-mask-raised/55 p-3.5">
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
                <Code2 className="size-3.5" aria-hidden /> Required programming languages · Start here
              </p>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {reqLangs.map((lang, idx) => {
                  const completed = Object.keys(done).filter((k) => k.startsWith(`lang:${lang.id}:`)).length
                  return (
                    <li key={lang.id}>
                      <Link
                        to={`/languages/${lang.id}`}
                        className={cn(
                          'group inline-flex items-center gap-2 rounded-[4px] border px-2.5 py-1.5 font-mono text-[12px] transition-colors',
                          idx === 0
                            ? 'border-copper/70 bg-copper/15 font-semibold text-copper-bright hover:border-copper-bright hover:bg-copper/25'
                            : 'border-line bg-mask-sunken/70 text-silk hover:border-copper/60 hover:text-copper-bright',
                        )}
                      >
                        <span>{lang.name}</span>
                        {idx === 0 && (
                          <span className="rounded-[2px] bg-copper px-1 py-0.2 text-[9.5px] font-bold uppercase text-mask">
                            Primary
                          </span>
                        )}
                        <span className="text-[11px] text-silk-dim tabular-nums">
                          {completed}/{lang.lessonCount}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setGoal({ roadmapId: isPinned ? null : r.id })}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 font-mono text-[12px] transition-colors',
                isPinned
                  ? 'border-copper bg-copper font-semibold text-mask hover:bg-copper-bright'
                  : 'border-line-strong bg-mask-sunken text-silk hover:border-copper hover:text-copper-bright',
              )}
            >
              <Pin className="size-3.5" aria-hidden />
              {isPinned ? 'Pinned to Home Study Planner' : 'Pin this roadmap to Home'}
            </button>
            <span className="font-mono text-[12px] text-silk-dim">
              {r.nodes.length} skills · {r.projects.length} projects · {certs.length} certifications
            </span>
          </div>
        </div>
        <Instrument visual={r.visual} title={`${r.title} · full path`} compact />
      </header>

      {/* Live Signal Probe telemetry bar above the PCB (fixed min-height so hover never shifts the board) */}
      <div
        aria-live="polite"
        className="mb-3 flex min-h-[42px] flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-[5px] border border-line bg-mask-sunken/75 px-4 py-2 font-mono text-[12px]"
      >
        {activeNode ? (
          <>
            <span className="flex flex-wrap items-center gap-2 text-silk">
              <span className="rounded-[2px] bg-copper px-1.5 py-0.5 text-[10.5px] font-bold uppercase text-mask">{activeNode.level}</span>
              <span className="font-semibold text-copper-bright">{activeNode.title}</span>
              <span className="text-silk-dim">
                · {activeNode.topics.length} sub-topics · {activeResCount} study resources
              </span>
            </span>
            <span className="text-copper-bright">Click chip to open full study page →</span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-2 text-silk-dim">
              <span className="size-1.5 rounded-full bg-copper" aria-hidden />
              PCB ROUTE · Hover a skill chip to trace dependencies. Click any chip to open all resources &amp; completion steps.
            </span>
            <span className="hidden text-silk-dim sm:inline">{r.nodes.length} wired skills</span>
          </>
        )}
      </div>

      {/* desktop: routed PCB graph */}
      <div className="relative hidden overflow-x-auto rounded-[6px] border border-line bg-mask-sunken md:block">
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
                  style={{ transition: 'opacity .2s, stroke .2s' }}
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
                  'group absolute flex items-center gap-2.5 rounded-[3px] border px-3 pr-5 text-left text-[13.5px] leading-snug transition-colors',
                  'bg-chip text-chip-ink hover:border-copper-bright hover:shadow-[0_0_16px_-6px_var(--copper-glow)]',
                  isDone ? 'border-tin/55' : 'border-chip-edge',
                  n.optional && 'border-dashed',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'size-3.5 shrink-0 rounded-full border-2',
                    isDone ? 'border-transparent bg-[radial-gradient(circle_at_35%_30%,#fff_0,var(--tin)_45%,#6f7a76_100%)]' : 'border-copper',
                  )}
                />
                <span className="line-clamp-2 flex-1">{n.title}</span>
                <ArrowUpRight className="absolute right-1.5 top-1.5 size-3.5 text-silk-dim opacity-0 transition-opacity group-hover:text-copper-bright group-hover:opacity-100" aria-hidden />
              </Link>
            )
          })}
        </div>
      </div>

      {/* mobile: ordered layers */}
      <ol className="space-y-6 md:hidden">
        {cols.map((c, i) => (
          <li key={i}>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-copper">Step {i + 1}</p>
            <ul className="mt-1.5 space-y-1.5">
              {c.map((nid) => r.nodes.find((x) => x.id === nid)!).map((n) => {
                const isDone = `roadmap:${r.id}:${n.id}` in done
                return (
                  <li key={n.id}>
                    <Link
                      to={`/roadmaps/${r.id}/${n.id}`}
                      className={cn(
                        'flex w-full items-center justify-between gap-2.5 rounded-[3px] border bg-chip px-3 py-2.5 text-left text-chip-ink transition-colors hover:border-copper-bright',
                        isDone ? 'border-tin/55' : 'border-chip-edge',
                        n.optional && 'border-dashed',
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          aria-hidden
                          className={cn(
                            'size-3 shrink-0 rounded-full border-2',
                            isDone ? 'border-transparent bg-[radial-gradient(circle_at_35%_30%,#fff_0,var(--tin)_45%,#6f7a76_100%)]' : 'border-copper',
                          )}
                        />
                        <span>{n.title}</span>
                      </span>
                      <ArrowUpRight className="size-4 shrink-0 text-silk-dim" aria-hidden />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ol>

      {guide?.phases && (
        <section className="mt-16 border-t border-line-strong pt-10" aria-label="How to complete this roadmap">
          <ExpertPath
            guide={guide}
            scope={`roadmap:${r.id}`}
            stages={guide.phases.map((p, i) => ({ title: p.title, href: `#phase-${i}`, progress: phaseProgress(p.nodes) }))}
          >
            <section>
              <h2 className="text-3xl font-[720] [font-stretch:84%]">Phase by phase</h2>
              <div className="mt-6 space-y-12">
                {guide.phases.map((p, i) => (
                  <div key={i} id={`phase-${i}`} className="scroll-mt-28">
                    <p className="text-sm text-silk-dim">
                      Phase {i + 1} of {guide.phases!.length}
                    </p>
                    <h3 className="mt-1 text-[clamp(1.4rem,2.6vw,1.9rem)] font-[720] [font-stretch:85%]">{p.title}</h3>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {p.nodes.map((nid) => {
                        const n = r.nodes.find((x) => x.id === nid)
                        if (!n) return null
                        const isDone = `roadmap:${r.id}:${nid}` in done
                        return (
                          <li key={nid}>
                            <Link
                              to={`/roadmaps/${r.id}/${nid}`}
                              className={cn(
                                'inline-flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1 text-[14px] transition-colors hover:border-copper',
                                isDone ? 'border-tin/60 text-silk-dim line-through decoration-tin/60' : 'border-chip-edge bg-chip text-chip-ink',
                              )}
                            >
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
        </section>
      )}

      <section className="mt-14">
        <h2 className="text-3xl font-[720] [font-stretch:84%]">Projects</h2>
        <div className="mt-4">
          <ProjectList scope={`roadmap:${r.id}`} projects={r.projects} />
        </div>
      </section>
      <div className="mt-14">
        <MediaShelf mediaKey={`roadmap:${r.id}`} />
      </div>
      <div className="mt-14 grid gap-12 lg:grid-cols-2">
        {certs.length > 0 && (
          <section>
            <h2 className="text-3xl font-[720] [font-stretch:84%]">Certifications</h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {certs.map((c) => (
                <li key={c!.id} className="py-3">
                  <Link to={`/certifications#${c!.id}`} className="font-semibold hover:text-copper-bright">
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
            <h2 className="text-3xl font-[720] [font-stretch:84%]">Books</h2>
            <ResourceList items={bks.map((b) => ({ title: b!.title, author: b!.authors, kind: 'book' as const, note: b!.why, url: b!.url, free: b!.free }))} />
          </section>
        )}
      </div>
    </div>
  )
}
