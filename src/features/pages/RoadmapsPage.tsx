import { Link } from 'react-router'
import { PageHeader } from '@/components/ui/page'
import { languageCatalog, roadmapCatalog, type RoadmapMeta } from '@/content'
import { LithoFiducial } from '@/features/igloo/SiliconDecor'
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
        code="DIE-ROUTE"
        lede={`${roadmapCatalog.length} routed paths to a role. Each one is a set of skills wired in the order to learn them, with projects, books and certifications along the way.`}
      />

      <nav aria-label="Roadmap domains" className="sticky top-14 z-20 -mx-4 mb-8 border-b border-line bg-mask px-4 md:-mx-8 md:px-8">
        <ol className="no-scrollbar flex gap-4 overflow-x-auto py-2">
          {groups.map((g) => (
            <li key={g.id} className="shrink-0">
              <a
                href={`#dom-${g.id}`}
                aria-current={active === `dom-${g.id}` ? 'location' : undefined}
                className={cn(
                  'block whitespace-nowrap border-b-2 px-1 pb-1.5 pt-1 text-[15px] transition-colors',
                  active === `dom-${g.id}` ? 'border-copper text-silk' : 'border-transparent text-silk-dim hover:text-silk',
                )}
              >
                {g.label} <span className="tnum font-mono text-[12px] text-silk-dim">{g.items.length}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {groups.map((g) => (
        <section key={g.id} id={`dom-${g.id}`} aria-labelledby={`dom-${g.id}-h`} className="mb-16 scroll-mt-32">
          <header className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b-2 border-copper pb-3">
            <h2 id={`dom-${g.id}-h`} className="font-display text-[30px] font-[750] tracking-[-0.01em] [font-stretch:80%]">
              {g.label}
            </h2>
            <p className="text-[15px] text-silk-dim">{g.blurb}</p>
            <LithoFiducial code={`DOM-${g.id.slice(0, 3).toUpperCase()}`} className="ml-auto hidden sm:inline-flex" />
          </header>
          <ul className="border-t border-line">
            {g.items.map((r) => {
              const isDone = (node: string) => `roadmap:${r.id}:${node}` in done
              const n = r.nodesLite.filter((x) => isDone(x.id)).length
              return (
                <li key={r.id} className="border-b border-line">
                  <Link
                    to={`/roadmaps/${r.id}`}
                    className="signal-row group flex flex-col gap-3 px-1 py-4 sm:flex-row sm:items-center sm:gap-6"
                  >
                    <span className="flex shrink-0 flex-col gap-1.5 sm:w-60">
                      <MiniRoute roadmap={{ nodes: r.nodesLite }} done={isDone} />
                      <span className="tnum hidden font-mono text-[11.5px] text-silk-dim sm:block">
                        {n}/{r.nodeCount} skills soldered
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <span className="font-display text-[22px] font-[730] leading-tight [font-stretch:82%] group-hover:text-copper-bright">{r.title}</span>
                      <span className="line-clamp-2 max-w-[72ch] text-[14.5px] text-silk-dim" title={r.summary}>
                        {r.summary}
                      </span>
                      {r.requiredLanguages.length > 0 && (
                        <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px]">
                          {r.requiredLanguages.slice(0, 3).map((lid, idx) => {
                            const name = languageCatalog.find((l) => l.id === lid)?.name ?? lid
                            return (
                              <span key={lid} className="flex items-center gap-2.5">
                                {idx > 0 && <span aria-hidden className="h-3 w-px bg-line" />}
                                <span className={idx === 0 ? 'text-copper-bright' : 'text-silk-dim'}>{name}</span>
                              </span>
                            )
                          })}
                        </span>
                      )}
                      <span className="mt-1.5 flex flex-wrap items-center justify-between gap-3 text-[13.5px]">
                        <span className="truncate text-silk" title={r.outcome}>
                          {primaryRole(r.outcome)}
                        </span>
                        <span className="tnum shrink-0 font-mono text-[12px] text-silk-dim sm:hidden">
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
