import { recorder, type ArrayLayer, type GraphEdge, type GraphNode, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes: GraphNode[] = [
    { id: 'A', x: 12, y: 26 },
    { id: 'B', x: 12, y: 74 },
    { id: 'C', x: 38, y: 20 },
    { id: 'D', x: 38, y: 56 },
    { id: 'E', x: 38, y: 86 },
    { id: 'F', x: 66, y: 34 },
    { id: 'G', x: 90, y: 52 },
  ]
  const edges: GraphEdge[] = [
    ['A', 'C'],
    ['A', 'D'],
    ['B', 'D'],
    ['B', 'E'],
    ['C', 'F'],
    ['D', 'F'],
    ['F', 'G'],
    ['E', 'G'],
  ].map(([from, to]) => ({ from, to, directed: true }))

  const adj: Record<string, string[]> = Object.fromEntries(nodes.map((n) => [n.id, []]))
  const indeg: Record<string, number> = Object.fromEntries(nodes.map((n) => [n.id, 0]))
  for (const { from, to } of edges) {
    adj[from].push(to)
    indeg[to]++
  }

  const { frames, rec } = recorder()
  const queue: string[] = nodes.filter((n) => indeg[n.id] === 0).map((n) => n.id)
  const order: string[] = []
  const removedEdges = new Set<string>()

  const buildGraph = (
    cur?: string,
    look?: string,
    activeEdge?: string,
    allDone = false,
  ) => {
    const nodeTones: Record<string, Tone> = {}
    if (allDone) {
      for (const n of nodes) nodeTones[n.id] = 'done'
    } else {
      for (const id of order) nodeTones[id] = 'visited'
      for (const id of queue) nodeTones[id] = 'frontier'
      if (cur) nodeTones[cur] = 'active'
      if (look) nodeTones[look] = indeg[look] === 0 ? 'swap' : 'compare'
    }

    const edgeTones: Record<string, Tone> = {}
    if (allDone) {
      for (const e of edges) edgeTones[`${e.from}-${e.to}`] = 'done'
    } else {
      for (const ek of removedEdges) edgeTones[ek] = 'muted'
      if (activeEdge) edgeTones[activeEdge] = 'active'
    }

    const badges = allDone
      ? Object.fromEntries(order.map((id, i) => [id, `#${i + 1}`]))
      : Object.fromEntries(nodes.map((n) => [n.id, `in=${indeg[n.id]}`]))

    return {
      label: 'DAG (badge = remaining indegree)',
      nodes,
      edges,
      nodeTones,
      edgeTones,
      badges,
    }
  }

  const indegLayer = (highlight?: string, tone: Tone = 'compare'): ArrayLayer => ({
    label: 'indeg',
    values: nodes.map((n) => indeg[n.id]),
    indexLabels: nodes.map((n) => n.id),
    tones: Object.fromEntries(
      nodes.map((n, i) => [
        i,
        (n.id === highlight
          ? tone
          : order.includes(n.id)
            ? 'visited'
            : indeg[n.id] === 0
              ? 'frontier'
              : 'muted') as Tone,
      ]),
    ),
  })

  const queueLayer = (): ArrayLayer => ({
    label: 'queue',
    values: queue.length ? [...queue] : ['∅'],
    tones: queue.length
      ? Object.fromEntries(queue.map((_, i) => [i, 'frontier' as Tone]))
      : { 0: 'muted' },
  })

  const orderLayer = (done = false): ArrayLayer => ({
    label: 'order',
    values: order.length ? [...order] : ['—'],
    tones: order.length
      ? Object.fromEntries(order.map((_, i) => [i, (done ? 'done' : 'visited') as Tone]))
      : { 0: 'muted' },
  })

  rec({
    note: `Compute every node's indegree. Nodes with indegree 0 ([${queue.join(', ')}]) have no unmet prerequisites, so seed the queue with them.`,
    line: 1,
    graph: buildGraph(),
    arrays: [indegLayer(), queueLayer(), orderLayer()],
    vars: { ready: queue.join(', '), emitted: 0 },
  })

  while (queue.length > 0) {
    const u = queue.shift()!
    order.push(u)
    rec({
      note: `Dequeue ${u} (indegree 0) and append it to the topological order. Now peel off its outgoing edges.`,
      line: 3,
      graph: buildGraph(u),
      arrays: [indegLayer(u, 'active'), queueLayer(), orderLayer()],
      vars: { u, emitted: order.length },
    })

    for (const v of adj[u]) {
      const ek = `${u}-${v}`
      indeg[v]--
      removedEdges.add(ek)
      if (indeg[v] === 0) {
        queue.push(v)
        rec({
          note: `Remove edge ${u} → ${v}: indegree[${v}] drops to 0, so all prerequisites of ${v} are satisfied — enqueue ${v}.`,
          line: 7,
          graph: buildGraph(u, v, ek),
          arrays: [indegLayer(v, 'swap'), queueLayer(), orderLayer()],
          vars: { u, v, [`indeg[${v}]`]: 0 },
        })
      } else {
        rec({
          note: `Remove edge ${u} → ${v}: indegree[${v}] drops to ${indeg[v]} (still waiting on ${indeg[v]} prerequisite${indeg[v] === 1 ? '' : 's'}).`,
          line: 6,
          graph: buildGraph(u, v, ek),
          arrays: [indegLayer(v, 'compare'), queueLayer(), orderLayer()],
          vars: { u, v, [`indeg[${v}]`]: indeg[v] },
        })
      }
    }
  }

  rec({
    note: `Topological sort complete: all ${order.length} nodes placed in order [${order.join(', ')}], so every directed edge u → v has u before v.`,
    line: 8,
    graph: buildGraph(undefined, undefined, undefined, true),
    arrays: [orderLayer(true)],
    vars: { total: order.length, order: order.join(', ') },
  })

  return {
    input: '7-node DAG with 8 dependency edges (Kahn’s algorithm)',
    pseudo: [
      'indeg[v] ← number of incoming edges to v',
      'queue ← all nodes v with indeg[v] = 0',
      'while queue not empty:',
      '  u ← dequeue(); order.append(u)',
      '  for v in adj[u]:',
      '    indeg[v] ← indeg[v] − 1',
      '    if indeg[v] = 0:',
      '      enqueue(v)',
      'return order  (valid DAG iff |order| = n)',
    ],
    frames,
  }
}
