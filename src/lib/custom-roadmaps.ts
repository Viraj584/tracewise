import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import type { Level, ProjectIdea, Resource, Roadmap, RoadmapNode, VisualId } from '../content/schema'
import { VISUAL_IDS } from '../content/schema'
import { dateKeyOf } from './study-store'

export type DailyBlockId = 'dsa' | 'lang' | 'project' | 'review'

export interface DailyBlockSpec {
  id: DailyBlockId
  label: string
  hours: string
  detail: string
}

export const DAILY_STUDY_BLOCKS: readonly DailyBlockSpec[] = [
  { id: 'dsa', label: 'DSA & puzzles', hours: '2.0 h', detail: 'Fresh morning session, paper first, 30-minute struggle rule' },
  { id: 'lang', label: 'Language study', hours: '1.5 h', detail: 'learncpp.com or Interactive Rust Book with small drills' },
  { id: 'project', label: 'Project building', hours: '3.5 h', detail: 'Hands-on coding in ~/projects/prac under ASan/UBSan or cargo' },
  { id: 'review', label: 'Notes & git wrap-up', hours: '0.5 h', detail: 'Log fixed bugs in notes.md and commit working milestones' },
] as const

export interface CustomRoadmapNode {
  id: string
  title: string
  level: Level
  summary: string
  topics: string[]
  dependsOn: string[]
  optional?: boolean
  week?: number
  resources?: Resource[]
  languages?: string[]
  resourceUrl?: string
  resourceTitle?: string
}

export interface CustomRoadmap {
  id: string
  title: string
  summary: string
  outcome: string
  visual: VisualId
  nodes: CustomRoadmapNode[]
  projects?: ProjectIdea[]
  certifications?: string[]
  books?: string[]
  createdAt?: number
  updatedAt?: number
}

export interface WeekSprintSpec {
  week: number
  phaseIndex: number
  phaseCode: string
  title: string
  focus: string
  targetProject: string
  nodeIds: string[]
  dailyHours: number
}

export interface SprintState {
  activeWeek: number
  startDate: string
  /** YYYY-MM-DD -> daily block completion flags */
  dailyChecks: Record<string, Record<DailyBlockId, boolean>>
  /** custom milestone checks (e.g. w1-cppacademy-done) */
  weekMilestonesDone: Record<string, boolean>
}

