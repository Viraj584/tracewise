import { useMemo, useState } from 'react'
import { SectionRule } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { distros, languages, roadmaps, tracks } from '@/content'
import type { Level, ProjectIdea } from '@/content/schema'
import { ProjectList } from '@/features/curriculum/Projects'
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
      <PageHeader title="Projects" lede={`${total} project ideas, from weekend builds to portfolio pieces. Pick something one step past what feels comfortable.`} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="Source" className="flex flex-wrap gap-1">
          {['Track', 'Language', 'Roadmap', 'Linux'].map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setSrc('') }} className={cn('rounded-[4px] px-3 py-1 text-sm', kind === k ? 'bg-copper text-mask' : 'text-silk-dim hover:text-silk')}>
              {k === 'Track' ? 'Tracks' : k === 'Linux' ? 'Linux distros' : `${k}s`}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Level" className="flex flex-wrap gap-1">
          {(['all', 'foundation', 'core', 'advanced', 'expert'] as const).map((l) => (
            <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)} className={cn('rounded-[4px] border px-3 py-1 text-sm capitalize', level === l ? 'border-copper text-copper-bright' : 'border-line text-silk-dim hover:text-silk')}>
              {l === 'all' ? 'Any level' : l}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <ul className="flex flex-wrap gap-1 lg:max-h-[75vh] lg:flex-col lg:flex-nowrap lg:overflow-y-auto lg:border-l lg:border-line lg:pl-2">
          {visible.map((s) => (
            <li key={s.scope}>
              <button type="button" aria-pressed={current?.scope === s.scope} onClick={() => setSrc(s.scope)} className={cn('relative w-full rounded-[3px] px-2.5 py-1 text-left text-[15px]', current?.scope === s.scope ? 'bg-mask-raised text-silk before:absolute before:-left-2.5 before:top-1/2 before:size-[5px] before:-translate-y-1/2 before:rounded-full before:bg-copper' : 'text-silk-dim hover:text-silk')}>
                {s.title} <span className="text-silk-dim">({s.projects.length})</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="min-w-0">
          {current ? (
            <>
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
