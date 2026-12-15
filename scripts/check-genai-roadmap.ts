/** Run with node --import tsx scripts/check-genai-roadmap.ts */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { roadmap } from '../src/content/roadmaps/genai-langchain-mastery.ts'

// ──────────────────────────────────────────────────────────────────────
// 1. genai-langchain-mastery roadmap structure
// ──────────────────────────────────────────────────────────────────────

const nodes = roadmap.nodes
const projects = roadmap.projects

// 1a. >= 20 nodes (expected 24)
assert.ok(nodes.length >= 20, `Expected >= 20 nodes, got ${nodes.length}`)
assert.equal(nodes.length, 24, `Expected exactly 24 nodes, got ${nodes.length}`)

// 1b. >= 8 projects across all 4 levels (expected 10)
assert.ok(projects.length >= 8, `Expected >= 8 projects, got ${projects.length}`)
assert.equal(projects.length, 10, `Expected exactly 10 projects, got ${projects.length}`)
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
const guidePath = '../src/content/guides/roadmap__genai-langchain-mastery.json'
const guideRaw = readFileSync(new URL(guidePath, import.meta.url), 'utf-8')
const guide = JSON.parse(guideRaw) as {
  phases: { title: string; nodes: string[] }[]
  stages: { hours: number; learn: unknown[]; steps: string[]; doneWhen: string[] }[]
}
const guideNodeIds = new Set(guide.phases.flatMap((p) => p.nodes))
for (const n of nodes) {
  assert.ok(guideNodeIds.has(n.id), `Node ${n.id} missing from guide phases`)
}
// Guide has exactly 4 phases
assert.equal(guide.phases.length, 4, `Guide must have 4 phases, got ${guide.phases.length}`)
// Guide has exactly 4 stages (foundation, core, advanced, expert)
assert.equal(guide.stages.length, 4, `Guide must have 4 stages, got ${guide.stages.length}`)

// ──────────────────────────────────────────────────────────────────────
// 2. genai-sprint-plan.ts exports
// ──────────────────────────────────────────────────────────────────────

const {
  GENAI_PHASE_META,
  GENAI_DAILY_BLOCKS,
  GENAI_WEEK_SPRINT_PLAN,
} = await import('../src/lib/genai-sprint-plan.ts')

// 2a. GENAI_PHASE_META: 4 phases (P01..P04), starting at weeks 1, 4, 7, 10
assert.ok(Array.isArray(GENAI_PHASE_META), 'GENAI_PHASE_META must be an array')
assert.equal(GENAI_PHASE_META.length, 4, 'GENAI_PHASE_META must have 4 phases')
const expectedPhaseCodes = ['P01', 'P02', 'P03', 'P04']
const expectedStartWeeks = [1, 4, 7, 10]
for (let i = 0; i < 4; i++) {
  const phase = GENAI_PHASE_META[i]
  assert.ok(phase && typeof phase === 'object', `Phase ${i + 1} must be an object`)
  assert.equal(phase.code, expectedPhaseCodes[i], `Phase ${i + 1} code must be ${expectedPhaseCodes[i]}`)
  assert.equal(phase.startWeek, expectedStartWeeks[i], `Phase ${i + 1} must start at week ${expectedStartWeeks[i]}`)
  assert.ok(typeof phase.label === 'string' && phase.label.length > 0, `Phase ${i + 1} must have a label`)
  assert.ok(typeof phase.weeks === 'number' && phase.weeks > 0, `Phase ${i + 1} must have weeks > 0`)
}

// 2b. GENAI_DAILY_BLOCKS: 4 blocks (dsa, lang, project, review) with hours 1.5, 1.5, 4, 0.5
assert.ok(Array.isArray(GENAI_DAILY_BLOCKS), 'GENAI_DAILY_BLOCKS must be an array')
assert.equal(GENAI_DAILY_BLOCKS.length, 4, 'GENAI_DAILY_BLOCKS must have 4 blocks')
const expectedBlocks = [
  { id: 'dsa', hours: 1.5 },
  { id: 'lang', hours: 1.5 },
  { id: 'project', hours: 4 },
  { id: 'review', hours: 0.5 },
]
for (let i = 0; i < 4; i++) {
  const block = GENAI_DAILY_BLOCKS[i]
  assert.ok(block && typeof block === 'object', `Block ${i + 1} must be an object`)
  assert.equal(block.id, expectedBlocks[i].id, `Block ${i + 1} id must be ${expectedBlocks[i].id}`)
  assert.equal(block.hours, expectedBlocks[i].hours, `Block ${i + 1} hours must be ${expectedBlocks[i].hours}`)
}

// 2c. GENAI_WEEK_SPRINT_PLAN: exactly 12 weeks (1..12), every nodeId exists in roadmap, all 24 nodes covered
assert.ok(Array.isArray(GENAI_WEEK_SPRINT_PLAN), 'GENAI_WEEK_SPRINT_PLAN must be an array')
assert.equal(GENAI_WEEK_SPRINT_PLAN.length, 12, 'GENAI_WEEK_SPRINT_PLAN must have 12 weeks')
const allNodeIds = new Set(nodes.map((n) => n.id))
const coveredNodeIds = new Set<string>()
for (let i = 0; i < 12; i++) {
  const week = GENAI_WEEK_SPRINT_PLAN[i]
  assert.ok(week && typeof week === 'object', `Week ${i + 1} must be an object`)
  assert.equal(week.week, i + 1, `Week ${i + 1} must have week number ${i + 1}`)
  assert.ok(Array.isArray(week.nodeIds), `Week ${i + 1} nodeIds must be an array`)
  assert.equal(week.dailyHours, 7.5, `Week ${i + 1} must have dailyHours: 7.5`)
  for (const nodeId of week.nodeIds) {
    assert.ok(allNodeIds.has(nodeId), `Week ${i + 1} references unknown node ${nodeId}`)
    coveredNodeIds.add(nodeId)
  }
}
// All 24 roadmap nodes must be covered across the 12 weeks
assert.equal(coveredNodeIds.size, 24, `All 24 nodes must be covered, got ${coveredNodeIds.size}`)
for (const nodeId of allNodeIds) {
  assert.ok(coveredNodeIds.has(nodeId), `Node ${nodeId} is not covered in any week`)
}

// ──────────────────────────────────────────────────────────────────────
// Summary
// ──────────────────────────────────────────────────────────────────────

console.log('✓ genai-langchain-mastery: 24 nodes, 10 projects (all 4 levels), acyclic, guide coverage OK (4 phases, 4 stages)')
console.log('✓ genai-sprint-plan.ts: GENAI_PHASE_META (4 phases P01..P04), GENAI_DAILY_BLOCKS (4 blocks), GENAI_WEEK_SPRINT_PLAN (12 weeks, all 24 nodes covered, 7.5h/day)')
console.log('All checks passed.')