export const WEEK_SPRINT_PLAN: readonly WeekSprintSpec[] = [
  {
    week: 1,
    phaseIndex: 0,
    phaseCode: 'P01',
    title: 'Local C++ workflow, debugging & Big-O',
    focus: 'Finish cpp-academy Lessons 22–30, switch to Neovim + clangd + gdb + ASan, solve first CodinGame puzzles.',
    targetProject: 'Number guessing game (vector log) & Minimax Tic-Tac-Toe',
    nodeIds: ['cpp-vectors-local-toolchain', 'gdb-sanitizers-debugging', 'big-o-arrays-strings'],
    dailyHours: 7.5,
  },
  {
    week: 2,
    phaseIndex: 0,
    phaseCode: 'P01',
    title: 'References, pointers, structs & hash maps',
    focus: 'learncpp Ch. 11–13; hash tables, two pointers, sliding window on NeetCode & Codeforces 800–900.',
    targetProject: 'Terminal Sokoban with file-loaded levels & undo stack',
    nodeIds: ['cpp-references-pointers-structs', 'hash-maps-two-pointers-window'],
    dailyHours: 7.5,
  },
  {
    week: 3,
    phaseIndex: 0,
    phaseCode: 'P01',
    title: 'Classes, sorting, binary search & first 2D game',
    focus: 'learncpp Ch. 14–17; custom comparators, Merge/Quick Sort, binary search on answer, install Raylib.',
    targetProject: '2D Pong in C++ and Raylib with delta-time physics',
    nodeIds: ['cpp-classes-sorting-binary-search', 'raylib-2d-game-loop'],
    dailyHours: 7.5,
  },
  {
    week: 4,
    phaseIndex: 0,
    phaseCode: 'P01',
    title: 'Heap memory, stacks, queues & backtracking',
    focus: 'learncpp Ch. 18–20; stack vs heap, monotonic stack, recursion/backtracking, Advent of Code Days 1–8.',
    targetProject: 'Breakout / Brick Breaker in C++ and Raylib with particles',
    nodeIds: ['stack-heap-dynamic-memory', 'stacks-queues-recursion-backtracking'],
    dailyHours: 7.5,
  },
  {
    week: 5,
    phaseIndex: 1,
    phaseCode: 'P02',
    title: 'RAII, move semantics, smart pointers & trees',
    focus: 'learncpp Ch. 21–22 (unique_ptr bridge to Rust); linked lists, binary trees, BSTs, CSES Introductory.',
    targetProject: 'Manual linked list & binary tree traversal visualizer exercises',
    nodeIds: ['cpp-raii-move-smart-pointers', 'linked-lists-binary-trees-bst'],
    dailyHours: 7.5,
  },
  {
    week: 6,
    phaseIndex: 1,
    phaseCode: 'P02',
    title: 'Polymorphism, CMake, heaps, tries & graphs',
    focus: 'learncpp Ch. 23–25 & CMake; priority queues, tries, adjacency lists, BFS/DFS on CSES Graph Algorithms.',
    targetProject: 'Multi-file CMake setup + CSES grid graph solvers',
    nodeIds: ['heaps-tries-graph-traversals'],
    dailyHours: 7.5,
  },
  {
    week: 7,
    phaseIndex: 1,
    phaseCode: 'P02',
    title: 'Shortest paths, DSU & pathfinding visualizer sprint',
    focus: 'Dijkstra, A* heuristic search, Union-Find (DSU), Kruskal MST on CSES while shipping the visualizer.',
    targetProject: 'Interactive Maze Generator & BFS/DFS/Dijkstra/A* Visualizer',
    nodeIds: ['shortest-paths-dsu-astar'],
    dailyHours: 7.5,
  },
  {
    week: 8,
    phaseIndex: 1,
    phaseCode: 'P02',
    title: 'Ray Tracing in One Weekend (part 1) & 1D DP',
    focus: 'Build vec3, rays, hittable spheres, antialiasing, and diffuse/metal materials alongside CSES 1D DP.',
    targetProject: 'C++ path tracer core renderer (PPM image output)',
    nodeIds: ['cmake-polymorphism-ray-tracing', 'dynamic-programming-cses'],
    dailyHours: 7.5,
  },
  {
    week: 9,
    phaseIndex: 1,
    phaseCode: 'P02',
    title: 'Ray tracer glass/camera, multithreading & 2D DP',
    focus: 'Finish dielectrics, defocus blur, add std::thread scanline speedup; 2D grid DP, knapsack & LCS on CSES.',
    targetProject: 'Multithreaded final scene render + benchmark comparison',
    nodeIds: ['cmake-polymorphism-ray-tracing', 'cpp-multithreading-perf-basics', 'dynamic-programming-cses'],
    dailyHours: 7.5,
  },
  {
    week: 10,
    phaseIndex: 2,
    phaseCode: 'P03',
    title: 'Rust ownership, borrowing, slices & enums',
    focus: 'Interactive Rust Book Ch. 1–8 + first 50% of Rustlings; keep 1.5h/day C++ DSA warm.',
    targetProject: 'Idiomatic CLI Wordle or Sokoban in Rust (zero panics)',
    nodeIds: ['rust-ownership-borrowing-enums'],
    dailyHours: 7.5,
  },
  {
    week: 11,
    phaseIndex: 2,
    phaseCode: 'P03',
    title: 'Traits, lifetimes, iterators & cargo testing',
    focus: 'Interactive Rust Book Ch. 9–15, finish Rustlings 100%, 8–10 Exercism Rust tracks.',
    targetProject: 'Fast CLI search/log utility in Rust with cargo test suite',
    nodeIds: ['rust-traits-lifetimes-iterators'],
    dailyHours: 7.5,
  },
  {
    week: 12,
    phaseIndex: 2,
    phaseCode: 'P03',
    title: 'CHIP-8 emulator core (memory, CPU & opcodes)',
    focus: 'Implement 4KB RAM, registers V0–VF, stack, timers, and match-based opcode decoder in Rust.',
    targetProject: 'CHIP-8 CPU core passing opcode unit tests',
    nodeIds: ['rust-chip8-emulator-architecture'],
    dailyHours: 7.5,
  },
  {
    week: 13,
    phaseIndex: 2,
    phaseCode: 'P03',
    title: 'CHIP-8 framebuffer, input, audio & ROM playback',
    focus: 'Wire 64×32 display, 16-key hex keypad, and audio timer using macroquad or sdl2; play classic ROMs.',
    targetProject: 'Playable CHIP-8 emulator running Pong, Tetris & Space Invaders',
    nodeIds: ['rust-chip8-emulator-architecture'],
    dailyHours: 7.5,
  },
  {
    week: 14,
    phaseIndex: 3,
    phaseCode: 'P04',
    title: 'Capstone kickoff + intervals, greedy & bitmasking',
    focus: 'Start Rust Roguelike (dungeon gen + FOV) or CodinGame Bot AI; study intervals, greedy & bit manipulation.',
    targetProject: 'Procedural dungeon map + FOV raycasting or Bronze/Silver bot',
    nodeIds: ['rust-roguelike-ecs-fov', 'intervals-greedy-bit-manipulation'],
    dailyHours: 7.5,
  },
  {
    week: 15,
    phaseIndex: 3,
    phaseCode: 'P04',
    title: 'Game AI (Minimax / MCTS) & capstone systems',
    focus: 'Implement A* monster chasing, combat/inventory or alpha-beta/MCTS search; 3 timed DSA mock sets.',
    targetProject: 'Full playable dungeon loop or Gold-league CodinGame AI bot',
    nodeIds: ['game-ai-minimax-mcts', 'timed-dsa-problem-solving'],
    dailyHours: 7.5,
  },
  {
    week: 16,
    phaseIndex: 3,
    phaseCode: 'P04',
    title: 'Capstone polish, portfolio & Month 5+ ML bridge',
    focus: 'Ship polished README/GIFs, timed DSA verification, and prepare optional Month 5+ Python/C++ ML track.',
    targetProject: 'Shipped capstone release + optional from-scratch C++/Rust MLP plan',
    nodeIds: ['timed-dsa-problem-solving', 'ml-from-scratch-bridge'],
    dailyHours: 7.5,
  },
] as const

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const VALID_LEVELS = new Set<Level>(['foundation', 'core', 'advanced', 'expert'])
const VALID_VISUALS = new Set<string>(VISUAL_IDS)
const VALID_RESOURCE_KINDS = new Set<Resource['kind']>(['book', 'docs', 'course', 'video', 'tool', 'article', 'practice'])
const SAFE_ROUTE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Convert any title into a clean kebab-case roadmap or node slug. */
export function slugifyRoadmapId(title: string): string {
  const cleaned = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return cleaned || 'custom-roadmap'
}

