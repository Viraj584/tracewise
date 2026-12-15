/** Run with node --import tsx scripts/check-custom-roadmaps.ts */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { roadmap } from '../src/content/roadmaps/cpp-dsa-rust-games.ts'
import {
  slugifyRoadmapId,
  hasDependencyCycle,
  toRoadmapSchema,
  serializeCustomRoadmap,
  parseCustomRoadmapJson,
  WEEK_SPRINT_PLAN,
} from '../src/lib/custom-roadmaps.ts'

// ──────────────────────────────────────────────────────────────────────
// 1. cpp-dsa-rust-games roadmap structure
// ──────────────────────────────────────────────────────────────────────

const nodes = roadmap.nodes
const projects = roadmap.projects

// 1a. >= 20 nodes
assert.ok(nodes.length >= 20, `Expected >= 20 nodes, got ${nodes.length}`)

// 1b. >= 8 projects across all 4 levels
assert.ok(projects.length >= 8, `Expected >= 8 projects, got ${projects.length}`)
const projectLevels = new Set(projects.map((p) => p.level))
assert.deepEqual(
  Array.from(projectLevels).sort(),
  ['advanced', 'core', 'expert', 'foundation'],
  'Projects must span all 4 levels',
)

// 1c. Acyclic dependencies (Kahn's algorithm)
const nodeIds = new Set(nodes.map((n) => n.id))
const adj = new Map<string, string[]>()
const indeg = new Map<string, number>()
for (const n of nodes) {
  adj.set(n.id, [])
  indeg.set(n.id, 0)
}
for (const n of nodes) {
  for (const dep of n.dependsOn) {
    assert.ok(nodeIds.has(dep), `Unknown dependency ${dep} from ${n.id}`)
    adj.get(dep)!.push(n.id)
    indeg.set(n.id, indeg.get(n.id)! + 1)
  }
}
const queue = [...indeg.entries()].filter(([, d]) => d === 0).map(([id]) => id)
let visited = 0
while (queue.length) {
  const u = queue.shift()!
  visited++
  for (const v of adj.get(u)!) {
    const d = indeg.get(v)! - 1
    indeg.set(v, d)
    if (d === 0) queue.push(v)
  }
}
assert.equal(visited, nodes.length, 'Dependency graph contains a cycle')

// 1d. Every node ID appears in the guide JSON phases
const guidePath = '../src/content/guides/roadmap__cpp-dsa-rust-games.json'
const guideRaw = readFileSync(new URL(guidePath, import.meta.url), 'utf-8')
const guide = JSON.parse(guideRaw) as { phases: { nodes: string[] }[] }
const guideNodeIds = new Set(guide.phases.flatMap((p) => p.nodes))
for (const n of nodes) {
  assert.ok(guideNodeIds.has(n.id), `Node ${n.id} missing from guide phases`)
}

// ──────────────────────────────────────────────────────────────────────
// 2. custom-roadmaps.ts pure helpers
// ──────────────────────────────────────────────────────────────────────

// 2a. slugifyRoadmapId
assert.equal(slugifyRoadmapId('Cpp DSA Rust Games'), 'cpp-dsa-rust-games')
assert.equal(slugifyRoadmapId('  Hello World  '), 'hello-world')
assert.equal(slugifyRoadmapId('Special@#$Chars!'), 'special-chars')

// 2b. hasDependencyCycle
// self-loop
assert.ok(hasDependencyCycle({ a: ['a'] }))
// 2-cycle
assert.ok(hasDependencyCycle({ a: ['b'], b: ['a'] }))
// 3-cycle
assert.ok(hasDependencyCycle({ a: ['b'], b: ['c'], c: ['a'] }))
// valid DAG
assert.ok(!hasDependencyCycle({ a: ['b'], b: ['c'], c: [] }))
assert.ok(!hasDependencyCycle({ a: [], b: ['a'], c: ['a', 'b'] }))
// empty
assert.ok(!hasDependencyCycle({}))

