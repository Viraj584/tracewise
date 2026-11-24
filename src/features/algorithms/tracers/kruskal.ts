import { recorder, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes = [
    { id: 'A', x: 14, y: 24 },
    { id: 'B', x: 50, y: 14 },
    { id: 'C', x: 86, y: 24 },
    { id: 'D', x: 14, y: 78 },
    { id: 'E', x: 50, y: 86 },
    { id: 'F', x: 86, y: 78 },
  ]
  const edges: (GraphEdge & { w: number })[] = [
    { from: 'A', to: 'B', w: 4 },
    { from: 'A', to: 'D', w: 2 },
    { from: 'B', to: 'C', w: 6 },
    { from: 'B', to: 'D', w: 5 },
    { from: 'B', to: 'E', w: 1 },
    { from: 'C', to: 'E', w: 5 },
    { from: 'C', to: 'F', w: 3 },
    { from: 'D', to: 'E', w: 3 },
    { from: 'E', to: 'F', w: 7 },
  ]
  const ids = nodes.map((n) => n.id)
  const sorted = [...edges].sort((a, b) => a.w - b.w || a.from.localeCompare(b.from) || a.to.localeCompare(b.to))

  const parent: Record<string, string> = Object.fromEntries(ids.map((id) => [id, id]))
  const find = (x: string): string => (parent[x] === x ? x : find(parent[x]))

  const accepted = new Set<string>()
  const rejected = new Set<string>()
  const { frames, rec } = recorder()

  const buildGraph = (curKey?: string, curTone: Tone = 'compare', nodeHi: Record<string, Tone> = {}, finished = false) => {
    const edgeTones: Record<string, Tone> = {}
    for (const k of accepted) edgeTones[k] = finished ? 'found' : 'done'
    for (const k of rejected) edgeTones[k] = 'muted'
    if (finished) {
      for (const e of edges) {
        const k = `${e.from}-${e.to}`
        if (!accepted.has(k)) edgeTones[k] = 'muted'
      }
    }
    if (curKey) edgeTones[curKey] = curTone

    const nodeTones: Record<string, Tone> = {}
    for (const id of ids) {
      if (finished) nodeTones[id] = 'found'
      else if (parent[id] !== id || Object.values(parent).some((p, idx) => p === id && ids[idx] !== id)) nodeTones[id] = 'visited'
    }
    Object.assign(nodeTones, nodeHi)

    const badges = Object.fromEntries(ids.map((id) => [id, find(id)]))
    return { label: 'graph (badge: DSU root)', nodes, edges, nodeTones, edgeTones, badges }
  }

  const edgeArray = (curIdx = -1, curTone: Tone = 'active') => ({
    label: 'sorted',
    values: sorted.map((e) => `${e.from}${e.to}:${e.w}`),
    tones: Object.fromEntries(
      sorted.map((e, i) => {
        const k = `${e.from}-${e.to}`
        if (i === curIdx) return [i, curTone]
        if (accepted.has(k)) return [i, 'done' as Tone]
        if (rejected.has(k)) return [i, 'muted' as Tone]
        return [i, 'frontier' as Tone]
      }),
    ),
    pointers: curIdx >= 0 && curIdx < sorted.length ? { e: curIdx } : undefined,
  })

  const dsuArray = (hi: string[] = []) => ({
    label: 'root',
    values: ids.map((id) => find(id)),
    indexLabels: ids,
    tones: Object.fromEntries(hi.map((id) => [ids.indexOf(id), 'compare' as Tone])),
  })

  rec({
    note: `Sort all ${edges.length} edges by weight and place each of the ${ids.length} vertices in its own disjoint set. We need ${ids.length - 1} cycle-free edges.`,
    line: 0,
    graph: buildGraph(),
    arrays: [edgeArray(), dsuArray()],
    vars: { mstEdges: 0, totalWeight: 0 },
  })

  let totalWeight = 0
  for (let i = 0; i < sorted.length; i++) {
    const e = sorted[i]
    const k = `${e.from}-${e.to}`
    const ru = find(e.from)
    const rv = find(e.to)

    rec({
      note: `Inspect lightest remaining edge ${e.from}–${e.to} (weight ${e.w}). Its endpoints belong to sets ${ru} and ${rv}.`,
      line: 3,
      graph: buildGraph(k, 'compare', { [e.from]: 'compare', [e.to]: 'compare' }),
      arrays: [edgeArray(i, 'compare'), dsuArray([e.from, e.to])],
      vars: { edge: `${e.from}-${e.to}`, w: e.w, 'find(u)': ru, 'find(v)': rv, totalWeight },
    })

    if (ru !== rv) {
      parent[rv] = ru
      accepted.add(k)
      totalWeight += e.w
      rec({
        note: `Sets ${ru} and ${rv} are different, so ${e.from}–${e.to} cannot form a cycle. Add it to the MST and union their sets (total weight ${totalWeight}).`,
        line: 5,
        graph: buildGraph(k, 'swap', { [e.from]: 'swap', [e.to]: 'swap' }),
        arrays: [edgeArray(i, 'swap'), dsuArray([e.from, e.to])],
        vars: { mstEdges: accepted.size, totalWeight },
      })
      if (accepted.size === ids.length - 1) {
        rec({
          note: `We now have ${accepted.size} = V − 1 edges, so all vertices are connected. Stop early without checking heavier edges.`,
          line: 6,
          graph: buildGraph(undefined, 'done', {}, true),
          arrays: [edgeArray(), dsuArray()],
          vars: { mstEdges: accepted.size, totalWeight },
        })
        break
      }
    } else {
      rejected.add(k)
      rec({
        note: `Both ${e.from} and ${e.to} already share root ${ru}, so adding ${e.from}–${e.to} would create a cycle. Skip it.`,
        line: 4,
        graph: buildGraph(k, 'muted', { [e.from]: 'active', [e.to]: 'active' }),
        arrays: [edgeArray(i, 'muted'), dsuArray([e.from, e.to])],
        vars: { mstEdges: accepted.size, totalWeight, cycle: true },
      })
    }
  }

  rec({
    note: `Done: Kruskal's minimum spanning tree has ${accepted.size} edges (${[...accepted].join(', ')}) with final total weight ${totalWeight}.`,
    line: 8,
    graph: buildGraph(undefined, 'found', {}, true),
    arrays: [edgeArray(), dsuArray()],
    vars: { mstEdges: accepted.size, totalWeight },
  })

  return {
    input: 'Undirected weighted graph with 6 nodes and 9 edges',
    pseudo: [
      'sort edges by weight ascending',
      'make-set(v) for each vertex v',
      'mst ← []',
      'for each edge (u, v, w) in sorted order:',
      '  if find(u) ≠ find(v):',
      '    union(u, v); add (u, v) to mst',
      '    if |mst| = V − 1: break',
      '',
      'return mst',
    ],
    frames,
  }
}
