import { useMemo, useState } from 'react'
import { SectionRule } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { distros, languages, roadmaps, tracks } from '@/content'
import type { Level, ProjectIdea } from '@/content/schema'
import { ProjectList } from '@/features/curriculum/Projects'
import { LithoFiducial } from '@/features/igloo/SiliconDecor'
import { cn } from '@/lib/utils'

type Source = { scope: string; title: string; kind: string; projects: ProjectIdea[] }

export default function ProjectsPage() {
  const sources: Source[] = useMemo(
    () => [
      ...tracks.map((t) => ({ scope: `track:${t.id}`, title: t.title, kind: 'Track', projects: t.projects })),
      ...languages.map((l) => ({ scope: `lang:${l.id}`, title: l.name, kind: 'Language', projects: l.projects })),
      ...roadmaps.map((r) => ({ scope: `roadmap:${r.id}`, title: r.title, kind: 'Roadmap', projects: r.projects })),
      ...distros.map((d) => ({ scope: `distro:${d.id}`, title: d.name, kind: 'Linux', projects: d.projects })),
    ],
    [],
  )
  const [kind, setKind] = useState('Track')
  const [level, setLevel] = useState<Level | 'all'>('all')
  const [src, setSrc] = useState<string>('')
  const visible = sources.filter((s) => s.kind === kind)
  const current = visible.find((s) => s.scope === src) ?? visible[0]
  const filtered = current ? current.projects.filter((p) => level === 'all' || p.level === level) : []
  const total = sources.reduce((n, s) => n + s.projects.length, 0)

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        code="DIE // BUILD LEDGER"
        title="Projects"
        lede={`${total} project ideas, from weekend builds to portfolio pieces. Pick something one step past what feels comfortable.`}
      />
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-line">
        <fieldset className="m-0 flex flex-wrap items-center gap-x-5 gap-y-1 border-0 p-0">
          <legend className="sr-only">Source</legend>
          <span aria-hidden className="pb-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-silk-dim/80">Source</span>
          {['Track', 'Language', 'Roadmap', 'Linux'].map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => { setKind(k); setSrc('') }}
              className={cn(
                '-mb-px border-b-2 pb-2.5 pt-1 text-[14.5px] transition-colors',
                kind === k
                  ? 'border-copper font-medium text-silk'
                  : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
              )}
            >
              {k === 'Track' ? 'Tracks' : k === 'Linux' ? 'Linux distros' : `${k}s`}
            </button>
          ))}
        </fieldset>
        <fieldset className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 border-0 p-0">
          <legend className="sr-only">Level</legend>
          <span aria-hidden className="pb-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-silk-dim/80">Level</span>
          {(['all', 'foundation', 'core', 'advanced', 'expert'] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => setLevel(l)}
              className={cn(
                '-mb-px border-b-2 pb-2.5 pt-1 text-[14px] capitalize transition-colors',
                level === l
                  ? 'border-copper font-medium text-copper-bright'
                  : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
              )}
            >
              {l === 'all' ? 'Any level' : l}
            </button>
          ))}
        </fieldset>
      </div>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[232px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <LithoFiducial code={`INDEX // ${kind.toUpperCase()}`} className="mb-3" />
          <ul className="-mx-4 flex gap-3 overflow-x-auto border-b border-line px-4 lg:mx-0 lg:max-h-[72vh] lg:flex-col lg:gap-0 lg:overflow-x-visible lg:overflow-y-auto lg:border-b-0 lg:px-0">
            {visible.map((s) => (
              <li key={s.scope} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={current?.scope === s.scope}
                  onClick={() => setSrc(s.scope)}
                  className={cn(
                    '-mb-px flex w-full items-baseline justify-between gap-3 whitespace-nowrap border-b-2 px-1 py-2 text-left text-[14.5px] transition-colors lg:mb-0 lg:whitespace-normal lg:border-b-0 lg:border-l-2 lg:px-3 lg:py-1.5',
                    current?.scope === s.scope
                      ? 'border-copper font-medium text-silk lg:border-copper'
                      : 'border-transparent text-silk-dim hover:text-silk lg:border-line lg:hover:border-line-strong',
                  )}
                >
                  <span>{s.title}</span>
                  <span className="tnum font-mono text-[11.5px] text-silk-dim">{s.projects.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
        <div className="min-w-0">
          {current ? (
            <>
              <LithoFiducial code={`BUILD // ${current.kind.toUpperCase()} · ${level.toUpperCase()}`} className="mb-2" />
              <SectionRule title={current.title} note={filtered.length + ' projects'} />
              <ProjectList scope={current.scope} projects={filtered} />
            </>
          ) : (
            <p className="text-silk-dim">Nothing here yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
