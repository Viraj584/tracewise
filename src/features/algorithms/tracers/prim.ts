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
  const adj: Record<string, { to: string; w: number }[]> = Object.fromEntries(ids.map((id) => [id, []]))
  for (const e of edges) {
    adj[e.from].push({ to: e.to, w: e.w })
    adj[e.to].push({ to: e.from, w: e.w })
  }
  const edgeKey = (u: string, v: string) => {
    const e = edges.find((x) => (x.from === u && x.to === v) || (x.from === v && x.to === u))!
    return `${e.from}-${e.to}`
  }

  const key: Record<string, number> = Object.fromEntries(ids.map((id) => [id, Infinity]))
  const parent: Record<string, string | null> = Object.fromEntries(ids.map((id) => [id, null]))
  const inMst = new Set<string>()
  const mstEdges = new Set<string>()
  key.A = 0

  const { frames, rec } = recorder()
  const fmt = (v: number) => (v === Infinity ? '∞' : v)

  const buildGraph = (cur?: string, look?: string, lookTone: Tone = 'compare', finished = false) => {
    const nodeTones: Record<string, Tone> = {}
    for (const id of ids) {
      if (finished) nodeTones[id] = 'found'
      else if (inMst.has(id)) nodeTones[id] = 'done'
      else if (key[id] < Infinity) nodeTones[id] = 'frontier'
    }
    if (cur) nodeTones[cur] = 'active'
    if (look) nodeTones[look] = lookTone

    const edgeTones: Record<string, Tone> = {}
    if (finished) {
      for (const e of edges) edgeTones[`${e.from}-${e.to}`] = 'muted'
    }
    for (const id of ids) {
      if (!inMst.has(id) && parent[id]) edgeTones[edgeKey(parent[id]!, id)] = 'frontier'
    }
    for (const k of mstEdges) edgeTones[k] = finished ? 'found' : 'done'
    if (cur && look) edgeTones[edgeKey(cur, look)] = lookTone

    const badges = Object.fromEntries(ids.map((id) => [id, fmt(key[id])]))
    return { label: 'graph (badge: cheapest crossing edge)', nodes, edges, nodeTones, edgeTones, badges }
  }

  const keyArray = (hi: Record<number, Tone> = {}) => ({
    label: 'key',
    values: ids.map((id) => fmt(key[id])),
    indexLabels: ids,
    tones: {
      ...Object.fromEntries(ids.map((id, i) => [i, (inMst.has(id) ? 'done' : key[id] < Infinity ? 'frontier' : 'muted') as Tone])),
      ...hi,
    },
  })

  const parentArray = (hi: Record<number, Tone> = {}) => ({
    label: 'parent',
    values: ids.map((id) => parent[id] ?? '—'),
    indexLabels: ids,
    tones: hi,
  })

  rec({
    note: 'Start Prim at A with key[A] = 0 and all other keys ∞. At each step, pull in the outside vertex with the cheapest edge into the growing tree.',
    line: 0,
    graph: buildGraph('A'),
    arrays: [keyArray({ 0: 'active' }), parentArray()],
    vars: { start: 'A', totalWeight: 0 },
  })

  let totalWeight = 0
  while (inMst.size < ids.length) {
    let u = ''
    for (const id of ids) {
      if (!inMst.has(id) && (u === '' || key[id] < key[u])) u = id
    }
    inMst.add(u)
    if (parent[u]) {
      mstEdges.add(edgeKey(parent[u]!, u))
      totalWeight += key[u]
    }
    const uIdx = ids.indexOf(u)
    rec({
      note: parent[u]
        ? `Pick ${u} (smallest key = ${key[u]}). Lock edge ${parent[u]}–${u} into the MST; total weight is now ${totalWeight}.`
        : `Pick start vertex ${u} (key = 0) to seed the MST.`,
      line: 3,
      graph: buildGraph(u),
      arrays: [keyArray({ [uIdx]: 'active' }), parentArray({ [uIdx]: 'active' })],
      vars: { u, 'key[u]': key[u], mstEdges: mstEdges.size, totalWeight },
    })

    for (const { to: v, w } of adj[u]) {
      if (inMst.has(v)) continue
      const vIdx = ids.indexOf(v)
      if (w < key[v]) {
        const prev = key[v]
        key[v] = w
        parent[v] = u
        rec({
          note:
            prev === Infinity
              ? `Neighbor ${v} is reachable from ${u} at weight ${w}: set key[${v}] = ${w}, parent[${v}] = ${u}.`
              : `Edge ${u}–${v} (weight ${w}) beats ${v}'s previous best ${prev}: lower key[${v}] to ${w} and switch parent[${v}] to ${u}.`,
          line: 7,
          graph: buildGraph(u, v, 'swap'),
          arrays: [keyArray({ [uIdx]: 'active', [vIdx]: 'swap' }), parentArray({ [vIdx]: 'swap' })],
          vars: { u, v, w, totalWeight },
        })
      } else {
        rec({
          note: `Edge ${u}–${v} (weight ${w}) is not cheaper than ${v}'s current best key[${v}] = ${key[v]}, so keep parent[${v}] = ${parent[v]}.`,
          line: 6,
          graph: buildGraph(u, v, 'compare'),
          arrays: [keyArray({ [uIdx]: 'active', [vIdx]: 'compare' }), parentArray()],
          vars: { u, v, w, 'key[v]': key[v] },
        })
      }
    }
  }

  rec({
    note: `Done: every vertex is in Prim's minimum spanning tree with ${mstEdges.size} edges and final total weight ${totalWeight}.`,
    line: 9,
    graph: buildGraph(undefined, undefined, 'compare', true),
    arrays: [
      keyArray(Object.fromEntries(ids.map((_, i) => [i, 'found' as Tone]))),
      parentArray(Object.fromEntries(ids.map((_, i) => [i, 'done' as Tone]))),
    ],
    vars: { mstEdges: mstEdges.size, totalWeight },
  })

  return {
    input: 'Undirected weighted graph with 6 nodes and 9 edges, start A',
    pseudo: [
      'key[s] ← 0; key[v ≠ s] ← ∞; parent[*] ← null',
      'while |MST| < V:',
      '  u ← vertex not in MST with minimum key[u]',
      '  add u (and edge parent[u]–u) to MST',
      '  for each (v, w) in adj[u]:',
      '    if v not in MST and w < key[v]:',
      '      // cheaper crossing edge found',
      '      key[v] ← w; parent[v] ← u',
      '',
      'return MST',
    ],
    frames,
  }
}
