import { recorder, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes = [
    { id: 'S', x: 12, y: 52 },
    { id: 'W', x: 14, y: 14 },
    { id: 'A', x: 42, y: 20 },
    { id: 'B', x: 42, y: 80 },
    { id: 'C', x: 68, y: 20 },
    { id: 'D', x: 68, y: 80 },
    { id: 'G', x: 90, y: 50 },
  ]
  const edges: (GraphEdge & { w: number })[] = [
    { from: 'S', to: 'W', w: 2 },
    { from: 'S', to: 'A', w: 2 },
    { from: 'S', to: 'B', w: 3 },
    { from: 'A', to: 'C', w: 2 },
    { from: 'A', to: 'D', w: 6 },
    { from: 'B', to: 'D', w: 2 },
    { from: 'C', to: 'G', w: 7 },
    { from: 'D', to: 'G', w: 3 },
  ]
  const h: Record<string, number> = { S: 6, W: 8, A: 4, B: 4, C: 2, D: 2, G: 0 }
  const ids = nodes.map((n) => n.id)
  const adj: Record<string, { to: string; w: number }[]> = Object.fromEntries(ids.map((id) => [id, []]))
  for (const e of edges) {
    adj[e.from].push({ to: e.to, w: e.w })
    adj[e.to].push({ to: e.from, w: e.w })
  }

  const edgeKey = (u: string, v: string) => {
    const e = edges.find((x) => (x.from === u && x.to === v) || (x.from === v && x.to === u))!
    return `${e.from}-${e.to}`
  }

  const gScore: Record<string, number> = Object.fromEntries(ids.map((id) => [id, Infinity]))
  const fScore: Record<string, number> = Object.fromEntries(ids.map((id) => [id, Infinity]))
  const parent: Record<string, string | null> = Object.fromEntries(ids.map((id) => [id, null]))
  const open = new Set<string>(['S'])
  const closed = new Set<string>()
  gScore.S = 0
  fScore.S = h.S

  const { frames, rec } = recorder()

  const sortedOpen = () =>
    [...open].sort((a, b) => fScore[a] - fScore[b] || gScore[a] - gScore[b] || a.localeCompare(b))

  const buildGraph = (
    cur?: string,
    look?: string,
    lookTone: Tone = 'compare',
    finalPath?: Set<string>,
    finalEdges?: Set<string>,
  ) => {
    const nodeTones: Record<string, Tone> = {}
    for (const id of closed) nodeTones[id] = 'visited'
    for (const id of open) nodeTones[id] = 'frontier'
    if (cur) nodeTones[cur] = 'active'
    if (look) nodeTones[look] = lookTone
    if (finalPath) {
      for (const id of ids) {
        if (finalPath.has(id)) nodeTones[id] = 'found'
        else if (!closed.has(id)) nodeTones[id] = 'muted'
      }
    }

    const edgeTones: Record<string, Tone> = {}
    for (const [v, u] of Object.entries(parent)) {
      if (u) edgeTones[edgeKey(u, v)] = 'visited'
    }
    if (cur && look) edgeTones[edgeKey(cur, look)] = lookTone
    if (finalEdges) {
      for (const k of finalEdges) edgeTones[k] = 'found'
    }

    const badges: Record<string, string> = {}
    for (const id of ids) {
      badges[id] = gScore[id] < Infinity ? `${gScore[id]}+${h[id]}=${fScore[id]}` : `h=${h[id]}`
    }

    return { label: 'weighted graph (badge: g+h=f)', nodes, edges, nodeTones, edgeTones, badges }
  }

  const openArray = (activeId?: string) => {
    const list = sortedOpen()
    return {
      label: 'open PQ',
      values: list.length ? list.map((id) => `${id}:${fScore[id]}`) : ['∅'],
      tones: list.length
        ? Object.fromEntries(list.map((id, i) => [i, (id === activeId ? 'swap' : i === 0 ? 'frontier' : 'visited') as Tone]))
        : { 0: 'muted' as Tone },
    }
  }

  const hArray = (hi?: string) => ({
    label: 'h(n)',
    values: ids.map((id) => h[id]),
    indexLabels: ids,
    tones: hi ? { [ids.indexOf(hi)]: 'compare' as Tone } : {},
  })

  rec({
    note: 'Start at S with g(S)=0 and heuristic h(S)=6, so f(S)=6. A* always expands the open node with the smallest f = g + h.',
    line: 0,
    graph: buildGraph('S'),
    arrays: [openArray(), hArray('S')],
    vars: { start: 'S', goal: 'G', 'f(S)': fScore.S },
  })

  while (open.size > 0) {
    const u = sortedOpen()[0]
    open.delete(u)

    if (u === 'G') {
      const path: string[] = []
      let cur: string | null = 'G'
      while (cur) {
        path.push(cur)
        cur = parent[cur]
      }
      path.reverse()
      const pathSet = new Set(path)
      const pathEdges = new Set<string>()
      for (let i = 0; i < path.length - 1; i++) pathEdges.add(edgeKey(path[i], path[i + 1]))

      rec({
        note: `Pop G with f(G)=${fScore.G} (smallest in open), so the optimal path is found: ${path.join(' → ')} with total cost ${gScore.G}. Notice W was never expanded.`,
        line: 3,
        graph: buildGraph(undefined, undefined, 'compare', pathSet, pathEdges),
        arrays: [openArray(), hArray()],
        vars: { path: path.join('→'), cost: gScore.G, expanded: closed.size + 1 },
      })
      break
    }

    closed.add(u)
    rec({
      note: `Pop ${u} with smallest f=${fScore[u]} (g=${gScore[u]}, h=${h[u]}). Expand its neighbors to see if any path improves.`,
      line: 2,
      graph: buildGraph(u),
      arrays: [openArray(), hArray(u)],
      vars: { u, g: gScore[u], h: h[u], f: fScore[u] },
    })

    for (const { to: v, w } of adj[u]) {
      if (closed.has(v)) continue
      const candG = gScore[u] + w
      const candF = candG + h[v]
      if (candG < gScore[v]) {
        const prev = gScore[v]
        gScore[v] = candG
        fScore[v] = candF
        parent[v] = u
        open.add(v)
        rec({
          note:
            prev === Infinity
              ? `Discover ${v} via ${u}: g=${candG}, h=${h[v]}, so f=${candF}. Push ${v} onto the open priority queue.`
              : `Shorter path to ${v} via ${u}: g drops from ${prev} to ${candG}, lowering f to ${candF}.`,
          line: 8,
          graph: buildGraph(u, v, 'swap'),
          arrays: [openArray(v), hArray(v)],
          vars: { u, v, g: candG, f: candF },
        })
      } else {
        rec({
          note: `Edge ${u}–${v} (w=${w}) gives g=${candG}, which does not improve ${v}'s current g=${gScore[v]}.`,
          line: 6,
          graph: buildGraph(u, v, 'compare'),
          arrays: [openArray(), hArray(v)],
          vars: { u, v, candG, 'g[v]': gScore[v] },
        })
      }
    }
  }

  return {
    input: '7-node weighted graph from S to G with admissible heuristic h(n)',
    pseudo: [
      'g[S] ← 0; f[S] ← h(S); open ← {S}',
      'while open not empty:',
      '  u ← pop node in open with min f[u]',
      '  if u = G: return reconstruct(parent, G)',
      '  add u to closed',
      '  for (v, w) in adj[u] where v ∉ closed:',
      '    cand ← g[u] + w',
      '    if cand < g[v]:',
      '      g[v] ← cand; f[v] ← cand + h(v)',
      '      parent[v] ← u; push v to open',
    ],
    frames,
  }
}