/**
 * Detect directed dependency cycles using Kahn's topological sort.
 * Accepts either an adjacency map (`{ nodeId: dependsOn[] }`) or a list of nodes.
 */
export function hasDependencyCycle(
  input: Record<string, string[]> | ReadonlyArray<Pick<CustomRoadmapNode, 'id' | 'dependsOn'>>,
): boolean {
  const entries: Array<[string, string[]]> = Array.isArray(input)
    ? input.map((n) => [n.id, n.dependsOn ?? []])
    : Object.entries(input)

  if (entries.length === 0) return false

  const ids = new Set(entries.map(([id]) => id))
  const adj = new Map<string, string[]>()
  const indeg = new Map<string, number>()

  for (const [id] of entries) {
    adj.set(id, [])
    indeg.set(id, 0)
  }

  for (const [id, deps] of entries) {
    for (const dep of deps) {
      if (dep === id) return true
      if (!ids.has(dep)) continue
      adj.get(dep)!.push(id)
      indeg.set(id, (indeg.get(id) ?? 0) + 1)
    }
  }

  const queue: string[] = []
  for (const [id, deg] of indeg.entries()) {
    if (deg === 0) queue.push(id)
  }

  let visited = 0
  while (queue.length > 0) {
    const u = queue.shift()!
    visited++
    for (const v of adj.get(u) ?? []) {
      const nextDeg = (indeg.get(v) ?? 0) - 1
      indeg.set(v, nextDeg)
      if (nextDeg === 0) queue.push(v)
    }
  }

  return visited !== entries.length
}

