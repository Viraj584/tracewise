/** Run with node --import tsx scripts/check-planner.ts */
import assert from 'node:assert/strict'
import { roadmapCatalog, type RoadmapNodeLite } from '../src/content/roadmaps-catalog'
import { planSteps } from '../src/features/paths/planner'

const levels = ['foundation', 'core', 'advanced', 'expert'] as const
const ids = (nodes: RoadmapNodeLite[]) => nodes.map((n) => n.id)

for (const roadmap of roadmapCatalog) {
  for (const [index, level] of levels.entries()) {
    const label = `${roadmap.id} / ${level}`
    const progress: Record<string, number> = {}
    const first = planSteps(roadmap, level, progress)
    assert.ok(first.next, label)
    const steps = [first.next, ...first.upcoming]
    const included = new Set(ids(steps))
    assert.equal(included.size, first.total, label)
    const highest = Math.max(...roadmap.nodesLite.map((n) => levels.indexOf(n.level)))
    const start = Math.min(index, highest)
    const eligible = roadmap.nodesLite.filter((n) => levels.indexOf(n.level) >= start)
    for (const node of eligible.filter((n) => !n.optional)) assert.ok(included.has(node.id), label)

    for (const [i, step] of steps.entries()) {
      const plan = planSteps(roadmap, level, Object.freeze({ ...progress }))
      assert.equal(plan.next, step, label)
      assert.equal(plan.completed, i, label)
      assert.equal(plan.total, steps.length, label)
      assert.deepEqual(plan.upcoming, steps.slice(i + 1), label)
      assert.ok(eligible.includes(step), label)
      const prior: string[] = []
      for (const id of step.dependsOn) {
        assert.ok(roadmap.nodesLite.some((n) => n.id === id), `${label} unknown dependency ${id}`)
        if (eligible.some((n) => n.id === id)) {
          assert.ok(Object.hasOwn(progress, `roadmap:${roadmap.id}:${id}`), `${label} requires ${id}`)
        } else prior.push(id)
      }
      assert.deepEqual(ids(plan.prior), prior, label)
      progress[`roadmap:${roadmap.id}:${step.id}`] = i
    }
    assert.deepEqual(planSteps(roadmap, level, progress), {
      next: undefined, upcoming: [], prior: [], completed: steps.length, total: steps.length,
    }, label)
  }
}

const fixture = {
  ...roadmapCatalog[0],
  id: 'sample',
  nodeCount: 4,
  nodesLite: [
    { id: 'finish', title: 'Finish', level: 'advanced', dependsOn: ['bridge'] },
    { id: 'side', title: 'Side', level: 'advanced', dependsOn: [], optional: true },
    { id: 'bridge', title: 'Bridge', level: 'advanced', dependsOn: ['base'], optional: true },
    { id: 'base', title: 'Base', level: 'foundation', dependsOn: [] },
  ] satisfies RoadmapNodeLite[],
}
const [finish, side, bridge, base] = fixture.nodesLite
assert.deepEqual(planSteps(fixture, 'expert', { 'roadmap:other:bridge': 1 }), {
  next: bridge, upcoming: [finish], prior: [base], completed: 0, total: 2,
})
assert.deepEqual(planSteps(fixture, 'advanced', { 'roadmap:sample:base': 0 }).prior, [])
assert.deepEqual(planSteps(fixture, 'foundation', { 'roadmap:sample:finish': 2 }), {
  next: base, upcoming: [bridge], prior: [], completed: 1, total: 3,
})
assert.equal(planSteps({ ...fixture, nodesLite: [side] }, 'advanced', {}).next, side)
assert.deepEqual(planSteps({ ...fixture, nodesLite: [] }, 'foundation', {}), {
  next: undefined, upcoming: [], prior: [], completed: 0, total: 0,
})
console.log(`Planner passed ${roadmapCatalog.length} roadmaps × ${levels.length} levels and edge cases.`)

// Exercise links double as command-palette deep links. Exactly one per level
// keeps their anchors unambiguous, including for non-roadmap subjects.
const { domainResources } = await import('../src/content/domain-resources')
const domains = [...roadmapCatalog.map((r) => r.id), 'coa', 'linux', 'git', 'hardware', 'languages', 'dsa']
assert.deepEqual(new Set(domainResources.map((row) => row.domain)), new Set(domains))
assert.equal(new Set(domainResources.map((row) => row.url)).size, domainResources.length)
for (const domain of domains) {
  const entries = domainResources.filter((r) => r.domain === domain)
  assert.deepEqual(entries.map((r) => r.level).sort(), ['expert', 'foundation'], domain)
  for (const entry of entries) {
    assert.equal(new URL(entry.url).protocol, 'https:')
    assert.ok(entry.title.trim() && entry.activity.trim(), entry.url)
  }
}
for (const summary of roadmapCatalog) {
  const { roadmap } = await import(`../src/content/roadmaps/${summary.id}.ts`)
  const sequence = roadmap.nodes.map(({id, level, dependsOn, optional}: RoadmapNodeLite) =>
    [id, level, dependsOn, Boolean(optional)])
  assert.deepEqual(sequence, summary.nodesLite.map(n => [n.id, n.level, n.dependsOn, Boolean(n.optional)]), summary.id)
}
console.log(`Confirmed all catalog sequences and ${domainResources.length} exercises across ${domains.length} subjects.`)
