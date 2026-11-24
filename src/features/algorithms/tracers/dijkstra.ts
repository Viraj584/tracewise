import { recorder, type ArrayLayer, type GraphEdge, type GraphNode, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes: GraphNode[] = [
    { id: 'A', x: 10, y: 50 },
    { id: 'B', x: 34, y: 18 },
    { id: 'C', x: 34, y: 82 },
    { id: 'D', x: 62, y: 18 },
    { id: 'E', x: 62, y: 54 },
    { id: 'F', x: 62, y: 86 },
    { id: 'G', x: 90, y: 50 },
  ]
  const rawEdges: [string, string, number][] = [
    ['A', 'B', 4],
    ['A', 'C', 2],
    ['B', 'C', 1],
    ['B', 'D', 5],
    ['B', 'E', 2],
    ['C', 'E', 6],
    ['C', 'F', 5],
    ['E', 'D', 1],
    ['D', 'G', 2],
    ['E', 'G', 6],
    ['F', 'G', 3],
  ]
  const edges: GraphEdge[] = rawEdges.map(([from, to, w]) => ({ from, to, w }))

  const adj: Record<string, { to: string; w: number }[]> = Object.fromEntries(nodes.map((n) => [n.id, []]))
  for (const [u, v, w] of rawEdges) {
    adj[u].push({ to: v, w })
    adj[v].push({ to: u, w })
  }

  const edgeKey = (a: string, b: string) => {
    const e = edges.find((x) => (x.from === a && x.to === b) || (x.from === b && x.to === a))!
    return `${e.from}-${e.to}`
  }

  const { frames, rec } = recorder()
  const dist: Record<string, number> = Object.fromEntries(nodes.map((n) => [n.id, Infinity]))
  const parent: Record<string, string> = {}
  const settled = new Set<string>()
  const pq: { node: string; d: number }[] = []

  const fmtD = (d: number) => (d === Infinity ? '∞' : d)

  const pushPq = (node: string, d: number) => {
    pq.push({ node, d })
    pq.sort((a, b) => a.d - b.d || a.node.localeCompare(b.node))
  }

  const buildGraph = (
    cur?: string,
    look?: string,
    lookTone: Tone = 'compare',
    lookEdge?: string,
    lookEdgeTone: Tone = 'compare',
    allDone = false,
  ) => {
    const nodeTones: Record<string, Tone> = {}
    if (allDone) {
      for (const n of nodes) nodeTones[n.id] = 'done'
    } else {
      for (const id of settled) nodeTones[id] = 'visited'
      for (const entry of pq) {
        if (!settled.has(entry.node)) nodeTones[entry.node] = 'frontier'
      }
      if (cur) nodeTones[cur] = 'active'
      if (look) nodeTones[look] = lookTone
    }

    const edgeTones: Record<string, Tone> = {}
    for (const [child, p] of Object.entries(parent)) {
      edgeTones[edgeKey(p, child)] = allDone ? 'found' : 'visited'
    }
    if (lookEdge) edgeTones[lookEdge] = lookEdgeTone

    const badges = Object.fromEntries(nodes.map((n) => [n.id, fmtD(dist[n.id])]))
    return {
      label: 'weighted graph (badge = best distance from A)',
      nodes,
      edges,
      nodeTones,
      edgeTones,
      badges,
    }
  }

  const distLayer = (highlight?: string, tone: Tone = 'active', allDone = false): ArrayLayer => ({
    label: 'dist',
    values: nodes.map((n) => fmtD(dist[n.id])),
    indexLabels: nodes.map((n) => n.id),
    tones: Object.fromEntries(
      nodes.map((n, i) => [
        i,
        (allDone
          ? 'done'
          : n.id === highlight
            ? tone
            : settled.has(n.id)
              ? 'visited'
              : dist[n.id] < Infinity
                ? 'frontier'
                : 'muted') as Tone,
      ]),
    ),
  })

  const pqLayer = (): ArrayLayer => ({
    label: 'pq',
    values: pq.length ? pq.map((x) => `${x.node}:${x.d}`) : ['∅'],
    tones: pq.length
      ? Object.fromEntries(
          pq.map((x, i) => [i, (settled.has(x.node) || x.d > dist[x.node] ? 'muted' : 'frontier') as Tone]),
        )
      : { 0: 'muted' },
  })

  dist.A = 0
  pushPq('A', 0)
  rec({
    note: 'Start Dijkstra from A with dist[A] = 0 and all other distances ∞. Always settle the unsettled node with the smallest tentative distance.',
    line: 0,
    graph: buildGraph(),
    arrays: [distLayer('A', 'frontier'), pqLayer()],
    vars: { source: 'A', settled: 0 },
  })

  while (pq.length > 0) {
    const { node: u, d } = pq.shift()!
    if (settled.has(u)) {
      rec({
        note: `Pop stale entry (${u}:${d}) from the priority queue: ${u} is already settled at shorter distance ${dist[u]}, so discard it.`,
        line: 3,
        graph: buildGraph(undefined, u, 'muted'),
        arrays: [distLayer(u, 'visited'), pqLayer()],
        vars: { popped: `${u}:${d}`, 'dist[u]': dist[u], stale: true },
      })
      continue
    }

    settled.add(u)
    rec({
      note: `Pop (${u}:${d}) — smallest tentative distance in pq. Since all weights are ≥ 0, dist[${u}] = ${d} is now final (settled).`,
      line: 4,
      graph: buildGraph(u),
      arrays: [distLayer(u, 'active'), pqLayer()],
      vars: { u, 'dist[u]': d, settled: settled.size },
    })

    for (const { to: v, w } of adj[u]) {
      if (settled.has(v)) continue
      const ek = edgeKey(u, v)
      const cand = d + w
      if (cand < dist[v]) {
        const old = dist[v]
        dist[v] = cand
        parent[v] = u
        pushPq(v, cand)
        rec({
          note:
            old === Infinity
              ? `Relax ${u}–${v} (w=${w}): ${d} + ${w} = ${cand} < ∞, so set dist[${v}] = ${cand} and push (${v}:${cand}).`
              : `Relax ${u}–${v} (w=${w}): ${d} + ${w} = ${cand} improves dist[${v}] from ${old} to ${cand}! Push (${v}:${cand}) and update parent[${v}] = ${u}.`,
          line: 7,
          graph: buildGraph(u, v, 'swap', ek, 'swap'),
          arrays: [distLayer(v, 'swap'), pqLayer()],
          vars: { u, v, cand, prev: fmtD(old) },
        })
      } else {
        rec({
          note: `Check ${u}–${v} (w=${w}): ${d} + ${w} = ${cand} ≥ current dist[${v}] = ${dist[v]}, so keep the shorter path to ${v}.`,
          line: 6,
          graph: buildGraph(u, v, 'compare', ek, 'compare'),
          arrays: [distLayer(v, 'compare'), pqLayer()],
          vars: { u, v, cand, 'dist[v]': dist[v] },
        })
      }
    }
  }

  rec({
    note: `Dijkstra complete. Highlighted edges form the shortest-path tree from A; final distances are ${nodes.map((n) => `${n.id}=${dist[n.id]}`).join(', ')}.`,
    line: 8,
    graph: buildGraph(undefined, undefined, 'done', undefined, 'done', true),
    arrays: [distLayer(undefined, 'done', true)],
    vars: { settled: settled.size, distG: dist.G },
  })

  return {
    input: '7-node weighted graph (all positive weights), start A',
    pseudo: [
      'dist[*] ← ∞; dist[s] ← 0; pq ← [(0, s)]',
      'while pq not empty:',
      '  (d, u) ← pq.popMin()',
      '  if u settled: continue',
      '  mark u settled',
      '  for (v, w) in adj[u]:',
      '    if d + w < dist[v]:',
      '      dist[v] ← d + w; parent[v] ← u; pq.push((dist[v], v))',
      'return dist',
    ],
    frames,
  }
}
