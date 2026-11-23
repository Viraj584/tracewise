import { SolderPad } from '@/components/ui/solder-pad'
import { LevelTag, Tag } from '@/components/ui/tag'
import type { ProjectIdea, Resource } from '@/content/schema'

const order = { foundation: 0, core: 1, advanced: 2, expert: 3 }

export function ProjectList({ scope, projects, source }: { scope: string; projects: ProjectIdea[]; source?: string }) {
  return (
    <ol className="grid gap-x-8 gap-y-0 lg:grid-cols-2">
      {[...projects]
        .sort((a, b) => order[a.level] - order[b.level])
        .map((p) => (
          <li key={p.id} id={`${scope.split(':').pop()}-${p.id}`} className="scroll-mt-24 border-t border-line py-5">
            <div className="flex items-start gap-3">
              <SolderPad id={`project:${scope}:${p.id}`} label={p.title} className="mt-1" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[19px] font-[700] [font-stretch:88%]">{p.title}</h3>
                  <LevelTag level={p.level} />
                  {source && <Tag>{source}</Tag>}
                </div>
                <p className="mt-1 max-w-[62ch]">{p.pitch}</p>
                {p.milestones && p.milestones.length > 0 && (
                  <ol className="mt-2 list-decimal space-y-0.5 pl-5 text-[15px] text-silk-dim marker:text-copper">
                    {p.milestones.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ol>
                )}
                {p.parts && p.parts.length > 0 && (
                  <p className="mt-2 text-[15px]">
                    <span className="font-semibold">Parts: </span>
                    <span className="text-silk-dim">{p.parts.join(', ')}</span>
                  </p>
                )}
                {p.stretch && (
                  <p className="mt-2 text-[15px]">
                    <span className="font-semibold">Stretch: </span>
                    <span className="text-silk-dim">{p.stretch}</span>
                  </p>
                )}
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {p.skills.map((s) => (
                    <li key={s}>
                      <Tag>{s}</Tag>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
    </ol>
  )
}

export function ResourceList({ items }: { items: Resource[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((r) => (
        <li key={r.title} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
          <span className="min-w-0">
            {r.url ? (
              <a href={r.url} target="_blank" rel="noreferrer" className="font-semibold text-silk underline decoration-copper/50 underline-offset-4 hover:decoration-copper">
                {r.title}
              </a>
            ) : (
              <span className="font-semibold">{r.title}</span>
            )}
            {r.author && <span className="text-silk-dim">, {r.author}</span>}
            {r.note && <span className="block text-[15px] text-silk-dim">{r.note}</span>}
          </span>
          <span className="flex gap-1.5">
            <Tag>{r.kind}</Tag>
            {r.free && <Tag>free</Tag>}
          </span>
        </li>
      ))}
    </ul>
  )
}
