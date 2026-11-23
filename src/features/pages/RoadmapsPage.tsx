import { Link } from 'react-router'
import { PageHeader } from '@/components/ui/page'
import { roadmaps } from '@/content'
import { useProgress } from '@/lib/progress'

export default function RoadmapsPage() {
  const done = useProgress((s) => s.done)
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader title="Roadmaps" lede="Routed paths to a role. Each roadmap is a set of nodes wired in the order you should learn them; optional branches are drawn dashed." />
      {roadmaps.length === 0 && <p className="text-silk-dim">Roadmaps are still being routed. They appear here automatically.</p>}
      <ul className="grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {roadmaps.map((r) => {
          const n = r.nodes.filter((x) => `roadmap:${r.id}:${x.id}` in done).length
          return (
            <li key={r.id} className="bg-mask">
              <Link to={`/roadmaps/${r.id}`} className="group flex h-full flex-col gap-2 p-5 hover:bg-mask-raised">
                <span className="font-display text-[24px] font-[730] [font-stretch:82%] group-hover:text-copper-bright">{r.title}</span>
                <span className="line-clamp-2 text-[15px] text-silk-dim">{r.summary}</span>
                <span className="mt-auto pt-2 text-sm text-silk-dim">
                  Leads to {r.outcome.charAt(0).toLowerCase() + r.outcome.slice(1)} · {n}/{r.nodes.length} nodes
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
