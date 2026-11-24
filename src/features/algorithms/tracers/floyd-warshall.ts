import { recorder, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const nodes = [
    { id: 'A', x: 20, y: 22 },
    { id: 'B', x: 80, y: 22 },
    { id: 'C', x: 80, y: 78 },
    { id: 'D', x: 20, y: 78 },
  ]
  const edges: (GraphEdge & { w: number })[] = [
    { from: 'A', to: 'B', w: 3, directed: true },
    { from: 'A', to: 'C', w: 8, directed: true },
    { from: 'B', to: 'C', w: 2, directed: true },
    { from: 'C', to: 'D', w: 1, directed: true },
    { from: 'D', to: 'A', w: 2, directed: true },
    { from: 'D', to: 'B', w: -1, directed: true },
  ]
  const ids = nodes.map((n) => n.id)
  const n = ids.length
  const INF = Infinity
  const dist: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)),
  )
  for (const e of edges) {
    dist[ids.indexOf(e.from)][ids.indexOf(e.to)] = e.w
  }

  const { frames, rec } = recorder()
  const fmt = (v: number) => (v === INF ? '∞' : v)

  const grid = (tones: Record<string, Tone> = {}, arrows: { from: [number, number]; to: [number, number] }[] = []) => ({
    label: 'dist[i][j]',
    cells: dist.map((row) => row.map(fmt)),
    rowLabels: ids,
    colLabels: ids,
    tones,
    arrows,
  })

  const graph = (nodeTones: Record<string, Tone> = {}, edgeTones: Record<string, Tone> = {}) => ({
    label: 'weighted digraph',
    nodes,
    edges,
    nodeTones,
    edgeTones,
  })

  const diagTones = (): Record<string, Tone> =>
    Object.fromEntries(ids.map((_, i) => [`${i},${i}`, 'visited' as Tone]))

  rec({
    note: 'Fill dist[i][j] with direct edge weights (0 on the diagonal, ∞ where no edge exists). Next, allow each vertex k as an intermediate stop.',
    line: 0,
    graph: graph(),
    grid: grid(diagTones()),
    vars: { V: n },
  })

  for (let k = 0; k < n; k++) {
    const kId = ids[k]
    const pivotTones: Record<string, Tone> = {}
    for (let t = 0; t < n; t++) {
      pivotTones[`${k},${t}`] = 'frontier'
      pivotTones[`${t},${k}`] = 'frontier'
    }
    pivotTones[`${k},${k}`] = 'active'
    rec({
      note: `Allow ${kId} as an intermediate vertex: every path i → ${kId} → j will be tested against the current dist[i][j].`,
      line: 1,
      graph: graph({ [kId]: 'active' }),
      grid: grid(pivotTones),
      vars: { k: kId },
    })

    for (let i = 0; i < n; i++) {
      if (i === k || dist[i][k] === INF) continue
      for (let j = 0; j < n; j++) {
        if (j === k || j === i || dist[k][j] === INF) continue
        const cand = dist[i][k] + dist[k][j]
        const cur = dist[i][j]
        const arrows: { from: [number, number]; to: [number, number] }[] = [
          { from: [i, k], to: [i, j] },
          { from: [k, j], to: [i, j] },
        ]
        if (cand < cur) {
          dist[i][j] = cand
          rec({
            note: `Via ${kId}: ${ids[i]}→${kId} (${dist[i][k]}) + ${kId}→${ids[j]} (${dist[k][j]}) = ${cand} beats ${fmt(cur)}, so dist[${ids[i]}][${ids[j]}] becomes ${cand}.`,
            line: 5,
            graph: graph({ [kId]: 'active', [ids[i]]: 'compare', [ids[j]]: 'swap' }),
            grid: grid({ [`${i},${k}`]: 'compare', [`${k},${j}`]: 'compare', [`${i},${j}`]: 'swap' }, arrows),
            vars: { k: kId, i: ids[i], j: ids[j], via: cand },
          })
        } else {
          rec({
            note: `Via ${kId}: ${ids[i]}→${kId} (${dist[i][k]}) + ${kId}→${ids[j]} (${dist[k][j]}) = ${cand} does not beat dist[${ids[i]}][${ids[j]}] = ${fmt(cur)}.`,
            line: 4,
            graph: graph({ [kId]: 'active', [ids[i]]: 'compare', [ids[j]]: 'compare' }),
            grid: grid({ [`${i},${k}`]: 'compare', [`${k},${j}`]: 'compare', [`${i},${j}`]: 'visited' }, arrows),
            vars: { k: kId, i: ids[i], j: ids[j], via: cand },
          })
        }
      }
    }
  }

  const allDone: Record<string, Tone> = {}
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      allDone[`${i},${j}`] = i === j ? 'visited' : 'done'
    }
  }
  rec({
    note: 'Done: every vertex has been allowed as an intermediate stop, and the diagonal stayed 0 (no negative cycles). The matrix holds all final shortest-path distances.',
    line: 7,
    graph: graph(Object.fromEntries(ids.map((id) => [id, 'done' as Tone]))),
    grid: grid(allDone),
    vars: { negativeCycle: false, 'dist[A][D]': dist[0][3], 'dist[C][B]': dist[2][1] },
  })

  return {
    input: '4-node weighted digraph (includes negative edge D→B = −1)',
    pseudo: [
      'init dist[i][j] ← w(i, j), dist[i][i] ← 0',
      'for k ← 0 to V − 1:',
      '  for i ← 0 to V − 1:',
      '    for j ← 0 to V − 1:',
      '      if dist[i][k] + dist[k][j] < dist[i][j]:',
      '        dist[i][j] ← dist[i][k] + dist[k][j]',
      '',
      'return dist',
    ],
    frames,
  }
}
