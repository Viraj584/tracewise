import { recorder, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes = [
    { id: 'S', x: 10, y: 50 },
    { id: 'A', x: 38, y: 18 },
    { id: 'B', x: 38, y: 82 },
    { id: 'C', x: 68, y: 20 },
    { id: 'D', x: 68, y: 80 },
    { id: 'T', x: 92, y: 50 },
  ]
  const edges: (GraphEdge & { w: number })[] = [
    { from: 'S', to: 'A', w: 6, directed: true },
    { from: 'S', to: 'B', w: 5, directed: true },
    { from: 'A', to: 'C', w: 3, directed: true },
    { from: 'C', to: 'T', w: 4, directed: true },
    { from: 'B', to: 'A', w: -3, directed: true },
    { from: 'B', to: 'D', w: 4, directed: true },
    { from: 'D', to: 'C', w: -1, directed: true },
    { from: 'D', to: 'T', w: 5, directed: true },
  ]
  const ids = nodes.map((n) => n.id)
  const dist: Record<string, number> = Object.fromEntries(ids.map((id) => [id, Infinity]))
  const parent: Record<string, string | null> = Object.fromEntries(ids.map((id) => [id, null]))
  dist.S = 0

  const { frames, rec } = recorder()
  const fmt = (d: number) => (d === Infinity ? '∞' : d)

  const buildGraph = (
    activeEdge?: string,
    activeEdgeTone: Tone = 'compare',
    nodeOverrides: Record<string, Tone> = {},
    allDone = false,
  ) => {
    const edgeTones: Record<string, Tone> = {}
    for (const [v, u] of Object.entries(parent)) {
      if (u) edgeTones[`${u}-${v}`] = allDone ? 'done' : 'visited'
    }
    if (activeEdge) edgeTones[activeEdge] = activeEdgeTone

    const nodeTones: Record<string, Tone> = {}
    for (const id of ids) {
      if (allDone) nodeTones[id] = 'done'
      else if (dist[id] < Infinity) nodeTones[id] = 'visited'
    }
    Object.assign(nodeTones, nodeOverrides)

    return {
      label: 'weighted digraph',
      nodes,
      edges,
      nodeTones,
      edgeTones,
      badges: Object.fromEntries(ids.map((id) => [id, fmt(dist[id])])),
    }
  }

  const distArray = (tones: Record<number, Tone> = {}) => ({
    label: 'dist',
    values: ids.map((id) => fmt(dist[id])),
    indexLabels: ids,
    tones,
  })

  rec({
    note: 'Set dist[S] = 0 and all other distances to ∞. Bellman-Ford relaxes every edge up to V − 1 times, so negative weights are safe.',
    line: 0,
    graph: buildGraph(undefined, 'compare', { S: 'active' }),
    arrays: [distArray({ 0: 'active' })],
    vars: { pass: 0, V: nodes.length, E: edges.length },
  })

  for (let pass = 1; pass <= nodes.length - 1; pass++) {
    let changed = false
    rec({
      note: `Start pass ${pass} of ${nodes.length - 1}: scan all ${edges.length} edges to see if any path can be shortened.`,
      line: 1,
      graph: buildGraph(),
      arrays: [distArray()],
      vars: { pass, changed },
    })

    for (const e of edges) {
      const k = `${e.from}-${e.to}`
      const du = dist[e.from]
      const dv = dist[e.to]
      const cand = du + e.w
      const uIdx = ids.indexOf(e.from)
      const vIdx = ids.indexOf(e.to)

      if (du < Infinity && cand < dv) {
        dist[e.to] = cand
        parent[e.to] = e.from
        changed = true
        rec({
          note: `Relax ${e.from}→${e.to} (weight ${e.w}): ${du} + ${e.w} = ${cand} beats ${fmt(dv)}, so dist[${e.to}] becomes ${cand}.`,
          line: 5,
          graph: buildGraph(k, 'swap', { [e.from]: 'compare', [e.to]: 'swap' }),
          arrays: [distArray({ [uIdx]: 'compare', [vIdx]: 'swap' })],
          vars: { pass, edge: `${e.from}→${e.to}`, cand, changed },
        })
      } else {
        rec({
          note:
            du === Infinity
              ? `Skip ${e.from}→${e.to}: ${e.from} is still unreachable (∞).`
              : `Check ${e.from}→${e.to} (weight ${e.w}): ${du} + ${e.w} = ${cand} does not improve dist[${e.to}] = ${fmt(dv)}.`,
          line: 4,
          graph: buildGraph(k, 'compare', { [e.from]: 'compare', [e.to]: 'active' }),
          arrays: [distArray({ [uIdx]: 'compare', [vIdx]: 'active' })],
          vars: { pass, edge: `${e.from}→${e.to}`, changed },
        })
      }
    }

    if (!changed) {
      rec({
        note: `Pass ${pass} made zero improvements, so all shortest paths are already final and no negative cycle is reachable.`,
        line: 7,
        graph: buildGraph(undefined, 'compare', {}, true),
        arrays: [distArray(Object.fromEntries(ids.map((_, i) => [i, 'done' as Tone])))],
        vars: { pass, changed, earlyStop: true },
      })
      break
    }
  }

  rec({
    note: `Done: final shortest distances from S are ${ids.map((id) => `${id}=${dist[id]}`).join(', ')}. The highlighted tree reaches every node at minimum cost.`,
    line: 9,
    graph: buildGraph(undefined, 'compare', { S: 'found', T: 'found' }, true),
    arrays: [
      distArray(
        Object.fromEntries(ids.map((id, i) => [i, (id === 'S' || id === 'T' ? 'found' : 'done') as Tone])),
      ),
    ],
    vars: { 'dist[T]': dist.T, negativeCycle: false },
  })

  return {
    input: 'Directed graph with 6 nodes, 8 edges (two negative weights), source S',
    pseudo: [
      'dist[S] ← 0; dist[v ≠ S] ← ∞',
      'for pass ← 1 to V − 1:',
      '  changed ← false',
      '  for each edge (u, v, w):',
      '    if dist[u] + w < dist[v]:',
      '      dist[v] ← dist[u] + w; parent[v] ← u',
      '      changed ← true',
      '  if not changed: break',
      'check one more pass for negative cycles',
      'return dist, parent',
    ],
    frames,
  }
}