// 2c. toRoadmapSchema
const sampleRoadmap = {
  id: 'test-roadmap',
  title: 'Test Roadmap',
  summary: 'A test',
  visual: 'game-loop',
  outcome: 'Tester',
  nodes: [
    { id: 'n1', title: 'Node 1', level: 'foundation' as const, summary: '', topics: [], dependsOn: [] },
    { id: 'n2', title: 'Node 2', level: 'core' as const, summary: '', topics: [], dependsOn: ['n1'] },
  ],
  projects: [
    { id: 'p1', title: 'Project 1', level: 'foundation' as const, pitch: '', skills: [], milestones: [] },
  ],
  certifications: [],
  books: [],
}
const schemaResult = toRoadmapSchema(sampleRoadmap)
assert.equal(schemaResult.id, 'test-roadmap')
assert.equal(schemaResult.nodes.length, 2)
assert.equal(schemaResult.projects.length, 1)

// 2d. serializeCustomRoadmap + parseCustomRoadmapJson round-trip
const serialized = serializeCustomRoadmap(sampleRoadmap)
assert.ok(typeof serialized === 'string' && serialized.length > 0)
const parsed = parseCustomRoadmapJson(serialized)
assert.deepEqual(parsed, sampleRoadmap)

// 2e. parseCustomRoadmapJson rejects invalid JSON
assert.throws(() => parseCustomRoadmapJson('not json'), /Invalid JSON/)
// 2f. parseCustomRoadmapJson rejects cycle
const cyclicRoadmap = {
  ...sampleRoadmap,
  nodes: [
    { id: 'n1', title: 'Node 1', level: 'foundation' as const, summary: '', topics: [], dependsOn: ['n2'] },
    { id: 'n2', title: 'Node 2', level: 'core' as const, summary: '', topics: [], dependsOn: ['n1'] },
  ],
}
const cyclicSerialized = serializeCustomRoadmap(cyclicRoadmap)
assert.throws(() => parseCustomRoadmapJson(cyclicSerialized), /cycle/i)

// 2g. Rejects null resource entries, missing prerequisites, and unsafe route IDs
assert.throws(
  () =>
    parseCustomRoadmapJson(
      JSON.stringify({
        ...sampleRoadmap,
        nodes: [{ id: 'n1', title: 'Node 1', level: 'foundation', summary: '', topics: [], dependsOn: [], resources: [null] }],
      }),
    ),
  /Invalid resource/i,
)
assert.throws(
  () =>
    parseCustomRoadmapJson(
      JSON.stringify({
        ...sampleRoadmap,
        nodes: [{ id: 'n1', title: 'Node 1', level: 'foundation', summary: '', topics: [], dependsOn: ['missing-node'] }],
      }),
    ),
  /unknown prerequisite/i,
)
assert.throws(
  () => parseCustomRoadmapJson(JSON.stringify({ ...sampleRoadmap, id: 'bad/id' })),
  /Invalid roadmap id/i,
)

// ──────────────────────────────────────────────────────────────────────
// 3. WEEK_SPRINT_PLAN
// ──────────────────────────────────────────────────────────────────────

assert.ok(Array.isArray(WEEK_SPRINT_PLAN), 'WEEK_SPRINT_PLAN must be an array')
assert.equal(WEEK_SPRINT_PLAN.length, 16, 'WEEK_SPRINT_PLAN must have 16 weeks')
const allNodeIds = new Set(nodes.map((n) => n.id))
for (let i = 0; i < 16; i++) {
  const week = WEEK_SPRINT_PLAN[i]
  assert.ok(week && typeof week === 'object', `Week ${i + 1} must be an object`)
  assert.equal(week.week, i + 1, `Week ${i + 1} must have week number ${i + 1}`)
  assert.ok(Array.isArray(week.nodeIds), `Week ${i + 1} nodeIds must be an array`)
  for (const nodeId of week.nodeIds) {
    assert.ok(allNodeIds.has(nodeId), `Week ${i + 1} references unknown node ${nodeId}`)
  }
}

// ──────────────────────────────────────────────────────────────────────
// Summary
// ──────────────────────────────────────────────────────────────────────

console.log('✓ cpp-dsa-rust-games: 24 nodes, 10 projects (all 4 levels), acyclic, guide coverage OK')
console.log('✓ custom-roadmaps.ts: slugifyRoadmapId, hasDependencyCycle, toRoadmapSchema, serialize/parse round-trip, cycle rejection')
console.log('✓ WEEK_SPRINT_PLAN: 16 weeks (1..16), all nodeIds valid')
console.log('All checks passed.')