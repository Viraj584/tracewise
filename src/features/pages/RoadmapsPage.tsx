import { Link } from 'react-router'
import { PageHeader } from '@/components/ui/page'
import { languageCatalog, roadmapCatalog, type RoadmapMeta } from '@/content'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { MiniRoute } from './catalog-ui'
import { useScrollSpy } from './use-scroll-spy'

const DOMAINS: { id: string; label: string; blurb: string; ids: string[] }[] = [
  { id: 'software', label: 'Building software', blurb: 'Products people use: interfaces, services and the apps that join them.', ids: ['frontend', 'backend', 'fullstack', 'mobile', 'game-dev', 'qa-testing'] },
  { id: 'data', label: 'Data and AI', blurb: 'From cleaning data to shipping models in production.', ids: ['data-science', 'data-engineering', 'databases', 'machine-learning', 'ai-engineering', 'mlops'] },
  { id: 'infra', label: 'Infrastructure', blurb: 'Keeping systems running at scale.', ids: ['devops', 'cloud', 'sre', 'networking'] },
  { id: 'security', label: 'Security', blurb: 'Defending systems and finding their weaknesses first.', ids: ['cybersecurity-defensive', 'cybersecurity-offensive', 'blockchain'] },
  { id: 'systems', label: 'Systems and hardware', blurb: 'Below the application: kernels, compilers, chips and machines that move.', ids: ['systems-programming', 'os-internals', 'compilers', 'embedded-iot', 'gpu-hpc', 'vlsi-digital-design', 'robotics', 'quantum-computing'] },
]

/** First role named in the outcome, e.g. "Backend engineer or distributed systems engineer" → "Backend engineer". */
const primaryRole = (outcome: string) => outcome.split(/,(?![^(]*\))| or (?![^(]*\))/)[0].trim()

export default function RoadmapsPage() {
  const done = useProgress((s) => s.done)
  const byId = new Map(roadmapCatalog.map((r) => [r.id, r]))
  const placed = new Set(DOMAINS.flatMap((d) => d.ids))
  const groups = [
    ...DOMAINS.map((d) => ({ ...d, items: d.ids.map((id) => byId.get(id)).filter(Boolean) as RoadmapMeta[] })),
    { id: 'more', label: 'More', blurb: 'Other specialist paths.', ids: [], items: roadmapCatalog.filter((r) => !placed.has(r.id)) },
  ].filter((g) => g.items.length)
  const active = useScrollSpy(groups.map((g) => `dom-${g.id}`))

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Roadmaps"
        lede={`${roadmapCatalog.length} routed paths to a role. Each one is a set of skills wired in the order to learn them, with projects, books and certifications along the way.`}
      />

      <nav aria-label="Roadmap domains" className="sticky top-14 z-10 -mx-4 mb-8 border-b border-line bg-mask/90 px-4 backdrop-blur md:-mx-8 md:px-8">
        <ol className="flex gap-1 overflow-x-auto py-2">
          {groups.map((g) => (
            <li key={g.id} className="shrink-0">
              <a
                href={`#dom-${g.id}`}
                aria-current={active === `dom-${g.id}` ? 'location' : undefined}
                className={cn('block whitespace-nowrap rounded-[4px] px-3 py-1.5 text-[15px] transition-colors', active === `dom-${g.id}` ? 'bg-mask-raised text-silk' : 'text-silk-dim hover:text-silk')}
              >
                {g.label} <span className="font-mono text-[12px] text-silk-dim">{g.items.length}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {groups.map((g) => (
        <section key={g.id} id={`dom-${g.id}`} aria-labelledby={`dom-${g.id}-h`} className="mb-16 scroll-mt-32">
          <header className="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 id={`dom-${g.id}-h`} className="font-display text-[30px] font-[750] tracking-[-0.01em] [font-stretch:80%]">
              {g.label}
            </h2>
            <p className="text-[15px] text-silk-dim">{g.blurb}</p>
          </header>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {g.items.map((r) => {
              const isDone = (node: string) => `roadmap:${r.id}:${node}` in done
              const n = r.nodesLite.filter((x) => isDone(x.id)).length
              return (
                <li key={r.id}>
                  <Link
                    to={`/roadmaps/${r.id}`}
                    className="group flex h-full flex-col rounded-[6px] border border-line bg-mask-raised/60 transition-colors hover:border-copper hover:bg-mask-raised"
                  >
                    <span className="border-b border-line bg-mask-sunken/70 px-4 py-3 transition-colors group-hover:bg-mask-sunken">
                      <MiniRoute roadmap={{ nodes: r.nodesLite }} done={isDone} />
                    </span>
                    <span className="flex flex-1 flex-col gap-1.5 p-4">
                      <span className="font-display text-[22px] font-[730] leading-tight [font-stretch:82%] group-hover:text-copper-bright">{r.title}</span>
                      <span className="line-clamp-2 text-[14.5px] text-silk-dim" title={r.summary}>
                        {r.summary}
                      </span>
                      {r.requiredLanguages.length > 0 && (
                        <span className="mt-1 flex flex-wrap gap-1 font-mono text-[11px]">
                          {r.requiredLanguages.slice(0, 3).map((lid, idx) => {
                            const name = languageCatalog.find((l) => l.id === lid)?.name ?? lid
                            return (
                              <span
                                key={lid}
                                className={cn(
                                  'rounded-[3px] border px-1.5 py-0.5',
                                  idx === 0 ? 'border-copper/60 bg-copper/10 text-copper-bright' : 'border-line bg-mask-sunken text-silk-dim',
                                )}
                              >
                                {name}
                              </span>
                            )
                          })}
                        </span>
                      )}
                      <span className="mt-auto flex items-center justify-between gap-3 pt-3 text-[13.5px]">
                        <span className="truncate text-silk" title={r.outcome}>
                          {primaryRole(r.outcome)}
                        </span>
                        <span className="shrink-0 font-mono text-[12px] text-silk-dim">
                          {n}/{r.nodeCount} skills
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