/** Convert a CustomRoadmap into Tracewise's canonical Roadmap schema for PCB layout & rendering. */
export function toRoadmapSchema(custom: CustomRoadmap): Roadmap {
  const validNodeIds = new Set(custom.nodes.map((n) => n.id))
  const nodes: RoadmapNode[] = custom.nodes.map((n) => {
    const resources: Resource[] = (n.resources ?? []).filter(
      (r): r is Resource => Boolean(r && typeof r === 'object' && typeof r.title === 'string'),
    )
    if (n.resourceUrl && !resources.some((r) => r.url === n.resourceUrl)) {
      resources.push({
        title: n.resourceTitle?.trim() || n.title,
        kind: 'docs',
        url: n.resourceUrl,
        free: true,
      })
    }
    const out: RoadmapNode = {
      id: n.id,
      title: n.title,
      level: VALID_LEVELS.has(n.level) ? n.level : 'foundation',
      summary: n.summary,
      topics: n.topics,
      dependsOn: n.dependsOn.filter((dep) => dep !== n.id && validNodeIds.has(dep)),
    }
    if (n.optional) out.optional = true
    if (resources.length > 0) out.resources = resources
    if (n.languages?.length) out.languages = n.languages
    return out
  })

  return {
    id: custom.id,
    title: custom.title,
    summary: custom.summary,
    visual: VALID_VISUALS.has(custom.visual) ? custom.visual : 'game-loop',
    outcome: custom.outcome,
    nodes,
    projects: custom.projects ?? [],
    certifications: custom.certifications ?? [],
    books: custom.books ?? [],
  }
}

/** Serialize a custom roadmap as formatted JSON for export/sharing. */
export function serializeCustomRoadmap(custom: CustomRoadmap): string {
  return JSON.stringify(custom, null, 2)
}

/**
 * Parse and validate a custom roadmap JSON string.
 * Throws descriptive errors for invalid JSON, missing fields, or dependency cycles.
 */
export function parseCustomRoadmapJson(raw: string): CustomRoadmap {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Invalid JSON: check brackets, quotes, and trailing commas.')
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid roadmap format: expected a JSON object.')
  }

  const obj = parsed as Record<string, unknown>
  const title = typeof obj.title === 'string' ? obj.title.trim() : ''
  if (!title) {
    throw new Error('Invalid roadmap: missing non-empty "title".')
  }

  const rawId = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : slugifyRoadmapId(title)
  if (FORBIDDEN_KEYS.has(rawId) || !SAFE_ROUTE_ID.test(rawId)) {
    throw new Error('Invalid roadmap id: use lowercase letters, numbers, and hyphens only.')
  }

  if (!Array.isArray(obj.nodes)) {
    throw new Error('Invalid roadmap: "nodes" must be an array.')
  }

  const seenIds = new Set<string>()
  const nodes: CustomRoadmapNode[] = obj.nodes.map((entry, idx) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error(`Invalid node at index ${idx}.`)
    }
    const n = entry as Record<string, unknown>
    const nodeTitle = typeof n.title === 'string' ? n.title.trim() : ''
    const nodeId = typeof n.id === 'string' && n.id.trim() ? n.id.trim() : slugifyRoadmapId(nodeTitle || `node-${idx + 1}`)
    if (!nodeTitle || FORBIDDEN_KEYS.has(nodeId) || !SAFE_ROUTE_ID.test(nodeId) || seenIds.has(nodeId)) {
      throw new Error(`Invalid or duplicate node "${nodeId}".`)
    }
    seenIds.add(nodeId)
    const level = typeof n.level === 'string' && VALID_LEVELS.has(n.level as Level) ? (n.level as Level) : 'foundation'
    const topics = Array.isArray(n.topics) ? n.topics.filter((t): t is string => typeof t === 'string') : []
    const dependsOn = Array.isArray(n.dependsOn) ? n.dependsOn.filter((d): d is string => typeof d === 'string') : []
    const node: CustomRoadmapNode = {
      id: nodeId,
      title: nodeTitle,
      level,
      summary: typeof n.summary === 'string' ? n.summary : '',
      topics,
      dependsOn,
    }
    if (n.optional === true) node.optional = true
    if (typeof n.week === 'number' && Number.isFinite(n.week)) node.week = n.week
    if (typeof n.resourceUrl === 'string' && n.resourceUrl.trim()) node.resourceUrl = n.resourceUrl.trim()
    if (typeof n.resourceTitle === 'string' && n.resourceTitle.trim()) node.resourceTitle = n.resourceTitle.trim()
    if (n.resources !== undefined) {
      if (!Array.isArray(n.resources)) {
        throw new Error(`Invalid resources array on node "${nodeId}".`)
      }
      const parsedResources: Resource[] = n.resources.map((res, rIdx) => {
        if (!res || typeof res !== 'object' || Array.isArray(res)) {
          throw new Error(`Invalid resource at index ${rIdx} on node "${nodeId}".`)
        }
        const r = res as Record<string, unknown>
        const rTitle = typeof r.title === 'string' ? r.title.trim() : ''
        if (!rTitle) {
          throw new Error(`Missing resource title at index ${rIdx} on node "${nodeId}".`)
        }
        const kind = typeof r.kind === 'string' && VALID_RESOURCE_KINDS.has(r.kind as Resource['kind']) ? (r.kind as Resource['kind']) : 'docs'
        const cleanRes: Resource = { title: rTitle, kind }
        if (typeof r.author === 'string' && r.author.trim()) cleanRes.author = r.author.trim()
        if (typeof r.url === 'string' && r.url.trim()) cleanRes.url = r.url.trim()
        if (typeof r.free === 'boolean') cleanRes.free = r.free
        if (typeof r.note === 'string' && r.note.trim()) cleanRes.note = r.note.trim()
        return cleanRes
      })
      node.resources = parsedResources
    }
    if (Array.isArray(n.languages)) node.languages = n.languages.filter((l): l is string => typeof l === 'string')
    return node
  })

  for (const node of nodes) {
    for (const dep of node.dependsOn) {
      if (!seenIds.has(dep)) {
        throw new Error(`Invalid dependency: node "${node.id}" references unknown prerequisite "${dep}".`)
      }
    }
  }

  if (hasDependencyCycle(nodes)) {
    throw new Error('Invalid roadmap: dependency graph contains a cycle.')
  }

  const visual = typeof obj.visual === 'string' && VALID_VISUALS.has(obj.visual) ? (obj.visual as VisualId) : 'game-loop'
  const out: CustomRoadmap = {
    id: rawId,
    title,
    summary: typeof obj.summary === 'string' ? obj.summary : '',
    visual,
    outcome: typeof obj.outcome === 'string' ? obj.outcome : '',
    nodes,
  }
  if (Array.isArray(obj.projects)) out.projects = obj.projects as ProjectIdea[]
  if (Array.isArray(obj.certifications)) out.certifications = obj.certifications.filter((c): c is string => typeof c === 'string')
  if (Array.isArray(obj.books)) out.books = obj.books.filter((b): b is string => typeof b === 'string')
  if (typeof obj.createdAt === 'number') out.createdAt = obj.createdAt
  if (typeof obj.updatedAt === 'number') out.updatedAt = obj.updatedAt
  return out
}

