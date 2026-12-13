import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes = [
    { id: 'A', x: 12, y: 50 }, { id: 'B', x: 36, y: 18 }, { id: 'C', x: 36, y: 82 }, { id: 'D', x: 62, y: 12 },
    { id: 'E', x: 62, y: 50 }, { id: 'F', x: 62, y: 88 }, { id: 'G', x: 88, y: 34 }, { id: 'H', x: 88, y: 72 },
  ]
  const edges = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'E'], ['C', 'F'], ['D', 'G'], ['E', 'G'], ['F', 'H'], ['E', 'H']].map(([from, to]) => ({ from, to }))
  const adj: Record<string, string[]> = {}
  for (const { from, to } of edges) {
    ;(adj[from] ??= []).push(to)
    ;(adj[to] ??= []).push(from)
  }
  const { frames, rec } = recorder()
  const dist: Record<string, number> = { A: 0 }
  const parent: Record<string, string> = {}
  const queue = ['A']
  const done = new Set<string>()
  const tones = (cur?: string, look?: string): Record<string, Tone> => {
    const t: Record<string, Tone> = {}
    for (const n of done) t[n] = 'visited'
    for (const n of queue) t[n] = 'frontier'
    if (cur) t[cur] = 'active'
    if (look) t[look] = 'compare'
    return t
  }
  const key = (a: string, b: string) => { const e = edges.find((x) => (x.from === a && x.to === b) || (x.from === b && x.to === a))!; return `${e.from}-${e.to}` }
  const tree = () => Object.fromEntries(Object.entries(parent).map(([c, p]) => [key(p, c), 'visited' as Tone]))
  const g = (cur?: string, look?: string) => ({ nodes, edges, nodeTones: tones(cur, look), badges: { ...dist }, edgeTones: tree() })
  const q = () => ({
    label: 'queue',
    values: [...queue],
    ids: [...queue],
    tones: Object.fromEntries(queue.map((_, i) => [i, 'frontier' as const])),
  })
  rec({ note: 'Start at A with distance 0. The queue holds the frontier: nodes found but not yet expanded.', line: 0, graph: g(), arrays: [q()] })
  while (queue.length) {
    const u = queue.shift()!
    rec({ note: `Dequeue ${u} (distance ${dist[u]}). Everything at distance ${dist[u]} leaves the queue before anything farther.`, line: 2, graph: g(u), arrays: [q()], vars: { u, 'dist[u]': dist[u] } })
    for (const v of adj[u]) {
      if (v in dist) {
        rec({ note: `${v} was already discovered, so skip it.`, line: 4, graph: g(u, v), arrays: [q()], vars: { u, v } })
        continue
      }
      dist[v] = dist[u] + 1
      parent[v] = u
      queue.push(v)
      rec({ note: `${v} is new: its distance is ${dist[v]}. Enqueue it.`, line: 5, graph: g(u, v), arrays: [q()], vars: { u, v, 'dist[v]': dist[v] } })
    }
    done.add(u)
  }
  rec({ note: 'The queue is empty. The highlighted edges form the BFS tree: each node is reached by a shortest path from A.', line: 7, graph: g(), arrays: [{ label: 'dist', values: nodes.map((n) => dist[n.id]), indexLabels: nodes.map((n) => n.id) }] })
  return {
    input: 'Undirected graph with 8 nodes, start A',
    pseudo: ['dist[s] ← 0; queue ← [s]', 'while queue not empty:', '  u ← dequeue()', '  for v in adj[u]:', '    if v seen: continue', '    dist[v] ← dist[u] + 1; enqueue(v)', '', 'return dist'],
    frames,
  }
}
