import { recorder, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes = [
    { id: 'A', x: 10, y: 50 },
    { id: 'B', x: 30, y: 18 },
    { id: 'C', x: 30, y: 82 },
    { id: 'D', x: 56, y: 18 },
    { id: 'F', x: 56, y: 82 },
    { id: 'E', x: 74, y: 50 },
    { id: 'G', x: 92, y: 50 },
  ]
  const edges: GraphEdge[] = [
    { from: 'A', to: 'B', directed: true },
    { from: 'B', to: 'C', directed: true },
    { from: 'C', to: 'A', directed: true },
    { from: 'B', to: 'D', directed: true },
    { from: 'C', to: 'F', directed: true },
    { from: 'F', to: 'D', directed: true },
    { from: 'D', to: 'E', directed: true },
    { from: 'E', to: 'F', directed: true },
    { from: 'E', to: 'G', directed: true },
  ]
  const ids = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
  const adj: Record<string, string[]> = Object.fromEntries(ids.map((id) => [id, []]))
  for (const e of edges) adj[e.from].push(e.to)

  const disc: Record<string, number> = {}
  const low: Record<string, number> = {}
  const onStack = new Set<string>()
  const stack: string[] = []
  const comp: Record<string, number> = {}
  const sccs: string[][] = []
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
      if (finished) nodeTones[id] = 'done'
      else if (id in comp) nodeTones[id] = 'done'
      else if (onStack.has(id)) nodeTones[id] = 'frontier'
    }
    if (cur) nodeTones[cur] = 'active'
    Object.assign(nodeTones, extraNodeTones)

    const edgeTones: Record<string, Tone> = {}
    for (const e of edges) {
      const k = `${e.from}-${e.to}`
      if (e.from in comp && e.to in comp) {
        edgeTones[k] = comp[e.from] === comp[e.to] ? (finished ? 'found' : 'done') : 'muted'
      }
    }
    if (edgeHi) edgeTones[edgeHi.k] = edgeHi.tone

    const badges: Record<string, string> = {}
    for (const id of ids) {
      if (finished) badges[id] = `C${comp[id]}`
      else if (id in disc) badges[id] = `${disc[id]}/${low[id]}`
    }

    return {
      label: finished ? 'graph (badge: component)' : 'digraph (badge: disc/low)',
      nodes,
      edges,
      nodeTones,
      edgeTones,
      badges,
    }
  }

  const stackArray = (popHighlight?: Set<string>) => ({
    label: 'stack',
    values: stack.length ? [...stack] : ['∅'],
    tones: stack.length
      ? Object.fromEntries(
          stack.map((id, i) => [i, (popHighlight?.has(id) ? 'found' : i === stack.length - 1 ? 'active' : 'frontier') as Tone]),
        )
      : { 0: 'muted' as Tone },
  })

  const sccArray = (hiIds: string[] = []) => ({
    label: 'comp',
    values: ids.map((id) => (id in comp ? `C${comp[id]}` : '—')),
    indexLabels: ids,
    tones: Object.fromEntries(
      ids.map((id, i) => [
        i,
        (hiIds.includes(id) ? 'found' : id in comp ? 'done' : 'muted') as Tone,
      ]),
    ),
  })

  rec({
    note: 'Run Tarjan’s single-pass DFS. Each node gets a discovery time disc and a low-link (smallest disc reachable via the stack).',
    line: 0,
    graph: buildGraph(),
    arrays: [stackArray(), sccArray()],
    vars: { timer, sccs: 0 },
  })

  const dfs = (u: string) => {
    disc[u] = low[u] = timer++
    stack.push(u)
    onStack.add(u)
    rec({
      note: `Discover ${u}: set disc[${u}] = low[${u}] = ${disc[u]} and push ${u} onto the Tarjan stack.`,
      line: 2,
      graph: buildGraph(u),
      arrays: [stackArray(), sccArray()],
      vars: { u, disc: disc[u], low: low[u] },
    })

    for (const v of adj[u]) {
      const k = `${u}-${v}`
      if (!(v in disc)) {
        dfs(v)
        if (low[v] < low[u]) {
          low[u] = low[v]
          rec({
            note: `Returning from ${v} to ${u}: low[${v}] = ${low[v]} < low[${u}], so pull low[${u}] down to ${low[u]}.`,
            line: 6,
            graph: buildGraph(u, { k, tone: 'swap' }, { [v]: 'compare' }),
            arrays: [stackArray(), sccArray()],
            vars: { u, v, 'low[u]': low[u], 'low[v]': low[v] },
          })
        }
      } else if (onStack.has(v)) {
        const prev = low[u]
        low[u] = Math.min(low[u], disc[v])
        rec({
          note: `Back-edge ${u}→${v}: ${v} is on the stack with disc=${disc[v]}, so low[${u}] updates from ${prev} to ${low[u]}.`,
          line: 8,
          graph: buildGraph(u, { k, tone: 'swap' }, { [v]: 'compare' }),
          arrays: [stackArray(), sccArray()],
          vars: { u, v, 'disc[v]': disc[v], 'low[u]': low[u] },
        })
      } else {
        rec({
          note: `Cross-edge ${u}→${v}: ${v} already belongs to finished component C${comp[v]} (not on stack), so ignore it.`,
          line: 7,
          graph: buildGraph(u, { k, tone: 'muted' }, { [v]: 'done' }),
          arrays: [stackArray(), sccArray()],
          vars: { u, v, onStack: false },
        })
      }
    }

    if (low[u] === disc[u]) {
      const members: string[] = []
      const cid = sccs.length + 1
      let popped = ''
      do {
        popped = stack.pop()!
        onStack.delete(popped)
        comp[popped] = cid
        members.push(popped)
      } while (popped !== u)
      sccs.push(members)
      const hi: Record<string, Tone> = Object.fromEntries(members.map((m) => [m, 'found' as Tone]))
      rec({
        note: `low[${u}] = disc[${u}] = ${disc[u]}, so ${u} is the root of SCC C${cid}: pop {${members.join(', ')}} from the stack.`,
        line: 10,
        graph: buildGraph(undefined, undefined, hi),
        arrays: [stackArray(), sccArray(members)],
        vars: { root: u, component: `C${cid}`, members: members.join(',') },
      })
    }
  }

  for (const id of ids) {
    if (!(id in disc)) dfs(id)
  }

  rec({
    note: `Done: found all ${sccs.length} strongly connected components (${sccs.map((c, i) => `C${i + 1}={${c.join(',')}}`).join(', ')}). Internal cycle edges are highlighted.`,
    line: 12,
    graph: buildGraph(undefined, undefined, {}, true),
    arrays: [stackArray(), sccArray(ids)],
    vars: { totalSCCs: sccs.length },
  })

  return {
    input: '7-node directed graph with 9 edges and 3 strongly connected components',
    pseudo: [
      'timer ← 0; stack ← []',
      'dfs(u):',
      '  disc[u] ← low[u] ← timer++; push(u)',
      '  for v in adj[u]:',
      '    if v unvisited:',
      '      dfs(v)',
      '      low[u] ← min(low[u], low[v])',
      '    else if v on stack:',
      '      low[u] ← min(low[u], disc[v])',
      '  if low[u] = disc[u]:',
      '    pop stack until u → new SCC',
      '',
      'return components',
    ],
    frames,
  }
}