/** Non-throwing wrapper around parseCustomRoadmapJson for interactive forms. */
export function tryParseCustomRoadmapJson(raw: string): { ok: true; roadmap: CustomRoadmap } | { ok: false; error: string } {
  try {
    return { ok: true, roadmap: parseCustomRoadmapJson(raw) }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid roadmap JSON.' }
  }
}

const memoryStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
}

const safeStorage = createJSONStorage(() =>
  typeof window !== 'undefined' && window.localStorage ? window.localStorage : memoryStorage,
)

function defaultSprint(): SprintState {
  return {
    activeWeek: 1,
    startDate: dateKeyOf(),
    dailyChecks: {},
    weekMilestonesDone: {},
  }
}

export interface CustomRoadmapsStore {
  roadmaps: CustomRoadmap[]
  sprint: SprintState
  genaiSprint: SprintState
  createRoadmap: (input: { title: string; summary: string; outcome: string; visual?: VisualId; nodes?: CustomRoadmapNode[] }) => CustomRoadmap
  updateRoadmap: (id: string, patch: Partial<Omit<CustomRoadmap, 'id'>>) => void
  deleteRoadmap: (id: string) => void
  duplicateFromTemplate: (source: Roadmap, customTitle?: string) => CustomRoadmap
  addNode: (roadmapId: string, node: Omit<CustomRoadmapNode, 'id'> & { id?: string }) => { ok: true; node: CustomRoadmapNode } | { ok: false; error: string }
  updateNode: (roadmapId: string, nodeId: string, patch: Partial<Omit<CustomRoadmapNode, 'id'>>) => { ok: true } | { ok: false; error: string }
  removeNode: (roadmapId: string, nodeId: string) => void
  moveNode: (roadmapId: string, nodeId: string, direction: 'up' | 'down') => void
  setActiveWeek: (week: number, roadmapId?: string) => void
  toggleDailyBlock: (block: DailyBlockId, dayKey?: string, roadmapId?: string) => void
  toggleWeekMilestone: (milestoneId: string, roadmapId?: string) => void
  importRoadmapJson: (raw: string) => { ok: true; roadmap: CustomRoadmap } | { ok: false; error: string }
  resetSprint: (roadmapId?: string) => void
}

