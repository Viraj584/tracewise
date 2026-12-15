import { ArrowRight, ArrowUpRight, ChevronDown, Pin, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { roadmapCatalog, type RoadmapMeta } from '@/content'
import { useProgress } from '@/lib/progress'
import { useStudyStore } from '@/lib/study-store'
import { cn } from '@/lib/utils'
import { FirstCircuit } from '../paths/FirstCircuit'
import { LevelPicker } from '@/features/paths/LevelPicker'
import { usePathLevel } from '../paths/level'
import { planSteps } from '../paths/planner'
import { MiniRoute } from './catalog-ui'
import { CustomRoadmapStudio } from '@/features/roadmaps/CustomRoadmapStudio'

const DOMAINS: { id: string; label: string; blurb: string; ids: string[] }[] = [
  { id: 'personal', label: 'Personal sprints', blurb: 'Your structured basic-to-expert tracks: 12-week GenAI & LangChain mastery and 16-week C++, DSA & Rust via games.', ids: ['genai-langchain-mastery', 'cpp-dsa-rust-games'] },
  { id: 'software', label: 'Software', blurb: 'Products people use: interfaces, services and the apps that join them.', ids: ['frontend', 'backend', 'fullstack', 'mobile', 'game-dev', 'qa-testing'] },
  { id: 'data', label: 'Data and AI', blurb: 'From cleaning data to shipping models in production.', ids: ['data-science', 'data-engineering', 'databases', 'machine-learning', 'ai-engineering', 'mlops'] },
  { id: 'infra', label: 'Infrastructure', blurb: 'Keeping systems running at scale.', ids: ['devops', 'cloud', 'sre', 'networking'] },
  { id: 'security', label: 'Security', blurb: 'Defending systems and finding their weaknesses first.', ids: ['cybersecurity-defensive', 'cybersecurity-offensive', 'blockchain'] },
  { id: 'systems', label: 'Hardware and systems', blurb: 'Below the application: kernels, compilers, chips and machines that move.', ids: ['systems-programming', 'os-internals', 'compilers', 'embedded-iot', 'gpu-hpc', 'vlsi-digital-design', 'robotics', 'quantum-computing'] },
]

const byId = new Map(roadmapCatalog.map((roadmap) => [roadmap.id, roadmap]))
const groups = DOMAINS.map(({ ids, ...domain }) => ({
  ...domain,
  paths: ids.flatMap((id) => byId.get(id) ?? []),
}))

function Preview({ roadmap }: { roadmap: RoadmapMeta }) {
  const done = useProgress((s) => s.done)
  const pinned = useStudyStore((s) => s.goal.roadmapId === roadmap.id)
  const setGoal = useStudyStore((s) => s.setGoal)
  const [level, setLevel] = usePathLevel(roadmap.id)
  const { next, prior, upcoming, completed, total } = planSteps(roadmap, level, done)
  const base = `/roadmaps/${roadmap.id}`
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-silk-dim">Starting level</span>
        <button type="button" aria-pressed={pinned} onClick={() => setGoal({ roadmapId: pinned ? null : roadmap.id })}
          className="inline-flex min-h-11 items-center gap-2 text-sm text-copper-bright hover:underline">
          <Pin aria-hidden className={cn('size-4', pinned && 'fill-current')} />{pinned ? 'Pinned to home' : 'Pin to home'}
        </button>
      </div>
      <LevelPicker level={level} onChange={setLevel} />
      <div key={level} className="path-signal">
        <div aria-live="polite" className="my-5">
          <p className="mb-2 text-sm text-silk-dim">
            {completed} of {total} required skills complete at this level and above
          </p>
          <h2 className="max-w-[28ch] text-balance text-[clamp(1.55rem,3vw,2.3rem)] font-[730] tracking-tight">
            {next?.title ?? 'You’ve finished this path.'}
          </h2>
        </div>
        {prior.length > 0 && (
          <details className="mb-3">
            <summary className="min-h-11 cursor-pointer text-sm leading-[44px] text-silk-dim hover:text-silk">
              Assumes {prior.length} earlier {prior.length === 1 ? 'skill' : 'skills'}. Review them
            </summary>
            {prior.map((n) => <Link viewTransition key={n.id} className="flex min-h-11 items-center text-copper hover:underline" to={`${base}/${n.id}`}>{n.title}</Link>)}
          </details>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {next && <Link viewTransition className="trace-action" to={`${base}/${next.id}`}>
            {completed ? 'Continue learning' : 'Start this lesson'} <ArrowRight className="size-4" aria-hidden />
          </Link>}
          <Link viewTransition className="inline-flex min-h-11 items-center gap-1.5 font-semibold hover:text-copper" to={base}>
            Full roadmap <ArrowUpRight className="size-4 text-copper" aria-hidden />
          </Link>
        </div>
        {upcoming.length > 0 && (
          <ol className="path-steps mt-6 text-silk-dim" aria-label="Up next">
            {upcoming.slice(0, 2).map((n, i) => (
              <li key={n.id}>
                <Link viewTransition className="flex min-h-11 items-center gap-3 text-[15px] hover:text-copper" to={`${base}/${n.id}`}>
                  <span className="shrink-0 text-sm">{i ? 'Then' : 'Next'}</span>
                  <span className="text-silk">{n.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  )
}

export default function RoadmapsPage() {
  const [params, setParams] = useSearchParams()
  const done = useProgress((s) => s.done)
  const pinned = useStudyStore((s) => s.goal.roadmapId)
  const [query, setQuery] = useState('')
  const choice = byId.get(params.get('path') ?? pinned ?? '')
  const term = query.toLowerCase().trim()
  const visible = groups.map((g) => ({
    ...g,
    paths: g.paths.filter((r) => [g.label, r.title, r.id, r.outcome, ...r.requiredLanguages]
      .some((s) => s.toLowerCase().includes(term))),
  })).filter((g) => g.paths.length)
  return (
    <div className="mx-auto max-w-[1360px] px-4 pb-24 sm:px-8 xl:px-14">
      <section className="grid grid-cols-1 gap-8 py-9 sm:py-14 lg:grid-cols-[0.95fr_1fr] lg:gap-[8vw] lg:py-[9vh]">
        <div>
          <h1 className="text-[clamp(2.8rem,6vw,5rem)] font-[760] leading-[.98] tracking-[-.045em] [font-stretch:80%]">
            Find your path<span className="text-copper">.</span>
          </h1>
          <p className="mt-4 max-w-[39ch] text-lg text-silk-dim">Try a first exercise or choose a field and start at your level.</p>
          <label className="mt-7 block">
            <span className="text-sm text-silk-dim">I want to learn</span>
            <span className="relative block border-b border-copper">
              <select value={choice?.id ?? 'basics'} onChange={(e) => setParams({ path: e.target.value }, { replace: true, preventScrollReset: true })}
                className="min-h-14 w-full appearance-none truncate bg-transparent pr-8 font-display text-xl font-[690] text-silk sm:text-2xl [&_optgroup]:bg-mask [&_option]:bg-mask">
                <option value="basics">Computing from scratch</option>
                {groups.map((group) => (
                  <optgroup key={group.id} label={group.label}>
                    {group.paths.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
                  </optgroup>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-1 top-4 size-5 text-copper" aria-hidden />
            </span>
          </label>
          {choice && <p className="path-signal mt-4 max-w-[45ch] text-[16px] text-silk-dim" key={choice.id}>{choice.summary}</p>}
          <a href="#domains" className="mt-3 hidden min-h-11 items-center gap-1 text-[15px] text-copper-bright hover:underline lg:inline-flex">
            Browse all {roadmapCatalog.length} paths <ChevronDown className="size-4" aria-hidden />
          </a>
        </div>
        <div className="min-w-0">
          {choice ? <Preview key={choice.id} roadmap={choice} /> : <FirstCircuit />}
        </div>
      </section>

      <CustomRoadmapStudio />

      <section id="domains" className="scroll-mt-20 border-t border-line-strong pt-7">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl font-[720] tracking-tight">Browse by domain</h2>
          <label className="flex w-full items-center gap-3 border-b border-line-strong focus-within:border-copper sm:w-80">
            <Search className="size-4 shrink-0 text-copper" aria-hidden />
            <input type="search" placeholder="Find a path or language" aria-label="Find a path or language"
              className="min-h-11 w-full bg-transparent text-base" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
        {!visible.length && <p aria-live="polite">No matching paths. <button className="min-h-11 text-copper underline" onClick={() => setQuery('')}>Clear search</button></p>}
        {visible.map((g) => (
          <div key={g.id} id={`dom-${g.id}`} className="mb-9 grid grid-cols-1 scroll-mt-20 gap-3 lg:grid-cols-[1fr_2.4fr] lg:gap-12">
            <div>
              <h3 className="font-display text-2xl font-[700] text-copper-bright">{g.label}</h3>
              <p className="mt-1 max-w-[35ch] text-[15px] text-silk-dim">{g.blurb}</p>
            </div>
            <ul className="min-w-0 divide-y divide-line border-y border-line">
              {g.paths.map((r) => {
                const isDone = (id: string) => `roadmap:${r.id}:${id}` in done
                const count = r.nodesLite.filter((n) => isDone(n.id)).length
                return (
                  <li key={r.id}>
                    <Link viewTransition to={`/roadmaps/${r.id}`} className="signal-row group flex min-h-16 items-center gap-4 py-2">
                      <span className="flex-1 font-display text-xl font-[640] leading-tight group-hover:text-copper">{r.title}</span>
                      <span className="hidden w-40 overflow-hidden md:block"><MiniRoute roadmap={{ nodes: r.nodesLite }} done={isDone} /></span>
                      <span className="shrink-0 text-sm text-silk-dim">{count ? `${count}/` : ''}{r.nodeCount} skills</span>
                      <ArrowUpRight aria-hidden className="size-4 shrink-0 text-copper transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </section>
    </div>
  )
}
