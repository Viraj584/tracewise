import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/ui/page'
import { languages, lessonCount } from '@/content'
import type { LanguageFamily } from '@/content/schema'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

const familyLabel: Record<LanguageFamily, string> = {
  systems: 'Systems', web: 'Web', scripting: 'Scripting', jvm: 'JVM', dotnet: '.NET', functional: 'Functional',
  data: 'Data', mobile: 'Mobile', legacy: 'Legacy', hardware: 'Hardware description', query: 'Query',
  scientific: 'Scientific', logic: 'Logic', esoteric: 'Esoteric', blockchain: 'Smart contracts', shell: 'Shell',
}

export default function LanguagesPage() {
  const [family, setFamily] = useState<LanguageFamily | 'all'>('all')
  const done = useProgress((s) => s.done)
  const families = useMemo(() => [...new Set(languages.map((l) => l.family))].sort(), [])
  const list = family === 'all' ? languages : languages.filter((l) => l.family === family)

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Languages"
        lede={`${languages.length} languages, each taken from a first program to expert-level internals, with projects to build at every stage.`}
      />
      <div role="group" aria-label="Filter by family" className="mb-6 flex flex-wrap gap-1.5">
        {(['all', ...families] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={family === f}
            onClick={() => setFamily(f)}
            className={cn('rounded-[4px] border px-3 py-1 text-sm', family === f ? 'border-copper bg-copper text-mask' : 'border-line text-silk-dim hover:border-line-strong hover:text-silk')}
          >
            {f === 'all' ? 'All' : familyLabel[f]}
          </button>
        ))}
      </div>
      {languages.length === 0 && <p className="text-silk-dim">Language curricula are still being written. They appear here automatically.</p>}
      <ul className="grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {list.map((l) => {
          const total = lessonCount(l.stages)
          const n = Object.keys(done).filter((k) => k.startsWith(`lang:${l.id}:`)).length
          const pct = total ? Math.round((n / total) * 100) : 0
          return (
            <li key={l.id} className="bg-mask">
              <Link to={`/languages/${l.id}`} className="group flex h-full flex-col gap-2 p-5 hover:bg-mask-raised">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-[26px] font-[740] tracking-[-0.01em] [font-stretch:82%] group-hover:text-copper-bright">{l.name}</span>
                  <span className="text-sm text-silk-dim">{l.year}</span>
                </span>
                <span className="line-clamp-2 text-[15px] text-silk-dim">{l.tagline}</span>
                <span className="mt-auto flex items-center gap-3 pt-2 text-sm text-silk-dim">
                  <span className="relative h-[3px] flex-1 bg-line">
                    <span className="absolute inset-y-0 left-0 bg-copper" style={{ width: `${pct}%` }} />
                  </span>
                  {pct}%
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
