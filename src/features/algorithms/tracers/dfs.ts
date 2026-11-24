import { recorder, type ArrayLayer, type GraphEdge, type GraphNode, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes: GraphNode[] = [
    { id: 'A', x: 12, y: 50 },
    { id: 'B', x: 36, y: 20 },
    { id: 'C', x: 36, y: 80 },
    { id: 'D', x: 62, y: 14 },
    { id: 'E', x: 62, y: 50 },
    { id: 'F', x: 62, y: 86 },
    { id: 'G', x: 88, y: 30 },
    { id: 'H', x: 88, y: 74 },
  ]
  const edges: GraphEdge[] = [
    ['A', 'B'],
    ['A', 'C'],
    ['B', 'D'],
    ['B', 'E'],
    ['C', 'E'],
    ['C', 'F'],
    ['D', 'G'],
    ['E', 'G'],
    ['F', 'H'],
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
  const visited = new Set<string>()
  const finished = new Set<string>()
  const stack: string[] = []
  const order: string[] = []
  const treeEdges = new Set<string>()
  const tin: Record<string, number> = {}
  const tout: Record<string, number> = {}
  let timer = 0

  const buildGraph = (cur?: string, look?: string, lookEdge?: string, allDone = false) => {
    const nodeTones: Record<string, Tone> = {}
    if (allDone) {
      for (const n of nodes) nodeTones[n.id] = 'done'
    } else {
      for (const id of finished) nodeTones[id] = 'visited'
      for (const id of stack) nodeTones[id] = 'frontier'
      if (cur) nodeTones[cur] = 'active'
      if (look) nodeTones[look] = 'compare'
    }
    const edgeTones: Record<string, Tone> = {}
    for (const ek of treeEdges) edgeTones[ek] = allDone ? 'done' : 'visited'
    if (lookEdge) edgeTones[lookEdge] = 'compare'

    const badges: Record<string, string> = {}
    for (const id of Object.keys(tin)) {
      badges[id] = tout[id] !== undefined ? `${tin[id]}/${tout[id]}` : `${tin[id]}/·`
    }
    return {
      label: 'graph (badge = tin/tout)',
      nodes,
      edges,
      nodeTones,
      edgeTones,
      badges,
    }
  }

  const stackLayer = (): ArrayLayer => ({
    label: 'stack',
    values: stack.length ? [...stack] : ['∅'],
    tones: stack.length
      ? Object.fromEntries(stack.map((_, i) => [i, (i === stack.length - 1 ? 'active' : 'frontier') as Tone]))
      : { 0: 'muted' },
    pointers: stack.length ? { top: stack.length - 1 } : undefined,
  })

  const orderLayer = (done = false): ArrayLayer => ({
    label: 'order',
    values: order.length ? [...order] : ['—'],
    tones: order.length
      ? Object.fromEntries(order.map((_, i) => [i, (done ? 'done' : 'visited') as Tone]))
      : { 0: 'muted' },
  })

  rec({
    note: 'Start DFS at A. Depth-first search follows one path as deep as possible before backtracking.',
    line: 0,
    graph: buildGraph(),
    arrays: [stackLayer(), orderLayer()],
    vars: { timer: 0 },
  })

  const dfs = (u: string, parent?: string) => {
    visited.add(u)
    stack.push(u)
    order.push(u)
    tin[u] = ++timer
    if (parent) treeEdges.add(edgeKey(parent, u))

    rec({
      note: parent
        ? `Enter ${u} from ${parent} (tin = ${tin[u]}). Push ${u} onto the call stack and explore its neighbors.`
        : `Enter start node ${u} (tin = ${tin[u]}). Push ${u} onto the call stack.`,
      line: 2,
      graph: buildGraph(u),
      arrays: [stackLayer(), orderLayer()],
      vars: { u, tin: tin[u], depth: stack.length - 1 },
    })

    for (const v of adj[u]) {
      if (v === parent) continue
      const ek = edgeKey(u, v)
      if (visited.has(v)) {
        rec({
          note: `Inspect edge ${u}–${v}: ${v} was already discovered (tin = ${tin[v]}), so skip it to avoid revisiting.`,
          line: 4,
          graph: buildGraph(u, v, ek),
          arrays: [stackLayer(), orderLayer()],
          vars: { u, v, seen: true },
        })
        continue
      }
      dfs(v, u)
    }

    tout[u] = ++timer
    stack.pop()
    finished.add(u)
    rec({
      note: `All neighbors of ${u} are explored (tout = ${tout[u]}). Pop ${u} and backtrack${stack.length ? ` to ${stack[stack.length - 1]}` : ''}.`,
      line: 6,
      graph: buildGraph(stack[stack.length - 1]),
      arrays: [stackLayer(), orderLayer()],
      vars: { finished: u, tout: tout[u], backTo: stack[stack.length - 1] ?? 'none' },
    })
  }

  dfs('A')

  rec({
    note: `DFS complete. Discovery order is [${order.join(', ')}]; highlighted edges form the DFS spanning tree with tin/tout timestamps.`,
    line: 7,
    graph: buildGraph(undefined, undefined, undefined, true),
    arrays: [orderLayer(true)],
    vars: { visited: order.length, timer },
  })

  return {
    input: 'Undirected graph with 8 nodes, start A',
    pseudo: [
      'visited ← ∅; timer ← 0',
      'dfs(u):',
      '  visited.add(u); tin[u] ← ++timer',
      '  for v in adj[u]:',
      '    if v in visited: continue',
      '    dfs(v)',
      '  tout[u] ← ++timer  // backtrack',
      'return order',
    ],
    frames,
  }
}
