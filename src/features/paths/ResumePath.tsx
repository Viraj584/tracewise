import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { roadmapCatalog } from '@/content'
import { useProgress } from '@/lib/progress'
import { useStudyStore } from '@/lib/study-store'
import { usePathLevel } from './level'
import { planSteps } from './planner'

export function ResumePath() {
  const id = useStudyStore((s) => s.goal.roadmapId)
  const [level] = usePathLevel(id ?? '')
  const done = useProgress((s) => s.done)
  const roadmap = roadmapCatalog.find((r) => r.id === id)
  if (!roadmap) return null
  const { next } = planSteps(roadmap, level, done)
  return (
    <Link viewTransition className="mt-3 inline-flex min-h-11 max-w-full items-center gap-2 font-semibold text-copper-bright hover:underline"
      to={next ? `/roadmaps/${id}/${next.id}` : `/roadmaps/${id}`}>
      <span className="truncate">{next ? 'Continue' : 'Review'} {roadmap.title}</span>
      <ArrowUpRight className="size-4 shrink-0" aria-hidden />
    </Link>
  )
}
