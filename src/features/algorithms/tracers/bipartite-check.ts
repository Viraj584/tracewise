import { recorder, type ArrayLayer, type GraphEdge, type GraphNode, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes: GraphNode[] = [
    { id: 'A', x: 12, y: 50 },
    { id: 'B', x: 36, y: 20 },
    { id: 'C', x: 36, y: 80 },
    { id: 'D', x: 62, y: 50 },
    { id: 'E', x: 86, y: 20 },
    { id: 'G', x: 62, y: 88 },
    { id: 'F', x: 86, y: 74 },
  ]
  const edges: GraphEdge[] = [
    ['A', 'B'],
    ['A', 'C'],
    ['B', 'D'],
    ['C', 'D'],
    ['B', 'E'],
    ['D', 'E'],
    ['C', 'G'],
    ['G', 'F'],
    ['D', 'F'],
  ].map(([from, to]) => ({ from, to }))

  const adj: Record<string, string[]> = {}
  for (const { from, to } of edges) {
    ;(adj[from] ??= []).push(to)
    ;(adj[to] ??= []).push(from)
  }

  const edgeKey = (a: string, b: string) => {
    const e = edges.find((x) => (x.from === a && x.to === b) || (x.from === b && x.to === a))!
    return `${e.from}-${e.to}`
  }

  const { frames, rec } = recorder()
  const color: Record<string, 'red' | 'black'> = {}
  const done = new Set<string>()
  const queue: string[] = []
  const checkedEdges = new Set<string>()

  const opp = (c: 'red' | 'black'): 'red' | 'black' => (c === 'red' ? 'black' : 'red')

  const buildGraph = (
    cur?: string,
    look?: string,
    extraNodeTones: Record<string, Tone> = {},
    extraEdgeTones: Record<string, Tone> = {},
  ) => {
    const nodeTones: Record<string, Tone> = {}
    for (const id of done) nodeTones[id] = 'visited'
    for (const id of queue) nodeTones[id] = 'frontier'
    if (cur) nodeTones[cur] = 'active'
    if (look) nodeTones[look] = 'compare'
    Object.assign(nodeTones, extraNodeTones)

    const edgeTones: Record<string, Tone> = {}
    for (const ek of checkedEdges) edgeTones[ek] = 'visited'
    Object.assign(edgeTones, extraEdgeTones)

    const badges: Record<string, string> = {}
    for (const [id, c] of Object.entries(color)) badges[id] = c === 'red' ? 'R' : 'B'

    return {
      label: '2-coloring with BFS (R vs B)',
      nodes,
      edges,
      nodeKind: { ...color },
      nodeTones,
      edgeTones,
      badges,
    }
  }

  const queueLayer = (): ArrayLayer => ({
    label: 'queue',
    values: queue.length ? [...queue] : ['∅'],
    tones: queue.length
      ? Object.fromEntries(queue.map((_, i) => [i, 'frontier' as Tone]))
      : { 0: 'muted' },
  })

  const colorLayer = (highlight?: string, tone: Tone = 'active'): ArrayLayer => ({
    label: 'color',
    values: nodes.map((n) => (color[n.id] ? (color[n.id] === 'red' ? 'R' : 'B') : '—')),
    indexLabels: nodes.map((n) => n.id),
    tones: Object.fromEntries(
      nodes.map((n, i) => [
        i,
        (n.id === highlight ? tone : color[n.id] ? 'visited' : 'muted') as Tone,
      ]),
    ),
  })

  color.A = 'red'
  queue.push('A')
  rec({
    note: 'A graph is bipartite iff we can 2-color it so no edge links same-colored endpoints. Start by coloring A red and enqueueing it.',
    line: 0,
    graph: buildGraph(undefined, undefined, { A: 'active' }),
    arrays: [queueLayer(), colorLayer('A', 'active')],
    vars: { start: 'A', color: 'red' },
  })

  let conflict: [string, string] | null = null

  while (queue.length > 0 && !conflict) {
    const u = queue.shift()!
    rec({
      note: `Dequeue ${u} (color ${color[u]}). Every neighbor of ${u} must receive the opposite color (${opp(color[u])}).`,
      line: 2,
      graph: buildGraph(u),
      arrays: [queueLayer(), colorLayer(u, 'active')],
      vars: { u, 'color[u]': color[u] },
    })

    for (const v of adj[u]) {
      const ek = edgeKey(u, v)
      if (!color[v]) {
        color[v] = opp(color[u])
        checkedEdges.add(ek)
        queue.push(v)
        rec({
          note: `Neighbor ${v} is uncolored, so paint ${v} ${color[v]} (opposite of ${u}) and enqueue ${v}.`,
          line: 5,
          graph: buildGraph(u, v, { [v]: 'frontier' }, { [ek]: 'active' }),
          arrays: [queueLayer(), colorLayer(v, 'frontier')],
          vars: { u, v, 'color[v]': color[v] },
        })
      } else if (color[v] === color[u]) {
        conflict = [u, v]
        rec({
          note: `Conflict on edge ${u}–${v}: both ${u} and ${v} are ${color[u]}! An odd cycle (B–D–E) prevents any valid 2-coloring.`,
          line: 7,
          graph: buildGraph(
            undefined,
            undefined,
            { [u]: 'swap', [v]: 'swap', B: 'found' },
            { [ek]: 'swap', [edgeKey('B', 'D')]: 'found', [edgeKey('B', 'E')]: 'found' },
          ),
          arrays: [queueLayer(), colorLayer(v, 'swap')],
          vars: { u, v, conflict: `${u}–${v}`, bipartite: false },
        })
        break
      } else {
        checkedEdges.add(ek)
        rec({
          note: `Edge ${u}–${v}: ${v} is already ${color[v]}, which differs from ${u} (${color[u]}) — consistent.`,
          line: 6,
          graph: buildGraph(u, v, {}, { [ek]: 'compare' }),
          arrays: [queueLayer(), colorLayer(v, 'compare')],
          vars: { u, v, 'color[u]': color[u], 'color[v]': color[v] },
        })
      }
    }
    if (!conflict) done.add(u)
  }

  rec({
    note: `Result: not bipartite (return false). Edge ${conflict![0]}–${conflict![1]} joins two ${color[conflict![0]]} nodes, proving an odd cycle B–D–E exists.`,
    line: 7,
    graph: buildGraph(
      undefined,
      undefined,
      { D: 'swap', E: 'swap', B: 'found' },
      {
        [edgeKey('D', 'E')]: 'swap',
        [edgeKey('B', 'D')]: 'found',
        [edgeKey('B', 'E')]: 'found',
      },
    ),
    arrays: [colorLayer()],
    vars: { bipartite: false, oddCycle: 'B–D–E' },
  })

  return {
    input: '7-node undirected graph containing an even 4-cycle and an odd 3-cycle',
    pseudo: [
      'color[s] ← RED; queue ← [s]',
      'while queue not empty:',
      '  u ← dequeue()',
      '  for v in adj[u]:',
      '    if v uncolored:',
      '      color[v] ← opposite(color[u]); enqueue(v)',
      '    else if color[v] = color[u]:',
      '      return false  // odd cycle conflict',
      'return true',
    ],
    frames,
  }
}
