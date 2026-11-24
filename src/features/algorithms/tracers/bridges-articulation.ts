import { recorder, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes = [
    { id: 'A', x: 12, y: 22 },
    { id: 'B', x: 12, y: 78 },
    { id: 'C', x: 36, y: 50 },
    { id: 'D', x: 62, y: 50 },
    { id: 'G', x: 62, y: 14 },
    { id: 'E', x: 88, y: 22 },
    { id: 'F', x: 88, y: 78 },
  ]
  const edges: GraphEdge[] = [
    { from: 'A', to: 'B' },
    { from: 'B', to: 'C' },
    { from: 'A', to: 'C' },
    { from: 'C', to: 'D' },
    { from: 'D', to: 'G' },
    { from: 'D', to: 'E' },
    { from: 'E', to: 'F' },
    { from: 'D', to: 'F' },
  ]
  const ids = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
  const adj: Record<string, string[]> = Object.fromEntries(ids.map((id) => [id, []]))
  for (const e of edges) {
    adj[e.from].push(e.to)
    adj[e.to].push(e.from)
  }
  const edgeKey = (u: string, v: string) => {
    const e = edges.find((x) => (x.from === u && x.to === v) || (x.from === v && x.to === u))!
    return `${e.from}-${e.to}`
  }

  const disc: Record<string, number> = {}
  const low: Record<string, number> = {}
  const bridges = new Set<string>()
  const articulations = new Set<string>()
  const treeEdges = new Set<string>()
  let timer = 0

  const { frames, rec } = recorder()

  const buildGraph = (
    cur?: string,
    edgeHi?: { k: string; tone: Tone },
    extraNodeTones: Record<string, Tone> = {},
    finished = false,
  ) => {
    const nodeTones: Record<string, Tone> = {}
    for (const id of ids) {
      if (articulations.has(id)) nodeTones[id] = 'found'
      else if (id in disc) nodeTones[id] = finished ? 'done' : 'visited'
    }
    if (cur && !finished) nodeTones[cur] = 'active'
    Object.assign(nodeTones, extraNodeTones)

    const edgeTones: Record<string, Tone> = {}
    for (const k of treeEdges) edgeTones[k] = 'visited'
    for (const k of bridges) edgeTones[k] = 'found'
    if (edgeHi) edgeTones[edgeHi.k] = edgeHi.tone

    const badges: Record<string, string> = {}
    for (const id of ids) {
      if (id in disc) badges[id] = `${disc[id]}/${low[id]}`
    }

    return { label: 'undirected graph (badge: disc/low)', nodes, edges, nodeTones, edgeTones, badges }
  }

  const arrays = (hi?: string) => [
    {
      label: 'disc',
      values: ids.map((id) => (id in disc ? disc[id] : '—')),
      indexLabels: ids,
      tones: hi ? { [ids.indexOf(hi)]: 'active' as Tone } : {},
    },
    {
      label: 'low',
      values: ids.map((id) => (id in low ? low[id] : '—')),
      indexLabels: ids,
      tones: Object.fromEntries(
        ids.map((id, i) => [
          i,
          (id === hi ? 'active' : articulations.has(id) ? 'found' : id in low ? 'visited' : 'muted') as Tone,
        ]),
      ),
    },
  ]

  rec({
    note: 'Run Tarjan’s DFS from A. Track disc[u] (visit time) and low[u] (earliest ancestor reachable by a back-edge).',
    line: 0,
    graph: buildGraph(),
    arrays: arrays(),
    vars: { bridges: 0, cutVertices: 0 },
  })

  const dfs = (u: string, parent: string | null) => {
    disc[u] = low[u] = timer++
    let children = 0
    rec({
      note: `Visit ${u}: assign disc[${u}] = low[${u}] = ${disc[u]}.`,
      line: 2,
      graph: buildGraph(u),
      arrays: arrays(u),
      vars: { u, disc: disc[u], low: low[u] },
    })

    for (const v of adj[u]) {
      if (v === parent) continue
      const k = edgeKey(u, v)
      if (!(v in disc)) {
        children++
        treeEdges.add(k)
        dfs(v, u)
        const prevLow = low[u]
        low[u] = Math.min(low[u], low[v])

        const isBridge = low[v] > disc[u]
        const isAp = parent !== null ? low[v] >= disc[u] : children >= 2
        if (isBridge) bridges.add(k)
        if (isAp) articulations.add(u)

        if (isBridge) {
          rec({
            note: `Return ${v}→${u}: low[${v}] (${low[v]}) > disc[${u}] (${disc[u]}), so ${v}'s subtree has no back-edge above ${u}. Edge ${k} is a bridge${isAp ? ` and ${u} is a cut vertex` : ''}.`,
            line: 7,
            graph: buildGraph(u, { k, tone: 'found' }, { [u]: 'found', [v]: 'compare' }),
            arrays: arrays(u),
            vars: { u, v, 'low[v]': low[v], 'disc[u]': disc[u], bridge: k },
          })
        } else if (isAp) {
          rec({
            note: `Return ${v}→${u}: low[${v}] (${low[v]}) = disc[${u}] (${disc[u]}). Edge ${k} is not a bridge (a back-edge returns to ${u}), but removing ${u} still disconnects ${v}: ${u} is an articulation point.`,
            line: 8,
            graph: buildGraph(u, { k, tone: 'compare' }, { [u]: 'found', [v]: 'compare' }),
            arrays: arrays(u),
            vars: { u, v, 'low[v]': low[v], 'disc[u]': disc[u], cutVertex: u },
          })
        } else {
          rec({
            note: `Return ${v}→${u}: low[${v}] (${low[v]}) < disc[${u}] (${disc[u]}), so a back-edge bypasses ${u}. Update low[${u}] from ${prevLow} to ${low[u]}.`,
            line: 6,
            graph: buildGraph(u, { k, tone: 'swap' }, { [v]: 'compare' }),
            arrays: arrays(u),
            vars: { u, v, 'low[u]': low[u], 'low[v]': low[v] },
          })
        }
      } else if (disc[v] < disc[u]) {
        const prevLow = low[u]
        low[u] = Math.min(low[u], disc[v])
        rec({
          note: `Back-edge ${u}–${v} reaches ancestor ${v} (disc=${disc[v]}): lower low[${u}] from ${prevLow} to ${low[u]}.`,
          line: 10,
          graph: buildGraph(u, { k, tone: 'swap' }, { [v]: 'compare' }),
          arrays: arrays(u),
          vars: { u, v, 'disc[v]': disc[v], 'low[u]': low[u] },
        })
      }
    }
  }

  dfs('A', null)

  rec({
    note: `Done: found ${bridges.size} bridges (${[...bridges].join(', ')}) and ${articulations.size} articulation points (${[...articulations].join(', ')}).`,
    line: 12,
    graph: buildGraph(undefined, undefined, {}, true),
    arrays: arrays(),
    vars: { bridges: [...bridges].join(', '), cutVertices: [...articulations].join(', ') },
  })

  return {
    input: '7-node undirected graph with two cycles, a connecting bridge, and a leaf edge',
    pseudo: [
      'timer ← 0',
      'dfs(u, parent):',
      '  disc[u] ← low[u] ← timer++; children ← 0',
      '  for v in adj[u] where v ≠ parent:',
      '    if v unvisited:',
      '      children++; dfs(v, u)',
      '      low[u] ← min(low[u], low[v])',
      '      if low[v] > disc[u]: mark (u, v) bridge',
      '      if (parent ≠ null and low[v] ≥ disc[u]) or root children ≥ 2: mark u cut vertex',
      '    else:',
      '      low[u] ← min(low[u], disc[v])',
      '',
      'return bridges, cutVertices',
    ],
    frames,
  }
}
