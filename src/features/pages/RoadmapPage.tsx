import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { SolderPad } from '@/components/ui/solder-pad'
import { LevelTag, Tag } from '@/components/ui/tag'
import { books, byId, certifications, languages, roadmaps } from '@/content'
import type { Roadmap, RoadmapNode } from '@/content/schema'
import { ProjectList, ResourceList } from '@/features/curriculum/Projects'
import { MediaShelf } from '@/features/curriculum/MediaShelf'
import { Instrument } from '@/features/curriculum/Instrument'
import { ExpertPath } from '@/features/curriculum/ExpertPath'
import { StageFinish, StageLearn } from '@/features/curriculum/Guide'
import { visualForNode } from '@/features/curriculum/stage-visuals'
import { useGuide } from '@/content/guides'
import { layoutRoadmap, NH, NW } from './roadmap-layout'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { DatumRule, LithoFiducial, WaferCornerWatermark } from '@/features/igloo/SiliconDecor'
import NotFound from './NotFound'

export default function RoadmapPage() {
  const { id } = useParams()
  const r = byId(roadmaps, id)
  if (!r) return <NotFound what="roadmap" />
  return <RoadmapView key={r.id} r={r} />
}

function RoadmapView({ r }: { r: Roadmap }) {
  const [params, setParams] = useSearchParams()
  const selected = r.nodes.find((n) => n.id === params.get('node'))
  const done = useProgress((s) => s.done)
  const { pos, width, height, layers: cols, edges } = useMemo(() => layoutRoadmap(r), [r])
  const [hover, setHover] = useState<string | null>(null)
  const focus = hover ?? selected?.id ?? null
  const select = (nid: string | null) => setParams(nid ? { node: nid } : {}, { replace: true })
  const certs = r.certifications.map((c) => byId(certifications, c)).filter(Boolean)
  const bks = r.books.map((b) => byId(books, b)).filter(Boolean)
  const guide = useGuide(`roadmap:${r.id}`)
  const activeNode = focus ? r.nodes.find((n) => n.id === focus) : undefined
  const activeVisual = activeNode ? visualForNode(r.visual, activeNode) : r.visual
  const activeTitle = activeNode ? `Node · ${activeNode.title}` : `${r.title} · full path`
  const phaseProgress = (nodes: string[]) => (nodes.length ? nodes.filter((nid) => `roadmap:${r.id}:${nid}` in done).length / nodes.length : 0)

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <header className="relative grid gap-8 border-y border-line py-7 lg:grid-cols-[minmax(0,1fr)_380px]">
        <WaferCornerWatermark className="pointer-events-none absolute right-0 top-2 hidden h-24 w-44 opacity-55 lg:block" />
        <div className="relative">
          <div className="mb-3 flex items-center gap-2.5">
            <LithoFiducial code="DIE-MAP" />
            <span aria-hidden className="font-mono text-[11px] text-line-strong">/</span>
            <Link to="/roadmaps" className="font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim hover:text-copper-bright">Roadmaps</Link>
          </div>
          <h1 className="mt-1 text-[clamp(2.6rem,6vw,4.6rem)] font-[790] leading-[0.95] tracking-[-0.03em] [font-stretch:76%]">{r.title}</h1>
          <p className="mt-3 max-w-[60ch] text-[18px] text-silk-dim">{r.summary}</p>
          <p className="mt-3 text-[15px]">
            <span className="text-silk-dim">Where it leads: </span>
            {r.outcome}
          </p>
          <p className="mt-1 text-[15px] text-silk-dim tabular-nums">
            {r.nodes.filter((n) => `roadmap:${r.id}:${n.id}` in done).length} of {r.nodes.length} nodes soldered. Select a node to study it.
          </p>
        </div>
        <Instrument visual={activeVisual} title={activeTitle} compact />
        <DatumRule className="lg:col-span-2" accentWidth="36%" />
      </header>

      {/* desktop: routed graph */}
      <div className="relative hidden overflow-x-auto border-y border-line py-4 md:block">
        <div className="relative mx-auto" style={{ width, height }}>
          <svg width={width} height={height} className="absolute inset-0" aria-hidden>
            {edges.map((e) => {
              const hot = focus !== null && (e.from === focus || e.to === focus)
              const lit = `roadmap:${r.id}:${e.from}` in done
              return (
                <path
                  key={`${e.from}-${e.to}`}
                  d={e.d}
                  fill="none"
                  stroke={hot ? 'var(--copper-bright)' : 'var(--copper)'}
                  strokeWidth={hot ? 3 : 2}
                  strokeDasharray={e.optional ? '6 6' : undefined}
                  opacity={focus ? (hot ? 1 : 0.18) : lit ? 0.95 : 0.55}
                  strokeLinejoin="round"
                  style={{ transition: 'opacity .2s, stroke .2s' }}
                />
              )
            })}
            {focus &&
              edges
                .filter((e) => e.from === focus || e.to === focus)
                .map((e) => <path key={`p-${e.from}-${e.to}`} d={e.d} fill="none" stroke="var(--copper-bright)" strokeWidth="3" className="tw-pulse" />)}
          </svg>
          {r.nodes.map((n) => {
            const p = pos.get(n.id)!
            const isDone = `roadmap:${r.id}:${n.id}` in done
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => select(n.id)}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover(null)}
                aria-pressed={selected?.id === n.id}
                style={{ left: p.x, top: p.y, width: NW, height: NH }}
                className={cn(
                  'absolute flex items-center gap-2.5 border-b-2 border-transparent px-3 text-left text-[14.5px] leading-tight text-silk transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper',
                  selected?.id === n.id && 'border-copper-bright text-copper-bright',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'size-3.5 shrink-0 rounded-full border-2',
                    isDone ? 'border-transparent bg-tin' : 'border-copper',
                  )}
                />
                <span className="line-clamp-2">
                  {n.title}
                  {n.optional && <span className="text-[12px] text-silk-dim"> (optional)</span>}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* mobile: ordered layers */}
      <ol className="divide-y divide-line border-y border-line md:hidden">
        {cols.map((c, i) => (
          <li key={i} className="py-4">
            <p className="text-sm text-silk-dim tabular-nums">Step {i + 1}</p>
            <ul className="mt-1 divide-y divide-line">
              {c.map((nid) => r.nodes.find((x) => x.id === nid)!).map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => select(n.id)}
                    aria-pressed={selected?.id === n.id}
                    className={cn(
                      'min-h-11 w-full border-b-2 border-transparent px-2 py-3 text-left text-silk transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper',
                      selected?.id === n.id && 'border-copper-bright text-copper-bright',
                    )}
                  >
                    {n.title}{n.optional && <span className="text-[12px] text-silk-dim"> (optional)</span>}
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <AnimatePresence>
        {selected && <NodePanel key={selected.id} r={r} n={selected} onClose={() => select(null)} />}
      </AnimatePresence>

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
                    <p className="text-sm text-silk-dim">Phase {i + 1} of {guide.phases!.length}</p>
                    <h3 className="mt-1 text-[clamp(1.4rem,2.6vw,1.9rem)] font-[720] [font-stretch:85%]">{p.title}</h3>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {p.nodes.map((nid) => {
                        const n = r.nodes.find((x) => x.id === nid)
                        if (!n) return null
                        const isDone = `roadmap:${r.id}:${nid}` in done
                        return (
                          <li key={nid}>
                            <button
                              type="button"
                              onClick={() => select(nid)}
                              className={cn(
                                'border-b-2 border-transparent px-1 py-1 text-[14px] transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper',
                                selected?.id === nid && 'border-copper-bright text-copper-bright',
                                isDone && 'text-silk-dim line-through decoration-tin/60',
                              )}
                            >
                              {n.title}
                            </button>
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
                  <Link to={`/certifications#${c!.id}`} className="font-semibold hover:text-copper-bright">{c!.name}</Link>
                  <span className="text-silk-dim">, {c!.issuer}</span>
                  <span className="ml-2"><Tag>{c!.value}</Tag></span>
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

function NodePanel({ r, n, onClose }: { r: Roadmap; n: RoadmapNode; onClose: () => void }) {
  return (
    <motion.aside
      role="dialog"
      aria-label={n.title}
      initial={{ x: 40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 40, opacity: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 bottom-0 z-40 max-h-[70vh] overflow-y-auto border-t border-line-strong bg-mask-raised p-6 md:inset-y-0 md:left-auto md:right-0 md:top-14 md:max-h-none md:w-[440px] md:border-l md:border-t-0"
    >
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-[4px] text-silk-dim hover:text-silk">
        <X className="size-4" />
      </button>
      <div className="flex items-center gap-2">
        <LevelTag level={n.level} />
        {n.optional && <Tag>optional</Tag>}
      </div>
      <h2 className="mt-3 pr-10 text-3xl font-[740] [font-stretch:82%]">{n.title}</h2>
      <p className="mt-3">{n.summary}</p>
      <label className="mt-5 flex items-center gap-3">
        <SolderPad id={`roadmap:${r.id}:${n.id}`} label={n.title} />
        <span className="text-[15px]">I can do this</span>
      </label>
      <h3 className="mt-6 text-sm text-silk-dim">Study</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-copper">
        {n.topics.map((t) => <li key={t}>{t}</li>)}
      </ul>
      {n.languages && n.languages.length > 0 && (
        <>
          <h3 className="mt-6 text-sm text-silk-dim">Languages</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {n.languages.map((lid) => {
              const l = byId(languages, lid)
              return <li key={lid}>{l ? <Link className="text-copper hover:underline" to={`/languages/${lid}`}>{l.name}</Link> : lid}</li>
            })}
          </ul>
        </>
      )}
      {n.dependsOn.length > 0 && (
        <>
          <h3 className="mt-6 text-sm text-silk-dim">Comes after</h3>
          <p className="mt-1 text-[15px]">{n.dependsOn.map((d) => r.nodes.find((x) => x.id === d)?.title ?? d).join(', ')}</p>
        </>
      )}
      {n.resources && n.resources.length > 0 && (
        <div className="mt-6">
          <ResourceList items={n.resources} />
        </div>
      )}
    </motion.aside>
  )
}
