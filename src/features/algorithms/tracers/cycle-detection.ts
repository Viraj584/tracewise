import { recorder, type ArrayLayer, type GraphEdge, type GraphNode, type Tone, type Tracer } from '../trace'

type State = 0 | 1 | 2 // 0 = unvisited, 1 = visiting (on stack), 2 = finished

export const trace: Tracer = () => {
  const nodes: GraphNode[] = [
    { id: 'A', x: 10, y: 50 },
    { id: 'B', x: 34, y: 20 },
    { id: 'C', x: 62, y: 18 },
    { id: 'G', x: 88, y: 26 },
    { id: 'D', x: 36, y: 68 },
    { id: 'E', x: 64, y: 52 },
    { id: 'F', x: 86, y: 78 },
  ]
  const edges: GraphEdge[] = [
    ['A', 'B'],
    ['B', 'C'],
    ['C', 'G'],
    ['A', 'D'],
    ['D', 'C'],
    ['D', 'E'],
    ['E', 'F'],
    ['F', 'D'],
  ].map(([from, to]) => ({ from, to, directed: true }))

  const adj: Record<string, string[]> = Object.fromEntries(nodes.map((n) => [n.id, []]))
  for (const { from, to } of edges) adj[from].push(to)

  const { frames, rec } = recorder()
  const state: Record<string, State> = Object.fromEntries(nodes.map((n) => [n.id, 0 as State]))
  const stack: string[] = []
  const treeEdges = new Set<string>()
  const cycle: string[] = []

  const stateLabel = (s: State) => (s === 0 ? 'new' : s === 1 ? 'path' : 'done')

  const buildGraph = (
    cur?: string,
    look?: string,
    extraNodeTones: Record<string, Tone> = {},
    extraEdgeTones: Record<string, Tone> = {},
  ) => {
    const nodeTones: Record<string, Tone> = {}
    for (const n of nodes) {
      if (state[n.id] === 2) nodeTones[n.id] = 'visited'
      else if (state[n.id] === 1) nodeTones[n.id] = 'frontier'
    }
    if (cur) nodeTones[cur] = 'active'
    if (look) nodeTones[look] = 'compare'
    Object.assign(nodeTones, extraNodeTones)

    const edgeTones: Record<string, Tone> = {}
    for (const ek of treeEdges) edgeTones[ek] = 'visited'
    Object.assign(edgeTones, extraEdgeTones)

    const badges = Object.fromEntries(nodes.map((n) => [n.id, stateLabel(state[n.id])]))
    return {
      label: 'directed graph (3-state DFS: new / path / done)',
      nodes,
      edges,
      nodeTones,
      edgeTones,
      badges,
    }
  }

  const stackLayer = (): ArrayLayer => ({
    label: 'path',
    values: stack.length ? [...stack] : ['∅'],
    tones: stack.length
      ? Object.fromEntries(stack.map((_, i) => [i, (i === stack.length - 1 ? 'active' : 'frontier') as Tone]))
      : { 0: 'muted' },
    pointers: stack.length ? { top: stack.length - 1 } : undefined,
  })

  const stateLayer = (highlight?: string, tone: Tone = 'active'): ArrayLayer => ({
    label: 'state',
    values: nodes.map((n) => stateLabel(state[n.id])),
    indexLabels: nodes.map((n) => n.id),
    tones: Object.fromEntries(
      nodes.map((n, i) => [
        i,
        (n.id === highlight
          ? tone
          : state[n.id] === 2
            ? 'visited'
            : state[n.id] === 1
              ? 'frontier'
              : 'muted') as Tone,
      ]),
    ),
  })

  rec({
    note: 'Detect a directed cycle using 3-state DFS: only an edge to a node currently on the active path (state = path) is a cycle.',
    line: 0,
    graph: buildGraph(),
    arrays: [stackLayer(), stateLayer()],
    vars: { cycleFound: false },
  })

  const dfs = (u: string): boolean => {
    state[u] = 1
    stack.push(u)
    rec({
      note: `Enter ${u}: mark state[${u}] = path and push ${u} onto the active recursion stack.`,
      line: 2,
      graph: buildGraph(u),
      arrays: [stackLayer(), stateLayer(u, 'active')],
      vars: { u, pathLen: stack.length },
    })

    for (const v of adj[u]) {
      const ek = `${u}-${v}`
      if (state[v] === 1) {
        const start = stack.indexOf(v)
        cycle.push(...stack.slice(start), v)
        const cycNodes: Record<string, Tone> = {}
        const cycEdges: Record<string, Tone> = {}
        for (let i = 0; i < cycle.length - 1; i++) {
          cycNodes[cycle[i]] = 'found'
          cycEdges[`${cycle[i]}-${cycle[i + 1]}`] = 'found'
        }
        cycEdges[ek] = 'swap'
        rec({
          note: `Back edge ${u} → ${v}: ${v} is still on the active path (state = path)! Cycle detected: ${cycle.join(' → ')}.`,
          line: 5,
          graph: buildGraph(undefined, undefined, cycNodes, cycEdges),
          arrays: [stackLayer(), stateLayer(v, 'swap')],
          vars: { u, v, backEdge: `${u}→${v}`, cycle: cycle.join('→') },
        })
        return true
      }
      if (state[v] === 2) {
        rec({
          note: `Inspect edge ${u} → ${v}: ${v} already finished (state = done), so this cross edge cannot form a cycle — skip it.`,
          line: 6,
          graph: buildGraph(u, v, {}, { [ek]: 'compare' }),
          arrays: [stackLayer(), stateLayer(v, 'compare')],
          vars: { u, v, stateV: 'done', cycle: false },
        })
        continue
      }
      treeEdges.add(ek)
      if (dfs(v)) return true
    }

    state[u] = 2
    stack.pop()
    rec({
      note: `All outgoing edges from ${u} are safe. Mark state[${u}] = done and pop ${u} from the active path.`,
      line: 8,
      graph: buildGraph(stack[stack.length - 1]),
      arrays: [stackLayer(), stateLayer(u, 'visited')],
      vars: { finished: u, pathLen: stack.length },
    })
    return false
  }

  dfs('A')

  const finalNodes: Record<string, Tone> = {}
  const finalEdges: Record<string, Tone> = {}
  for (let i = 0; i < cycle.length - 1; i++) {
    finalNodes[cycle[i]] = 'found'
    finalEdges[`${cycle[i]}-${cycle[i + 1]}`] = 'found'
  }
  rec({
    note: `Result: cycle found (return true). The directed cycle is ${cycle.join(' → ')}, while the earlier edge D → C to finished node C was safely ignored.`,
    line: 5,
    graph: buildGraph(undefined, undefined, finalNodes, finalEdges),
    arrays: [
      {
        label: 'cycle',
        values: cycle,
        tones: Object.fromEntries(cycle.map((_, i) => [i, 'found' as Tone])),
      },
      stateLayer(),
    ],
    vars: { hasCycle: true, cycle: cycle.join(' → ') },
  })

  return {
    input: '7-node directed graph with a harmless cross edge (D→C) and a cycle (D→E→F→D)',
    pseudo: [
      'state[*] ← NEW',
      'dfs(u):',
      '  state[u] ← PATH',
      '  for v in adj[u]:',
      '    if state[v] = PATH:',
      '      return true  // back edge = cycle',
      '    if state[v] = DONE: continue',
      '    if dfs(v): return true',
      '  state[u] ← DONE',
      '  return false',
    ],
    frames,
  }
}
