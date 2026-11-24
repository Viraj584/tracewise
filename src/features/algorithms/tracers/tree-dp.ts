import { recorder, treeLayout, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const order = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
  const idx = Object.fromEntries(order.map((id, i) => [id, i]))
  const weight: Record<string, number> = { A: 6, B: 10, C: 3, D: 4, E: 5, F: 7, G: 2 }
  const children: Record<string, string[]> = {
    A: ['B', 'C'],
    B: ['D', 'E'],
    C: ['F', 'G'],
    D: [],
    E: [],
    F: [],
    G: [],
  }
  const labels = Object.fromEntries(order.map((id) => [id, `${id}:${weight[id]}`]))
  const nodes = treeLayout('A', children, labels)
  const edges: GraphEdge[] = []
  for (const [u, kids] of Object.entries(children)) {
    for (const v of kids) edges.push({ from: u, to: v })
  }

  const take: (number | null)[] = Array(order.length).fill(null)
  const skip: (number | null)[] = Array(order.length).fill(null)
  const settled = new Set<string>()
  const { frames, rec } = recorder()

  const badges = (): Record<string, string> => {
    const b: Record<string, string> = {}
    for (const id of order) {
      const i = idx[id]
      if (take[i] !== null && skip[i] !== null) b[id] = `${take[i]}/${skip[i]}`
    }
    return b
  }

  const graph = (nodeTones: Record<string, Tone> = {}, edgeTones: Record<string, Tone> = {}) => {
    const base: Record<string, Tone> = {}
    for (const id of settled) base[id] = 'visited'
    return {
      label: 'tree (badge = take/skip)',
      nodes,
      edges,
      nodeTones: { ...base, ...nodeTones },
      edgeTones,
      badges: badges(),
      plain: true,
    }
  }

  const arrays = (tones: Record<number, Tone> = {}) => [
    { label: 'take', values: [...take], indexLabels: order, tones },
    { label: 'skip', values: [...skip], indexLabels: order, tones },
  ]

  rec({
    note: 'We want the maximum-weight subset of non-adjacent nodes. For each node u, store take[u] (include u) and skip[u] (exclude u), solved bottom-up via postorder DFS.',
    line: 0,
    graph: graph({ A: 'frontier' }),
    arrays: arrays(),
    vars: { root: 'A' },
  })

  const dfs = (u: string) => {
    const ui = idx[u]
    const kids = children[u]
    if (kids.length === 0) {
      take[ui] = weight[u]
      skip[ui] = 0
      settled.add(u)
      rec({
        note: `Leaf ${u} has no children: taking it yields ${weight[u]}, skipping it yields 0.`,
        line: 2,
        graph: graph({ [u]: 'swap' }),
        arrays: arrays({ [ui]: 'swap' }),
        vars: { u, take: take[ui]!, skip: skip[ui]! },
      })
      return
    }

    rec({
      note: `Descend from ${u} into its children (${kids.join(', ')}) so their subtrees are solved before combining them at ${u}.`,
      line: 3,
      graph: graph(
        { [u]: 'frontier', ...Object.fromEntries(kids.map((v) => [v, 'compare' as Tone])) },
        Object.fromEntries(kids.map((v) => [`${u}-${v}`, 'frontier' as Tone])),
      ),
      arrays: arrays({ [ui]: 'frontier' }),
      vars: { u },
    })

    for (const v of kids) dfs(v)

    let tVal = weight[u]
    let sVal = 0
    for (const v of kids) {
      const vi = idx[v]
      const bestChild = Math.max(take[vi]!, skip[vi]!)
      tVal += skip[vi]!
      sVal += bestChild
      rec({
        note: `Merge child ${v} (${take[vi]}/${skip[vi]}) into ${u}: take[${u}] adds skip[${v}] = ${skip[vi]} (now ${tVal}), skip[${u}] adds max(${take[vi]}, ${skip[vi]}) = ${bestChild} (now ${sVal}).`,
        line: 5,
        graph: graph({ [u]: 'active', [v]: 'compare' }, { [`${u}-${v}`]: 'compare' }),
        arrays: arrays({ [ui]: 'active', [vi]: 'compare' }),
        vars: { u, child: v, take: tVal, skip: sVal },
      })
    }

    take[ui] = tVal
    skip[ui] = sVal
    settled.add(u)
    rec({
      note: `Node ${u} is complete: take[${u}] = ${tVal}, skip[${u}] = ${sVal}. ${tVal >= sVal ? `Taking ${u} is better in its subtree.` : `Skipping ${u} is better in its subtree.`}`,
      line: 6,
      graph: graph({ [u]: 'done' }),
      arrays: arrays({ [ui]: 'done' }),
      vars: { u, take: tVal, skip: sVal },
    })
  }

  dfs('A')

  // Reconstruct optimal independent set
  const chosen = new Set<string>()
  const pick = (u: string, canTake: boolean) => {
    const ui = idx[u]
    const doTake = canTake && take[ui]! >= skip[ui]!
    if (doTake) chosen.add(u)
    for (const v of children[u]) pick(v, !doTake)
  }
  pick('A', true)

  const best = Math.max(take[0]!, skip[0]!)
  const finalNodeTones: Record<string, Tone> = {}
  const finalArrTones: Record<number, Tone> = {}
  for (const id of order) {
    finalNodeTones[id] = chosen.has(id) ? 'found' : 'muted'
    finalArrTones[idx[id]] = chosen.has(id) ? 'found' : 'muted'
  }
  const chosenList = order.filter((id) => chosen.has(id))

  rec({
    note: `The answer at root A is max(${take[0]}, ${skip[0]}) = ${best}, achieved by picking {${chosenList.join(', ')}} (${chosenList.map((id) => weight[id]).join(' + ')} = ${best}).`,
    line: 8,
    graph: graph(finalNodeTones),
    arrays: arrays(finalArrTones),
    vars: { answer: best, chosen: chosenList.join(',') },
  })

  return {
    input: '7-node rooted tree with node weights A:6, B:10, C:3, D:4, E:5, F:7, G:2',
    pseudo: [
      'function dfs(u):',
      '  take[u] ← weight[u]; skip[u] ← 0',
      '  if u is leaf: return',
      '  for v in children[u]:',
      '    dfs(v)',
      '    take[u] ← take[u] + skip[v]; skip[u] ← skip[u] + max(take[v], skip[v])',
      '  // subtree u solved',
      '',
      'dfs(root); return max(take[root], skip[root])',
    ],
    frames,
  }
}
