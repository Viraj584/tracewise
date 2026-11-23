import type { Roadmap, RoadmapNode } from '@/content/schema'

/**
 * Layered DAG layout with PCB-style orthogonal routing.
 * - columns = longest-path depth
 * - rows ordered by barycentre sweeps to reduce crossings, snapped to a shared row grid
 * - every edge gets its own vertical lane in the gap after its source column
 * - edges that skip columns travel along the gutter between rows, never under a node
 */
export const NW = 214
export const NH = 56
export const GAP = 150 // horizontal gap between columns (routing channel)
export const ROWGAP = 30 // vertical gutter between rows
const COL = NW + GAP
const ROW = NH + ROWGAP
const PAD = 24

export interface Edge {
  from: string
  to: string
  d: string
  optional?: boolean
}

export function layoutRoadmap(r: Roadmap) {
  const byId = new Map(r.nodes.map((n) => [n.id, n]))
  const depth = new Map<string, number>()
  const visit = (n: RoadmapNode, stack = new Set<string>()): number => {
    if (depth.has(n.id)) return depth.get(n.id)!
    if (stack.has(n.id)) return 0
    stack.add(n.id)
    const deps = n.dependsOn.map((d) => byId.get(d)).filter(Boolean) as RoadmapNode[]
    const d = deps.length ? 1 + Math.max(...deps.map((x) => visit(x, stack))) : 0
    depth.set(n.id, d)
    return d
  }
  r.nodes.forEach((n) => visit(n))

  const cols: string[][] = []
  for (const n of r.nodes) (cols[depth.get(n.id)!] ??= []).push(n.id)
  for (let i = 0; i < cols.length; i++) cols[i] ??= []

  // children map for downward sweeps
  const children = new Map<string, string[]>()
  for (const n of r.nodes) for (const d of n.dependsOn) if (byId.has(d)) (children.get(d) ?? children.set(d, []).get(d)!).push(n.id)

  // barycentre ordering: alternate forward/backward sweeps
  const rowOf = new Map<string, number>()
  const index = () => cols.forEach((c) => c.forEach((id, i) => rowOf.set(id, i)))
  index()
  const bary = (ids: string[]) => (ids.length ? ids.reduce((s, id) => s + (rowOf.get(id) ?? 0), 0) / ids.length : null)
  for (let sweep = 0; sweep < 6; sweep++) {
    const forward = sweep % 2 === 0
    const order = forward ? cols.map((_, i) => i).slice(1) : cols.map((_, i) => i).slice(0, -1).reverse()
    for (const ci of order) {
      const scored = cols[ci].map((id, i) => {
        const nb = forward ? byId.get(id)!.dependsOn.filter((d) => byId.has(d)) : children.get(id) ?? []
        return { id, k: bary(nb) ?? i }
      })
      scored.sort((a, b) => a.k - b.k)
      cols[ci] = scored.map((s) => s.id)
      index()
    }
  }

  // snap to a shared row grid, centring each column by whole rows so gutters line up across columns
  const maxRows = Math.max(1, ...cols.map((c) => c.length))
  const pos = new Map<string, { x: number; y: number; col: number; row: number }>()
  cols.forEach((c, ci) => {
    const offset = Math.floor((maxRows - c.length) / 2)
    c.forEach((id, i) => pos.set(id, { x: PAD + ci * COL, y: PAD + (offset + i) * ROW, col: ci, row: offset + i }))
  })
  const width = PAD * 2 + cols.length * COL - GAP
  const height = PAD * 2 + maxRows * ROW - ROWGAP

  // collect edges, group by the gap they first enter (gap index = source column)
  type Raw = { from: string; to: string; sy: number; ty: number; optional?: boolean }
  // transitive reduction: drop d→n when n is already reachable from d through another dependency
  const reach = (from: string, target: string, skipDirect: boolean): boolean => {
    const stack = [...(children.get(from) ?? [])].filter((c) => !(skipDirect && c === target))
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
  const raw: Raw[] = []
  for (const n of r.nodes)
    for (const d of n.dependsOn)
      if (pos.has(d) && !reach(d, n.id, true)) raw.push({ from: d, to: n.id, sy: pos.get(d)!.y + NH / 2, ty: pos.get(n.id)!.y + NH / 2, optional: n.optional })

  // lanes: in each gap, edges get distinct x. Sort by source y then target y to minimise lane crossings.
  const laneX = new Map<string, number>() // key `${gap}|${from}|${to}`
  const gapsUsed = new Map<number, Raw[]>()
  for (const e of raw) {
    const sc = pos.get(e.from)!.col
    const tc = pos.get(e.to)!.col
    for (let g = sc; g < tc; g++) (gapsUsed.get(g) ?? gapsUsed.set(g, []).get(g)!).push(e)
  }
  for (const [g, es] of gapsUsed) {
    const sorted = [...es].sort((a, b) => a.sy - b.sy || a.ty - b.ty)
    const x0 = PAD + g * COL + NW + 16
    const span = GAP - 32
    sorted.forEach((e, i) => laneX.set(`${g}|${e.from}|${e.to}`, x0 + (sorted.length === 1 ? span / 2 : (span * i) / (sorted.length - 1))))
  }

  // vertical offset within a gutter so parallel long edges don't overlap
  const gutterLane = new Map<string, number>()
  const gutterCount = new Map<number, number>()

  const edges: Edge[] = raw.map((e) => {
    const s = pos.get(e.from)!
    const t = pos.get(e.to)!
    const pts: [number, number][] = [[s.x + NW, e.sy]]
    const lx = laneX.get(`${s.col}|${e.from}|${e.to}`)!
    pts.push([lx, e.sy])
    if (t.col - s.col === 1) {
      pts.push([lx, e.ty])
    } else {
      // travel along the gutter just above the target row
      const gutterRow = t.row
      const k = gutterCount.get(gutterRow) ?? 0
      gutterCount.set(gutterRow, k + 1)
      const gy = PAD + gutterRow * ROW - ROWGAP / 2 + ((k % 5) - 2) * 4
      gutterLane.set(`${e.from}|${e.to}`, gy)
      pts.push([lx, gy])
      const lastGap = t.col - 1
      const lx2 = laneX.get(`${lastGap}|${e.from}|${e.to}`)!
      pts.push([lx2, gy], [lx2, e.ty])
    }
    pts.push([t.x, e.ty])
    return { from: e.from, to: e.to, d: chamfer(pts, 7), optional: e.optional }
  })

  return { pos, width, height, cols, edges }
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
    const inLen = Math.hypot(x - px, y - py)
    const outLen = Math.hypot(next[0] - x, next[1] - y)
    const r = Math.min(c, inLen / 2, outLen / 2)
    const ax = x - (Math.sign(x - px) * r)
    const ay = y - (Math.sign(y - py) * r)
    const bx = x + Math.sign(next[0] - x) * r
    const by = y + Math.sign(next[1] - y) * r
    d += ` L${ax} ${ay} L${bx} ${by}`
  }
  return d
}
