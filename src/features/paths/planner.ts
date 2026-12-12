import type { RoadmapMeta, RoadmapNodeLite } from '@/content/roadmaps-catalog'
import type { Level } from '@/content/schema'

const rank: Record<Level, number> = { foundation: 0, core: 1, advanced: 2, expert: 3 }

export function planSteps(roadmap: RoadmapMeta, level: Level, done: Record<string, number>) {
  const nodes = roadmap.nodesLite
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const isDone = (node: RoadmapNodeLite) => Object.hasOwn(done, `roadmap:${roadmap.id}:${node.id}`)
  const highest = nodes.reduce((max, node) => Math.max(max, rank[node.level]), 0)
  const start = Math.min(rank[level], highest)
  const eligible = nodes.filter((node) => rank[node.level] >= start)
  const required = eligible.filter((node) => !node.optional)

  // Preserve the author's order within each level, visiting dependencies first.
  // An optional branch joins the route only if a required step needs it.
  const ordered: RoadmapNodeLite[] = []
  const seen = new Set<string>()
  function visit(node: RoadmapNodeLite) {
    if (rank[node.level] < start || seen.has(node.id)) return
    seen.add(node.id)
    for (const id of node.dependsOn) {
      const prerequisite = byId.get(id)
      if (prerequisite) visit(prerequisite)
    }
    ordered.push(node)
  }
  const roots = required.length ? required : eligible
  roots.sort((a, b) => rank[a.level] - rank[b.level]).forEach(visit)

  const remaining = ordered.filter((node) => !isDone(node))
  const next = remaining.at(0)
  // Earlier skills are review links only. Changing levels never writes progress.
  const prior = (next?.dependsOn ?? []).flatMap((id) => {
    const node = byId.get(id)
    return node && rank[node.level] < start && !isDone(node) ? [node] : []
  })

  return {
    next,
    upcoming: remaining.slice(1),
    prior,
    completed: ordered.length - remaining.length,
    total: ordered.length,
  }
}
