import { recorder, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes = [
    { id: 'S', x: 10, y: 50 },
    { id: 'A', x: 36, y: 20 },
    { id: 'B', x: 36, y: 80 },
    { id: 'C', x: 66, y: 20 },
    { id: 'D', x: 66, y: 80 },
    { id: 'T', x: 92, y: 50 },
  ]
  const spec = [
    { from: 'S', to: 'A', cap: 3 },
    { from: 'S', to: 'B', cap: 2 },
    { from: 'A', to: 'D', cap: 2 },
    { from: 'A', to: 'C', cap: 3 },
    { from: 'B', to: 'D', cap: 2 },
    { from: 'C', to: 'T', cap: 3 },
    { from: 'D', to: 'T', cap: 2 },
  ]
  const ids = nodes.map((n) => n.id)
  const cap: Record<string, Record<string, number>> = Object.fromEntries(ids.map((u) => [u, {}]))
  const flow: Record<string, Record<string, number>> = Object.fromEntries(ids.map((u) => [u, {}]))
  const adj: Record<string, string[]> = Object.fromEntries(ids.map((u) => [u, []]))

  for (const e of spec) {
    cap[e.from][e.to] = e.cap
    cap[e.to][e.from] = 0
    flow[e.from][e.to] = 0
    flow[e.to][e.from] = 0
    adj[e.from].push(e.to)
    adj[e.to].push(e.from)
  }

  const edgeKey = (u: string, v: string) => {
    const fwd = spec.find((e) => e.from === u && e.to === v)
    if (fwd) return { k: `${fwd.from}-${fwd.to}`, backward: false }
    const bwd = spec.find((e) => e.from === v && e.to === u)!
    return { k: `${bwd.from}-${bwd.to}`, backward: true }
  }

  const { frames, rec } = recorder()
  let maxFlow = 0

  const buildGraph = (
    nodeTones: Record<string, Tone> = {},
    edgeTones: Record<string, Tone> = {},
    finished = false,
  ) => {
    const edges: GraphEdge[] = spec.map((e) => ({
      from: e.from,
      to: e.to,
      w: `${flow[e.from][e.to]}/${e.cap}`,
      directed: true,
    }))
    const mergedEdges: Record<string, Tone> = {}
    for (const e of spec) {
      const k = `${e.from}-${e.to}`
      const f = flow[e.from][e.to]
      if (f === e.cap) mergedEdges[k] = finished ? 'found' : 'done'
      else if (f > 0) mergedEdges[k] = 'visited'
      else if (finished) mergedEdges[k] = 'muted'
    }
    Object.assign(mergedEdges, edgeTones)
    return {
      label: 'flow network (edge: flow/capacity)',
      nodes,
      edges,
      nodeTones,
      edgeTones: mergedEdges,
    }
  }

  const edgeStatusArray = (hiKeys: Set<string> = new Set()) => ({
    label: 'edges',
    values: spec.map((e) => `${flow[e.from][e.to]}/${e.cap}`),
    indexLabels: spec.map((e) => `${e.from}${e.to}`),
    tones: Object.fromEntries(
      spec.map((e, i) => {
        const k = `${e.from}-${e.to}`
        if (hiKeys.has(k)) return [i, 'swap' as Tone]
        if (flow[e.from][e.to] === e.cap) return [i, 'done' as Tone]
        if (flow[e.from][e.to] > 0) return [i, 'visited' as Tone]
        return [i, 'muted' as Tone]
      }),
    ),
  })

  rec({
    note: 'Start with 0 flow on every edge. Edmonds-Karp repeatedly uses BFS to find the shortest augmenting path from S to T in the residual graph.',
    line: 0,
    graph: buildGraph({ S: 'active', T: 'frontier' }),
    arrays: [edgeStatusArray()],
    vars: { maxFlow, iter: 0 },
  })

  let iter = 0
  while (true) {
    iter++
    const parent: Record<string, string | null> = { S: null }
    const queue = ['S']
    const visited = new Set<string>(['S'])

    while (queue.length && !visited.has('T')) {
      const u = queue.shift()!
      for (const v of adj[u]) {
        const res = (cap[u][v] ?? 0) - (flow[u][v] ?? 0)
        if (!visited.has(v) && res > 0) {
          visited.add(v)
          parent[v] = u
          queue.push(v)
        }
      }
    }

    if (!visited.has('T')) {
      const cutNodes = Object.fromEntries(ids.map((id) => [id, (visited.has(id) ? 'active' : 'done') as Tone]))
      rec({
        note: `BFS from S reaches only {${[...visited].join(', ')}} — no residual path to T remains. By max-flow min-cut, the final maximum flow is ${maxFlow}.`,
        line: 9,
        graph: buildGraph(cutNodes, {}, true),
        arrays: [edgeStatusArray()],
        vars: { maxFlow, reachableFromS: [...visited].join(',') },
      })
      break
    }

    const bfsEdges: Record<string, Tone> = {}
    for (const [v, u] of Object.entries(parent)) {
      if (u) bfsEdges[edgeKey(u, v).k] = 'frontier'
    }
    rec({
      note: `BFS pass ${iter} discovers ${visited.size} nodes in the residual graph and reaches T in ${(() => {
        let hops = 0
        let node: string | null = 'T'
        while (node && parent[node]) {
          hops++
          node = parent[node]
        }
        return hops
      })()} hops.`,
      line: 2,
      graph: buildGraph(
        Object.fromEntries([...visited].map((id) => [id, (id === 'T' ? 'found' : 'frontier') as Tone])),
        bfsEdges,
      ),
      arrays: [
        { label: 'BFS seen', values: [...visited], tones: Object.fromEntries([...visited].map((_, i) => [i, 'frontier' as Tone])) },
        edgeStatusArray(),
      ],
      vars: { iter, reachedT: true, maxFlow },
    })

    const path: string[] = []
    let cur: string | null = 'T'
    let bottleneck = Infinity
    while (cur && parent[cur]) {
      const prev: string = parent[cur]!
      const res = (cap[prev][cur] ?? 0) - (flow[prev][cur] ?? 0)
      bottleneck = Math.min(bottleneck, res)
      path.push(cur)
      cur = prev
    }
    path.push('S')
    path.reverse()

    const pathNodes: Record<string, Tone> = Object.fromEntries(path.map((id) => [id, 'active' as Tone]))
    const pathEdgeTones: Record<string, Tone> = {}
    const touchedKeys = new Set<string>()
    const backwardSteps: string[] = []
    for (let i = 0; i < path.length - 1; i++) {
      const info = edgeKey(path[i], path[i + 1])
      pathEdgeTones[info.k] = info.backward ? 'swap' : 'compare'
      touchedKeys.add(info.k)
      if (info.backward) backwardSteps.push(`${path[i]}→${path[i + 1]} (cancels ${path[i + 1]}→${path[i]})`)
    }

    rec({
      note: backwardSteps.length
        ? `BFS finds shortest augmenting path ${path.join(' → ')} using backward residual edge ${backwardSteps.join(', ')}, with bottleneck ${bottleneck}.`
        : `BFS finds shortest augmenting path ${path.join(' → ')} with bottleneck capacity ${bottleneck}.`,
      line: 3,
      graph: buildGraph(pathNodes, pathEdgeTones),
      arrays: [
        { label: 'path', values: path, tones: Object.fromEntries(path.map((_, i) => [i, 'active' as Tone])) },
        edgeStatusArray(),
      ],
      vars: { iter, bottleneck, maxFlow },
    })

    for (let i = 0; i < path.length - 1; i++) {
      const u = path[i], v = path[i + 1]
      flow[u][v] += bottleneck
      flow[v][u] -= bottleneck
    }
    maxFlow += bottleneck

    const updatedEdgeTones: Record<string, Tone> = {}
    for (const k of touchedKeys) updatedEdgeTones[k] = 'swap'
    rec({
      note: backwardSteps.length
        ? `Push ${bottleneck} units along ${path.join(' → ')}, redirecting earlier flow from A→D into A→C. Total flow increases to ${maxFlow}.`
        : `Push ${bottleneck} units along ${path.join(' → ')}. Total flow increases to ${maxFlow}.`,
      line: 7,
      graph: buildGraph(Object.fromEntries(path.map((id) => [id, 'swap' as Tone])), updatedEdgeTones),
      arrays: [edgeStatusArray(touchedKeys)],
      vars: { iter, pushed: bottleneck, maxFlow },
    })
  }

  rec({
    note: `Done: Edmonds-Karp completed with total maximum flow ${maxFlow}. Saturated edges out of S (3/3 and 2/2) form a matching minimum cut of capacity ${maxFlow}.`,
    line: 10,
    graph: buildGraph({ S: 'found', T: 'found' }, {}, true),
    arrays: [edgeStatusArray()],
    vars: { maxFlow, minCut: maxFlow },
  })

  return {
    input: '6-node flow network from S to T (7 directed edges)',
    pseudo: [
      'flow[u][v] ← 0 for all edges; maxFlow ← 0',
      'loop:',
      '  run BFS in residual graph from S to T',
      '  if T not reached: break',
      '  bottleneck ← min residual capacity on path',
      '  for each (u, v) on path:',
      '    flow[u][v] += bottleneck',
      '    flow[v][u] -= bottleneck',
      '  maxFlow += bottleneck',
      '// no augmenting path left',
      'return maxFlow',
    ],
    frames,
  }
}