function uniqueId(base: string, existing: Set<string>): string {
  const safe = FORBIDDEN_KEYS.has(base) ? 'custom-path' : base
  if (!existing.has(safe)) return safe
  let n = 2
  while (existing.has(`${safe}-${n}`)) n++
  return `${safe}-${n}`
}

export const useCustomRoadmaps = create<CustomRoadmapsStore>()(
  persist(
    (set, get) => ({
      roadmaps: [],
      sprint: defaultSprint(),
      genaiSprint: defaultSprint(),

      createRoadmap: (input) => {
        const now = Date.now()
        const existing = new Set(get().roadmaps.map((r) => r.id))
        const id = uniqueId(slugifyRoadmapId(input.title), existing)
        const roadmap: CustomRoadmap = {
          id,
          title: input.title.trim() || 'Untitled custom path',
          summary: input.summary.trim(),
          outcome: input.outcome.trim(),
          visual: input.visual && VALID_VISUALS.has(input.visual) ? input.visual : 'game-loop',
          nodes: input.nodes ?? [],
          projects: [],
          certifications: [],
          books: [],
          createdAt: now,
          updatedAt: now,
        }
        set((s) => ({ roadmaps: [roadmap, ...s.roadmaps] }))
        return roadmap
      },

      updateRoadmap: (id, patch) =>
        set((s) => ({
          roadmaps: s.roadmaps.map((r) =>
            r.id === id ? { ...r, ...patch, id: r.id, updatedAt: Date.now() } : r,
          ),
        })),

      deleteRoadmap: (id) =>
        set((s) => ({ roadmaps: s.roadmaps.filter((r) => r.id !== id) })),

      duplicateFromTemplate: (source, customTitle) => {
        const now = Date.now()
        const existing = new Set(get().roadmaps.map((r) => r.id))
        const title = (customTitle?.trim() || `${source.title} (custom)`).trim()
        const id = uniqueId(slugifyRoadmapId(title), existing)
        const copy: CustomRoadmap = {
          id,
          title,
          summary: source.summary,
          outcome: source.outcome,
          visual: source.visual,
          nodes: source.nodes.map((n) => ({
            id: n.id,
            title: n.title,
            level: n.level,
            summary: n.summary,
            topics: [...n.topics],
            dependsOn: [...n.dependsOn],
            optional: n.optional,
            resources: n.resources ? [...n.resources] : undefined,
            languages: n.languages ? [...n.languages] : undefined,
          })),
          projects: source.projects.map((p) => ({ ...p, skills: [...p.skills], milestones: p.milestones ? [...p.milestones] : undefined })),
          certifications: [...source.certifications],
          books: [...source.books],
          createdAt: now,
          updatedAt: now,
        }
        set((s) => ({ roadmaps: [copy, ...s.roadmaps] }))
        return copy
      },

      addNode: (roadmapId, input) => {
        const target = get().roadmaps.find((r) => r.id === roadmapId)
        if (!target) return { ok: false, error: 'Custom roadmap not found.' }
        const existingIds = new Set(target.nodes.map((n) => n.id))
        const id = uniqueId(slugifyRoadmapId(input.id || input.title), existingIds)
        const node: CustomRoadmapNode = {
          id,
          title: input.title.trim(),
          level: input.level,
          summary: input.summary.trim(),
          topics: input.topics.filter((t) => t.trim().length > 0),
          dependsOn: input.dependsOn.filter((d) => existingIds.has(d) && d !== id),
          optional: input.optional,
          week: input.week,
          resourceUrl: input.resourceUrl?.trim() || undefined,
          resourceTitle: input.resourceTitle?.trim() || undefined,
        }
        const nextNodes = [...target.nodes, node]
        if (hasDependencyCycle(nextNodes)) {
          return { ok: false, error: 'Cannot add node: dependency graph would contain a cycle.' }
        }
        set((s) => ({
          roadmaps: s.roadmaps.map((r) =>
            r.id === roadmapId ? { ...r, nodes: nextNodes, updatedAt: Date.now() } : r,
          ),
        }))
        return { ok: true, node }
      },

      updateNode: (roadmapId, nodeId, patch) => {
        const target = get().roadmaps.find((r) => r.id === roadmapId)
        if (!target) return { ok: false, error: 'Custom roadmap not found.' }
        const nextNodes = target.nodes.map((n) =>
          n.id === nodeId ? { ...n, ...patch, id: n.id } : n,
        )
        if (hasDependencyCycle(nextNodes)) {
          return { ok: false, error: 'Dependency update creates a cycle.' }
        }
        set((s) => ({
          roadmaps: s.roadmaps.map((r) =>
            r.id === roadmapId ? { ...r, nodes: nextNodes, updatedAt: Date.now() } : r,
          ),
        }))
        return { ok: true }
      },

      removeNode: (roadmapId, nodeId) =>
        set((s) => ({
          roadmaps: s.roadmaps.map((r) =>
            r.id === roadmapId
              ? {
                  ...r,
                  nodes: r.nodes
                    .filter((n) => n.id !== nodeId)
                    .map((n) => ({ ...n, dependsOn: n.dependsOn.filter((d) => d !== nodeId) })),
                  updatedAt: Date.now(),
                }
              : r,
          ),
        })),

      moveNode: (roadmapId, nodeId, direction) =>
        set((s) => ({
          roadmaps: s.roadmaps.map((r) => {
            if (r.id !== roadmapId) return r
            const idx = r.nodes.findIndex((n) => n.id === nodeId)
            if (idx < 0) return r
            const swap = direction === 'up' ? idx - 1 : idx + 1
            if (swap < 0 || swap >= r.nodes.length) return r
            const next = [...r.nodes]
            ;[next[idx], next[swap]] = [next[swap], next[idx]]
            return { ...r, nodes: next, updatedAt: Date.now() }
          }),
        })),

      setActiveWeek: (week, roadmapId) =>
        set((s) => {
          const isGenai = roadmapId === 'genai-langchain-mastery'
          const key = isGenai ? 'genaiSprint' : 'sprint'
          const maxWeek = isGenai ? 12 : 16
          const prev = s[key] ?? defaultSprint()
          return {
            [key]: {
              ...prev,
              activeWeek: Math.max(1, Math.min(maxWeek, Math.round(week))),
            },
          }
        }),

      toggleDailyBlock: (block, dayKey = dateKeyOf(), roadmapId) =>
        set((s) => {
          const key = roadmapId === 'genai-langchain-mastery' ? 'genaiSprint' : 'sprint'
          const prev = s[key] ?? defaultSprint()
          const prevDay = prev.dailyChecks[dayKey] ?? { dsa: false, lang: false, project: false, review: false }
          return {
            [key]: {
              ...prev,
              dailyChecks: {
                ...prev.dailyChecks,
                [dayKey]: { ...prevDay, [block]: !prevDay[block] },
              },
            },
          }
        }),

      toggleWeekMilestone: (milestoneId, roadmapId) =>
        set((s) => {
          const key = roadmapId === 'genai-langchain-mastery' ? 'genaiSprint' : 'sprint'
          const prev = s[key] ?? defaultSprint()
          return {
            [key]: {
              ...prev,
              weekMilestonesDone: {
                ...prev.weekMilestonesDone,
                [milestoneId]: !prev.weekMilestonesDone[milestoneId],
              },
            },
          }
        }),

      importRoadmapJson: (raw) => {
        const res = tryParseCustomRoadmapJson(raw)
        if (!res.ok) return res
        const existing = new Set(get().roadmaps.map((r) => r.id))
        const now = Date.now()
        const imported: CustomRoadmap = {
          ...res.roadmap,
          id: uniqueId(res.roadmap.id, existing),
          createdAt: res.roadmap.createdAt ?? now,
          updatedAt: now,
        }
        set((s) => ({ roadmaps: [imported, ...s.roadmaps] }))
        return { ok: true, roadmap: imported }
      },

      resetSprint: (roadmapId) =>
        set(() =>
          roadmapId === 'genai-langchain-mastery'
            ? { genaiSprint: defaultSprint() }
            : { sprint: defaultSprint() },
        ),
    }),
    {
      name: 'tracewise-custom-roadmaps',
      version: 1,
      storage: safeStorage,
    },
  ),
)
