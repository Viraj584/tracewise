import type { RoadmapNodeLite } from '@/content/roadmaps-catalog'

export type LayoutNode = Pick<RoadmapNodeLite, 'id' | 'dependsOn' | 'optional'>

/**
 * Layered DAG layout with PCB-style orthogonal routing.
 * - layers = longest-path depth; flows left→right, or top→bottom when there are many layers
 * - nodes within a layer ordered by barycentre sweeps, snapped to a shared grid so gutters line up
 * - every edge gets its own lane in the channel after its source layer
 * - edges that skip layers travel along the gutter between nodes, never under one
 * - transitive edges are dropped from the drawing (the node panel still lists every prerequisite)
 *
 * Internally everything is computed in (flow, cross) coordinates and mapped to (x, y) at the end.
 */
export const NW = 232
export const NH = 62
const PAD = 24

export type Direction = 'horizontal' | 'vertical'

export interface Edge {
  from: string
  to: string
  d: string
  optional?: boolean
}

export function layoutRoadmap(r: { nodes: LayoutNode[] }, prefer: Direction | 'auto' = 'auto') {
  const byId = new Map(r.nodes.map((n) => [n.id, n]))
  const depth = new Map<string, number>()
  const visit = (n: LayoutNode, stack = new Set<string>()): number => {
    if (depth.has(n.id)) return depth.get(n.id)!
    if (stack.has(n.id)) return 0
    stack.add(n.id)
    const deps = n.dependsOn.map((d) => byId.get(d)).filter(Boolean) as LayoutNode[]
    const d = deps.length ? 1 + Math.max(...deps.map((x) => visit(x, stack))) : 0
    depth.set(n.id, d)
    return d
  }
  r.nodes.forEach((n) => visit(n))

  const layers: string[][] = []
  for (const n of r.nodes) (layers[depth.get(n.id)!] ??= []).push(n.id)
  for (let i = 0; i < layers.length; i++) layers[i] ??= []

  const dir: Direction = prefer !== 'auto' ? prefer : layers.length > 5 ? 'vertical' : 'horizontal'
  const H = dir === 'horizontal'
  // node extent along the flow axis and across it; channel between layers; gutter between siblings
  const F = H ? NW : NH
  const C = H ? NH : NW
  const CHANNEL = H ? 150 : 96
  const GUTTER = H ? 30 : 44
  const STEP_F = F + CHANNEL
  const STEP_C = C + GUTTER

  const children = new Map<string, string[]>()
  for (const n of r.nodes) for (const d of n.dependsOn) if (byId.has(d)) (children.get(d) ?? children.set(d, []).get(d)!).push(n.id)

  // barycentre ordering: alternate forward/backward sweeps
  const slotOf = new Map<string, number>()
  const index = () => layers.forEach((c) => c.forEach((id, i) => slotOf.set(id, i)))
  index()
  const bary = (ids: string[]) => (ids.length ? ids.reduce((s, id) => s + (slotOf.get(id) ?? 0), 0) / ids.length : null)
  for (let sweep = 0; sweep < 6; sweep++) {
    const forward = sweep % 2 === 0
    const order = forward ? layers.map((_, i) => i).slice(1) : layers.map((_, i) => i).slice(0, -1).reverse()
    for (const li of order) {
      const scored = layers[li].map((id, i) => {
        const nb = forward ? byId.get(id)!.dependsOn.filter((d) => byId.has(d)) : children.get(id) ?? []
        return { id, k: bary(nb) ?? i }
      })
      scored.sort((a, b) => a.k - b.k)
      layers[li] = scored.map((s) => s.id)
      index()
    }
  }

  // abstract positions: f = flow coordinate of the node's leading edge, c = cross coordinate
  const maxSlots = Math.max(1, ...layers.map((c) => c.length))
  const ap = new Map<string, { f: number; c: number; layer: number; slot: number }>()
  layers.forEach((l, li) => {
    const offset = Math.floor((maxSlots - l.length) / 2)
    l.forEach((id, i) => ap.set(id, { f: PAD + li * STEP_F, c: PAD + (offset + i) * STEP_C, layer: li, slot: offset + i }))
  })
  const flowLen = PAD * 2 + layers.length * STEP_F - CHANNEL
  const crossLen = PAD * 2 + maxSlots * STEP_C - GUTTER

  const reach = (from: string, target: string): boolean => {
    const stack = [...(children.get(from) ?? [])].filter((c) => c !== target)
    const seen = new Set<string>()
    while (stack.length) {
      const x = stack.pop()!
      if (x === target) return true
      if (seen.has(x)) continue
      seen.add(x)
      stack.push(...(children.get(x) ?? []))
    }
    return false
  }
  type Raw = { from: string; to: string; sc: number; tc: number; optional?: boolean }
  const raw: Raw[] = []
  for (const n of r.nodes)
    for (const d of n.dependsOn)
      if (ap.has(d) && !reach(d, n.id))
        raw.push({ from: d, to: n.id, sc: ap.get(d)!.c + C / 2, tc: ap.get(n.id)!.c + C / 2, optional: n.optional })

  // lanes in each channel, ordered by source then target cross position to minimise lane crossings
  const lane = new Map<string, number>()
  const used = new Map<number, Raw[]>()
  for (const e of raw) for (let g = ap.get(e.from)!.layer; g < ap.get(e.to)!.layer; g++) (used.get(g) ?? used.set(g, []).get(g)!).push(e)
  for (const [g, es] of used) {
    const sorted = [...es].sort((a, b) => a.sc - b.sc || a.tc - b.tc)
    const f0 = PAD + g * STEP_F + F + 14
    const span = CHANNEL - 28
    sorted.forEach((e, i) => lane.set(`${g}|${e.from}|${e.to}`, f0 + (sorted.length === 1 ? span / 2 : (span * i) / (sorted.length - 1))))
  }

  const gutterCount = new Map<number, number>()
  const map = (f: number, c: number): [number, number] => (H ? [f, c] : [c, f])

  const edges: Edge[] = raw.map((e) => {
    const s = ap.get(e.from)!
    const t = ap.get(e.to)!
    const lf = lane.get(`${s.layer}|${e.from}|${e.to}`)!
    const pts: [number, number][] = [[s.f + F, e.sc], [lf, e.sc]]
    if (t.layer - s.layer === 1) {
      pts.push([lf, e.tc])
    } else {
      const k = gutterCount.get(t.slot) ?? 0
      gutterCount.set(t.slot, k + 1)
      const gc = PAD + t.slot * STEP_C - GUTTER / 2 + ((k % 5) - 2) * 4
      const lf2 = lane.get(`${t.layer - 1}|${e.from}|${e.to}`)!
      pts.push([lf, gc], [lf2, gc], [lf2, e.tc])
    }
    pts.push([t.f, e.tc])
    return { from: e.from, to: e.to, d: chamfer(pts.map(([f, c]) => map(f, c)), 7), optional: e.optional }
  })

  const pos = new Map<string, { x: number; y: number }>()
  for (const [id, p] of ap) {
    const [x, y] = map(p.f, p.c)
    pos.set(id, { x, y })
  }
  const [width, height] = H ? [flowLen, crossLen] : [crossLen, flowLen]
  return { pos, width, height, layers, edges, dir }
}

/** Polyline with 45° chamfered corners, like a routed PCB trace. */
function chamfer(pts: [number, number][], c: number) {
  const clean = pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1])
  let d = `M${clean[0][0]} ${clean[0][1]}`
  for (let i = 1; i < clean.length; i++) {
    const [x, y] = clean[i]
    const next = clean[i + 1]
    if (!next) {
      d += ` L${x} ${y}`
      break
    }
    const [px, py] = clean[i - 1]
    const r = Math.min(c, Math.hypot(x - px, y - py) / 2, Math.hypot(next[0] - x, next[1] - y) / 2)
    d += ` L${x - Math.sign(x - px) * r} ${y - Math.sign(y - py) * r} L${x + Math.sign(next[0] - x) * r} ${y + Math.sign(next[1] - y) * r}`
  }
  return d
}
