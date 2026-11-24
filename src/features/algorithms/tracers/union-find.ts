import { recorder, type ArrayLayer, type GraphEdge, type GraphNode, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const n = 7
  const parent = Array.from({ length: n }, (_, i) => i)
  const rank = Array.from({ length: n }, () => 0)
  const ops: [string, number, number][] = [
    ['union', 0, 1],
    ['union', 2, 3],
    ['union', 4, 5],
    ['union', 1, 3],
    ['union', 5, 6],
    ['union', 3, 5],
    ['union', 1, 6],
  ]
  const { frames, rec } = recorder()

  const layoutForest = (nodeTones: Record<string, Tone> = {}, edgeTones: Record<string, Tone> = {}) => {
    const kids: number[][] = Array.from({ length: n }, () => [])
    const roots: number[] = []
    for (let i = 0; i < n; i++) {
      if (parent[i] === i) roots.push(i)
      else kids[parent[i]].push(i)
    }
    const order: number[] = []
    const depth: number[] = Array(n).fill(0)
    let maxD = 0
    const walk = (u: number, d: number) => {
      depth[u] = d
      maxD = Math.max(maxD, d)
      const ch = kids[u]
      const half = Math.ceil(ch.length / 2)
      for (const c of ch.slice(0, half)) walk(c, d + 1)
      order.push(u)
      for (const c of ch.slice(half)) walk(c, d + 1)
    }
    for (const r of roots) walk(r, 0)

    const nodes: GraphNode[] = order.map((u, idx) => ({
      id: String(u),
      x: 8 + (idx * 84) / (n - 1),
      y: maxD === 0 ? 45 : 16 + (depth[u] * 68) / maxD,
      label: String(u),
    }))
    const edges: GraphEdge[] = []
    for (let i = 0; i < n; i++) {
      if (parent[i] !== i) edges.push({ from: String(i), to: String(parent[i]), directed: true })
    }
    const badges: Record<string, string> = {}
    for (const r of roots) badges[String(r)] = `r=${rank[r]}`

    return {
      label: 'Disjoint-set forest (arrows point to parent; r = rank)',
      nodes,
      edges,
      nodeTones,
      edgeTones,
      badges,
    }
  }

  const arrays = (pTones: Record<number, Tone> = {}, rTones: Record<number, Tone> = {}): ArrayLayer[] => [
    { label: 'parent', values: [...parent], tones: pTones },
    { label: 'rank', values: [...rank], tones: rTones },
  ]

  const findWithTrace = (start: number, opLabel: string): number => {
    const path: number[] = [start]
    let cur = start
    while (parent[cur] !== cur) {
      const p = parent[cur]
      rec({
        note: `${opLabel}: find(${start}) follows parent[${cur}] = ${p} upward toward the root.`,
        line: 3,
        graph: layoutForest(
          { [String(cur)]: 'active', [String(p)]: 'compare' },
          { [`${cur}-${p}`]: 'compare' },
        ),
        arrays: arrays({ [cur]: 'compare' }),
        vars: { op: opLabel, x: cur, 'parent[x]': p },
      })
      cur = p
      path.push(cur)
    }
    const root = cur
    if (path.length >= 3) {
      const compressed: number[] = []
      for (let i = 0; i < path.length - 2; i++) {
        parent[path[i]] = root
        compressed.push(path[i])
      }
      const nTones: Record<string, Tone> = { [String(root)]: 'found' }
      const eTones: Record<string, Tone> = {}
      const pTones: Record<number, Tone> = {}
      for (const u of compressed) {
        nTones[String(u)] = 'swap'
        eTones[`${u}-${root}`] = 'swap'
        pTones[u] = 'swap'
      }
      rec({
        note: `Path compression: point ${compressed.join(', ')} directly to root ${root} so future finds take one hop.`,
        line: 4,
        graph: layoutForest(nTones, eTones),
        arrays: arrays(pTones),
        vars: { op: opLabel, root, compressed: compressed.join(',') },
      })
    }
    return root
  }

  rec({
    note: `Start with ${n} singleton sets: every element is its own parent with rank 0.`,
    line: 0,
    graph: layoutForest(),
    arrays: arrays(),
    vars: { components: n },
  })

  let components = n
  for (const [, a, b] of ops) {
    const label = `union(${a}, ${b})`
    rec({
      note: `Run ${label}: find the roots of ${a} and ${b} to check whether they are already connected.`,
      line: 6,
      graph: layoutForest({ [String(a)]: 'active', [String(b)]: 'active' }),
      arrays: arrays({ [a]: 'active', [b]: 'active' }),
      vars: { op: label, components },
    })
    const ra = findWithTrace(a, label)
    const rb = findWithTrace(b, label)
    if (ra === rb) {
      rec({
        note: `Both ${a} and ${b} share root ${ra}, so they are already in the same set; nothing to merge.`,
        line: 8,
        graph: layoutForest({ [String(a)]: 'visited', [String(b)]: 'visited', [String(ra)]: 'found' }),
        arrays: arrays({ [a]: 'visited', [b]: 'visited' }),
        vars: { op: label, ra, rb, components },
      })
      continue
    }
    let big = ra
    let small = rb
    if (rank[ra] < rank[rb]) {
      big = rb
      small = ra
    }
    const tie = rank[ra] === rank[rb]
    parent[small] = big
    if (tie) rank[big]++
    components--
    rec({
      note: tie
        ? `Roots ${ra} and ${rb} have equal rank ${rank[big] - 1}, so attach ${small} under ${big} and raise rank[${big}] to ${rank[big]}.`
        : `rank[${small}] = ${rank[small]} < rank[${big}] = ${rank[big]}, so attach the shorter tree ${small} under ${big} without growing height.`,
      line: tie ? 11 : 10,
      graph: layoutForest(
        { [String(big)]: 'done', [String(small)]: 'swap' },
        { [`${small}-${big}`]: 'swap' },
      ),
      arrays: arrays({ [small]: 'swap' }, tie ? { [big]: 'swap' } : {}),
      vars: { op: label, root: big, components },
    })
  }

  const allDone = Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i), 'done' as Tone]))
  rec({
    note: `All ${ops.length} unions are complete: every element now belongs to 1 component rooted at 0, with almost every node one hop from the root.`,
    line: 12,
    graph: layoutForest(allDone),
    arrays: arrays(Object.fromEntries(Array.from({ length: n }, (_, i) => [i, 'done' as Tone]))),
    vars: { components, root: 0 },
  })

  return {
    input: `7 elements (0..6) with 7 union operations using union by rank and path compression`,
    pseudo: [
      'parent[i] ← i, rank[i] ← 0 for all i',
      'function find(x):',
      '  if parent[x] ≠ x:',
      '    parent[x] ← find(parent[x])',
      '  return parent[x]  (path compression)',
      '',
      'function union(a, b):',
      '  ra ← find(a), rb ← find(b)',
      '  if ra = rb: return',
      '  if rank[ra] < rank[rb]: swap(ra, rb)',
      '  parent[rb] ← ra',
      '  if rank[ra] = rank[rb]: rank[ra] ← rank[ra] + 1',
      'return parent',
    ],
    frames,
  }
}
