/**
 * Trace contract for algorithm animations.
 *
 * A tracer is a pure function that runs the algorithm on a small fixed input and records a Frame at every
 * meaningful moment. The Stage renders any frame; the Player steps through them. Tracers never touch the DOM.
 *
 * Layers are optional and can be combined: e.g. Dijkstra = graph + an array of distances,
 * LCS = grid + two arrays for the strings, heap sort = graph (tree view) + array.
 */

/** Semantic highlight. Each maps to one design token in the Stage. */
export type Tone =
  | 'active' // the element being worked on right now
  | 'compare' // being compared / read
  | 'swap' // being written / moved
  | 'frontier' // queued, on the stack, candidate
  | 'visited' // processed, settled
  | 'done' // final, in its sorted / correct place
  | 'found' // the answer
  | 'muted' // discarded / out of range

export interface ArrayLayer {
  /** heading shown left of the row, e.g. "a", "dist", "lps" */
  label?: string
  values: (number | string | null)[]
  /** stable identity per cell so moved items slide instead of morphing (sorting). Defaults to index. */
  ids?: (string | number)[]
  tones?: Record<number, Tone>
  /** named pointers drawn under cells: { lo: 0, mid: 4, hi: 9 } */
  pointers?: Record<string, number>
  /** draw as bars scaled by value (numbers only) */
  bars?: boolean
  /** shaded spans, e.g. the current window or a partition */
  ranges?: { from: number; to: number; tone: Tone; label?: string }[]
  /** custom index labels; defaults to 0..n-1 */
  indexLabels?: (string | number)[]
}

export interface GridLayer {
  label?: string
  cells: (number | string | null)[][]
  /** key "r,c" */
  tones?: Record<string, Tone>
  rowLabels?: (string | number)[]
  colLabels?: (string | number)[]
  /** draw arrows from these cells into the active cell, e.g. the DP dependencies */
  arrows?: { from: [number, number]; to: [number, number] }[]
}

export interface GraphNode {
  id: string
  /** 0..100 in both axes; use treeLayout() for trees */
  x: number
  y: number
  label?: string
}
export interface GraphEdge {
  from: string
  to: string
  /** weight / capacity label */
  w?: number | string
  directed?: boolean
}
export interface GraphLayer {
  label?: string
  nodes: GraphNode[]
  edges: GraphEdge[]
  nodeTones?: Record<string, Tone>
  /** key `${from}-${to}` (as written in edges) */
  edgeTones?: Record<string, Tone>
  /** small text above a node: distance, rank, colour, low-link */
  badges?: Record<string, string | number>
  /** draw edges without arrowheads even if directed (trees) */
  plain?: boolean
  /** intrinsic node colour, independent of the tone (red-black trees, 2-colouring). The tone then shows as a ring. */
  nodeKind?: Record<string, 'red' | 'black'>
}

export interface Frame {
  /** one plain sentence: what is happening and why */
  note: string
  /** 0-based index into Trace.pseudo to highlight */
  line?: number
  arrays?: ArrayLayer[]
  grid?: GridLayer
  graph?: GraphLayer
  /** watch panel: loop variables, running totals */
  vars?: Record<string, string | number | boolean>
}

export interface Trace {
  /** describes the fixed input, e.g. "Sorted array of 10 numbers, target 23" */
  input: string
  /** short pseudocode, 5–14 lines; indentation with two spaces */
  pseudo: string[]
  frames: Frame[]
}

export interface TraceInput {
  array?: number[]
  target?: number
}

export type Tracer = (input?: TraceInput) => Trace

/* ───────────── helpers for tracer authors ───────────── */

/** Deep-ish copy so later mutation cannot leak into recorded frames. */
export const snap = <T,>(v: T): T => structuredClone(v)

/**
 * Lay out a rooted tree in the 0..100 box. `children` maps node id to ordered child ids (missing = leaf).
 * Leaves are spaced evenly; parents centre over their children.
 */
export function treeLayout(root: string, children: Record<string, (string | null)[]>, labels?: Record<string, string | number>): GraphNode[] {
  const depth: Record<string, number> = {}
  const order: string[] = []
  let maxD = 0
  const walk = (id: string, d: number) => {
    depth[id] = d
    maxD = Math.max(maxD, d)
    const kids = children[id] ?? []
    const half = Math.ceil(kids.length / 2)
    // in-order placement keeps binary trees looking like binary trees
    kids.slice(0, half).forEach((k) => k && walk(k, d + 1))
    order.push(id)
    kids.slice(half).forEach((k) => k && walk(k, d + 1))
  }
  walk(root, 0)
  const n = order.length
  return order.map((id, i) => ({
    id,
    x: n === 1 ? 50 : 6 + (i * 88) / (n - 1),
    y: maxD === 0 ? 50 : 10 + (depth[id] * 80) / maxD,
    label: labels?.[id] !== undefined ? String(labels[id]) : id,
  }))
}

/** Place n nodes on a circle (for general graphs without a natural layout). */
export function circleLayout(ids: string[], labels?: Record<string, string | number>): GraphNode[] {
  return ids.map((id, i) => {
    const a = (i / ids.length) * Math.PI * 2 - Math.PI / 2
    return { id, x: 50 + 42 * Math.cos(a), y: 50 + 42 * Math.sin(a), label: labels?.[id] !== undefined ? String(labels[id]) : id }
  })
}

/** Small builder: tracers call rec({...}) at each moment; it snapshots the payload. */
export function recorder() {
  const frames: Frame[] = []
  const rec = (f: Frame) => frames.push(snap(f))
  return { frames, rec }
}
