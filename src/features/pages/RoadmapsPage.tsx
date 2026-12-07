import { Link } from 'react-router'
import { PageHeader } from '@/components/ui/page'
import { roadmaps } from '@/content'
import type { Roadmap } from '@/content/schema'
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
  const byId = new Map(roadmaps.map((r) => [r.id, r]))
  const placed = new Set(DOMAINS.flatMap((d) => d.ids))
  const groups = [
    ...DOMAINS.map((d) => ({ ...d, items: d.ids.map((id) => byId.get(id)).filter(Boolean) as Roadmap[] })),
    { id: 'more', label: 'More', blurb: 'Other specialist paths.', ids: [], items: roadmaps.filter((r) => !placed.has(r.id)) },
  ].filter((g) => g.items.length)
  const active = useScrollSpy(groups.map((g) => `dom-${g.id}`))

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        code="DIE // ROUTED PATHS"
        title="Roadmaps"
        lede={`${roadmaps.length} routed paths to a role. Each one is a set of skills wired in the order to learn them, with projects, books and certifications along the way.`}
      />

      <nav aria-label="Roadmap domains" className="sticky top-14 z-10 -mx-4 mb-10 border-b border-line bg-mask px-4 md:-mx-8 md:px-8">
        <ol className="flex gap-5 overflow-x-auto">
          {groups.map((g) => (
            <li key={g.id} className="shrink-0">
              <a
                href={`#dom-${g.id}`}
                aria-current={active === `dom-${g.id}` ? 'location' : undefined}
                className={cn(
                  '-mb-px flex items-baseline gap-2 whitespace-nowrap border-b-2 py-3 text-[14.5px] transition-colors',
                  active === `dom-${g.id}`
                    ? 'border-copper font-medium text-silk'
                    : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
                )}
              >
                {g.label}
                <span className="tnum font-mono text-[11.5px] text-silk-dim">{g.items.length}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {groups.map((g, gIdx) => (
        <section key={g.id} id={`dom-${g.id}`} aria-labelledby={`dom-${g.id}-h`} className="mb-16 scroll-mt-32">
          <header className="mb-6">
            <div className="mb-1.5 flex items-center justify-between gap-4">
              <LithoFiducial code={`DOM ${String(gIdx + 1).padStart(2, '0')} // ${g.id.toUpperCase()}`} />
              <span className="tnum font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">
                {g.items.length} {g.items.length === 1 ? 'route' : 'routes'}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 id={`dom-${g.id}-h`} className="font-display text-[30px] font-[750] tracking-[-0.01em] [font-stretch:80%]">
                {g.label}
              </h2>
              <p className="text-[15px] text-silk-dim">{g.blurb}</p>
            </div>
          </header>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
            {g.items.map((r, rIdx) => {
              const isDone = (node: string) => `roadmap:${r.id}:${node}` in done
              const n = r.nodes.filter((x) => isDone(x.id)).length
              return (
                <li key={r.id}>
                  <Link
                    to={`/roadmaps/${r.id}`}
                    className="group relative flex h-full flex-col border-t border-line pt-4 pb-3 transition-colors hover:bg-mask-raised/30"
                  >
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 -top-px h-[2px] origin-left scale-x-0 bg-copper transition-transform duration-300 group-hover:scale-x-100"
                    />
                    <div className="mb-2 flex items-center justify-between px-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-silk-dim/85">
                      <span className="tnum text-copper/80">
                        RT.{String(rIdx + 1).padStart(2, '0')}
                      </span>
                      <span className="tnum">
                        {r.nodes.length} nodes
                      </span>
                    </div>
                    <span
                      className="block border-b border-line/60 px-2 py-3"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, var(--etch) 1px, transparent 1px), linear-gradient(to bottom, var(--etch) 1px, transparent 1px)',
                        backgroundSize: '20px 20px',
                      }}
                    >
                      <MiniRoute roadmap={r} done={isDone} />
                    </span>
                    <span className="flex flex-1 flex-col gap-1.5 px-1 pt-3.5">
                      <span className="font-display text-[22px] font-[730] leading-tight [font-stretch:82%] transition-colors group-hover:text-copper-bright">
                        {r.title}
                      </span>
                      <span className="line-clamp-2 text-[14.5px] text-silk-dim" title={r.summary}>
                        {r.summary}
                      </span>
                      <span className="mt-auto flex items-center justify-between gap-3 border-t border-line/50 pt-3 text-[13.5px]">
                        <span className="truncate text-silk" title={r.outcome}>
                          {primaryRole(r.outcome)}
                        </span>
                        <span
                          className={cn(
                            'tnum shrink-0 font-mono text-[12px]',
                            n === r.nodes.length && n > 0
                              ? 'text-ok'
                              : n > 0
                                ? 'text-copper'
                                : 'text-silk-dim',
                          )}
                        >
                          {n}/{r.nodes.length} skills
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
