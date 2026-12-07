import { Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { LegendRow, SectionRule } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { distros, loadAllLanguages, loadAllRoadmaps, tracks } from '@/content'
import type { Language, Level, ProjectIdea, Roadmap } from '@/content/schema'
import { ProjectList } from '@/features/curriculum/Projects'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

type Source = { scope: string; title: string; kind: 'Track' | 'Language' | 'Roadmap' | 'Linux'; projects: ProjectIdea[] }

export default function ProjectsPage() {
  const [params, setParams] = useSearchParams()
  const { hash } = useLocation()
  const done = useProgress((s) => s.done)
  const [loadedLangs, setLoadedLangs] = useState<Language[]>([])
  const [loadedRoadmaps, setLoadedRoadmaps] = useState<Roadmap[]>([])

  useEffect(() => {
    let alive = true
    void Promise.all([loadAllLanguages(), loadAllRoadmaps()]).then(([langs, rms]) => {
      if (!alive) return
      setLoadedLangs(langs)
      setLoadedRoadmaps(rms)
    })
    return () => {
      alive = false
    }
  }, [])

  const sources: Source[] = useMemo(
    () => [
      ...tracks.map((t) => ({ scope: `track:${t.id}`, title: t.title, kind: 'Track' as const, projects: t.projects })),
      ...loadedLangs.map((l) => ({ scope: `lang:${l.id}`, title: l.name, kind: 'Language' as const, projects: l.projects })),
      ...loadedRoadmaps.map((r) => ({ scope: `roadmap:${r.id}`, title: r.title, kind: 'Roadmap' as const, projects: r.projects })),
      ...distros.map((d) => ({ scope: `distro:${d.id}`, title: d.name, kind: 'Linux' as const, projects: d.projects })),
    ],
    [loadedLangs, loadedRoadmaps],
  )

  const paramSource = params.get('source') ?? ''
  const matchedSource = sources.find((s) => s.scope === paramSource)

  const [kind, setKind] = useState<Source['kind']>(matchedSource?.kind ?? 'Track')
  const [level, setLevel] = useState<Level | 'all'>('all')
  const [src, setSrc] = useState<string>(matchedSource?.scope ?? '')
  const [q, setQ] = useState('')
  const [prevParamSource, setPrevParamSource] = useState(paramSource)
  if (paramSource !== prevParamSource) {
    setPrevParamSource(paramSource)
    if (matchedSource) {
      setKind(matchedSource.kind)
      setSrc(matchedSource.scope)
      setLevel('all')
      setQ('')
    }
  }

  useEffect(() => {
    if (!hash) return
    const id = hash.slice(1)
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }, [hash, src])

  const dq = q.trim().toLowerCase()
  const visible = sources.filter((s) => s.kind === kind)
  const current = visible.find((s) => s.scope === src) ?? visible[0]
  const total = sources.reduce((n, s) => n + s.projects.length, 0)
  const solderedProjects = Object.keys(done).filter((k) => k.startsWith('project:')).length

  const searchMatches = useMemo(() => {
    if (!dq) return []
    const out: { scope: string; sourceTitle: string; project: ProjectIdea }[] = []
    for (const s of sources) {
      for (const p of s.projects) {
        if (level !== 'all' && p.level !== level) continue
        if ([p.title, p.pitch, s.title, ...p.skills, ...(p.parts ?? [])].join(' ').toLowerCase().includes(dq)) {
          out.push({ scope: s.scope, sourceTitle: s.title, project: p })
        }
      }
    }
    return out.slice(0, 80)
  }, [dq, level, sources])

  const filtered = current ? current.projects.filter((p) => level === 'all' || p.level === level) : []

  const pickSource = (scope: string) => {
    setSrc(scope)
    setParams({ source: scope }, { replace: true })
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Projects"
        code="DIE-PROJ"
        lede={`${total} project ideas, from weekend builds to portfolio pieces. Pick something one step past what feels comfortable.`}
        aside={
          <div className="min-w-[190px]">
            <LegendRow label="catalog" value={total} />
            <LegendRow label="built" value={solderedProjects} />
          </div>
        }
      />

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 border-b border-line pb-4">
        <label className="relative min-w-[230px] flex-1 max-w-sm">
          <span className="sr-only">Search all projects</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-silk-dim" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search all projects, skills, or parts"
            className="w-full rounded-none border-x-0 border-t-0 border-b border-line bg-transparent py-2 pl-9 pr-8 text-[15px] placeholder:text-silk-dim/70 focus:border-copper focus:outline-none"
          />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center text-silk-dim hover:text-silk">
              <X className="size-3.5" aria-hidden />
            </button>
          )}
        </label>

        {!dq && (
          <div role="group" aria-label="Source" className="flex flex-wrap gap-4">
            {(['Track', 'Language', 'Roadmap', 'Linux'] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => {
                  setKind(k)
                  setSrc('')
                  setParams({}, { replace: true })
                }}
                className={cn(
                  'border-b-2 px-0.5 pb-1 pt-0.5 text-sm transition-colors',
                  kind === k ? 'border-copper text-copper-bright' : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
                )}
              >
                {k === 'Track' ? 'Tracks' : k === 'Linux' ? 'Linux distros' : `${k}s`}
              </button>
            ))}
          </div>
        )}

        <div role="group" aria-label="Level" className="flex flex-wrap gap-4">
          {(['all', 'foundation', 'core', 'advanced', 'expert'] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => setLevel(l)}
              className={cn(
                'border-b-2 px-0.5 pb-1 pt-0.5 text-sm capitalize transition-colors',
                level === l ? 'border-copper text-copper-bright' : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
              )}
            >
              {l === 'all' ? 'Any level' : l}
            </button>
          ))}
        </div>
      </div>

      {dq ? (
        <div className="mt-8">
          <SectionRule title={`Matches for “${q.trim()}”`} note={`${searchMatches.length}${searchMatches.length === 80 ? '+' : ''} projects`} />
          {searchMatches.length === 0 ? (
            <p className="text-silk-dim">Nothing matches “{q.trim()}”. Try a language, skill, or hardware part.</p>
          ) : (
            <div className="space-y-8">
              {[...new Map(searchMatches.map((m) => [m.scope, m.sourceTitle])).entries()].map(([scope, sourceTitle]) => (
                <section key={scope}>
                  <h3 className="mb-2 font-mono text-xs uppercase tracking-[0.08em] text-copper">{sourceTitle}</h3>
                  <ProjectList
                    scope={scope}
                    projects={searchMatches.filter((m) => m.scope === scope).map((m) => m.project)}
                  />
                </section>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          <ul className="flex flex-wrap gap-1 lg:max-h-[75vh] lg:flex-col lg:flex-nowrap lg:overflow-y-auto lg:border-l lg:border-line lg:pl-2">
            {visible.map((s) => (
              <li key={s.scope}>
                <button
                  type="button"
                  aria-pressed={current?.scope === s.scope}
                  onClick={() => pickSource(s.scope)}
                  className={cn(
                    'relative w-full px-2.5 py-1 text-left text-[15px] transition-colors',
                    current?.scope === s.scope
                      ? 'text-copper-bright before:absolute before:-left-2.5 before:top-1/2 before:size-[5px] before:-translate-y-1/2 before:rounded-full before:bg-copper'
                      : 'text-silk-dim hover:text-silk',
                  )}
                >
                  {s.title} <span className="tnum text-silk-dim">({s.projects.length})</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="min-w-0">
            {current ? (
              <>
                <SectionRule title={current.title} note={`${filtered.length} projects`} />
                <ProjectList scope={current.scope} projects={filtered} />
              </>
            ) : (
              <p className="text-silk-dim">Nothing here yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
