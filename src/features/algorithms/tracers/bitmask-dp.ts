import { recorder, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const names = ['A', 'B', 'C', 'D']
  const n = names.length
  const nodes = [
    { id: 'A', x: 18, y: 22 },
    { id: 'B', x: 82, y: 22 },
    { id: 'C', x: 82, y: 78 },
    { id: 'D', x: 18, y: 78 },
  ]
  const w: number[][] = [
    [0, 10, 15, 20],
    [10, 0, 35, 25],
    [15, 35, 0, 12],
    [20, 25, 12, 0],
  ]
  const edges: GraphEdge[] = [
    { from: 'A', to: 'B', w: 10 },
    { from: 'A', to: 'C', w: 15 },
    { from: 'A', to: 'D', w: 20 },
    { from: 'B', to: 'C', w: 35 },
    { from: 'B', to: 'D', w: 25 },
    { from: 'C', to: 'D', w: 12 },
  ]
  const edgeKey = (u: number, v: number) => {
    const a = names[Math.min(u, v)]
    const b = names[Math.max(u, v)]
    return `${a}-${b}`
  }

  // Only masks containing start city 0 (bit 0 = 1): 8 states ordered by popcount
  const masks = [1, 3, 5, 9, 7, 11, 13, 15]
  const maskRow = Object.fromEntries(masks.map((m, r) => [m, r]))
  const maskLabel = (m: number) =>
    `${m.toString(2).padStart(n, '0')} {${names.filter((_, i) => (m >> i) & 1).join('')}}`
  const rowLabels = masks.map(maskLabel)

  const dp: (number | null)[][] = masks.map(() => Array<number | null>(n).fill(null))
  const parent: (number | null)[][] = masks.map(() => Array<number | null>(n).fill(null))
  dp[maskRow[1]][0] = 0

  const { frames, rec } = recorder()

  const grid = (tones: Record<string, Tone> = {}, arrows: { from: [number, number]; to: [number, number] }[] = []) => {
    const base: Record<string, Tone> = {}
    for (let r = 0; r < masks.length; r++) {
      for (let c = 0; c < n; c++) {
        if (!((masks[r] >> c) & 1)) base[`${r},${c}`] = 'muted'
        else if (dp[r][c] !== null) base[`${r},${c}`] = 'visited'
      }
    }
    return {
      label: 'dp[mask][last]',
      cells: dp,
      rowLabels,
      colLabels: names,
      tones: { ...base, ...tones },
      arrows,
    }
  }

  const graph = (nodeTones: Record<string, Tone> = {}, edgeTones: Record<string, Tone> = {}) => ({
    label: 'cities',
    nodes,
    edges,
    nodeTones,
    edgeTones,
    plain: true,
  })

  rec({
    note: 'Each bitmask records which cities have been visited, and each column records the last city reached. Start at A with mask 0001 and cost 0.',
    line: 0,
    grid: grid({ '0,0': 'active' }),
    graph: graph({ A: 'active' }),
    vars: { mask: '0001', last: 'A', cost: 0 },
  })

  for (const mask of masks) {
    const r = maskRow[mask]
    for (let u = 0; u < n; u++) {
      const cur = dp[r][u]
      if (cur === null) continue
      for (let v = 1; v < n; v++) {
        if ((mask >> v) & 1) continue
        const nextMask = mask | (1 << v)
        const nr = maskRow[nextMask]
        const cand = cur + w[u][v]
        const prev = dp[nr][v]
        const improved = prev === null || cand < prev
        if (improved) {
          dp[nr][v] = cand
          parent[nr][v] = u
        }
        const nTones: Record<string, Tone> = {}
        for (let c = 0; c < n; c++) if ((mask >> c) & 1) nTones[names[c]] = 'visited'
        nTones[names[u]] = 'active'
        nTones[names[v]] = improved ? 'swap' : 'compare'

        rec({
          note: improved
            ? `From ${maskLabel(mask)} at ${names[u]} (cost ${cur}), step to ${names[v]} (+${w[u][v]}): new cost ${cand} ${prev === null ? 'fills' : `improves on ${prev} in`} dp[${nextMask.toString(2).padStart(n, '0')}][${names[v]}].`
            : `From ${maskLabel(mask)} at ${names[u]} (cost ${cur}), step to ${names[v]} (+${w[u][v]}): cost ${cand} does not beat ${prev}.`,
          line: improved ? 5 : 4,
          grid: grid(
            { [`${r},${u}`]: 'compare', [`${nr},${v}`]: improved ? 'swap' : 'active' },
            [{ from: [r, u], to: [nr, v] }],
          ),
          graph: graph(nTones, { [edgeKey(u, v)]: improved ? 'swap' : 'compare' }),
          vars: {
            mask: mask.toString(2).padStart(n, '0'),
            u: names[u],
            v: names[v],
            cand,
            best: dp[nr][v]!,
          },
        })
      }
    }
  }

  // Close the tour back to A
  const fullMask = (1 << n) - 1
  const fullRow = maskRow[fullMask]
  let bestTour = Infinity
  let bestEnd = -1
  for (let u = 1; u < n; u++) {
    const base = dp[fullRow][u]!
    const total = base + w[u][0]
    const better = total < bestTour
    if (better) {
      bestTour = total
      bestEnd = u
    }
    rec({
      note: better
        ? `Close the tour from ${names[u]} back to A: ${base} + ${w[u][0]} = ${total}, our best complete tour so far.`
        : `Close the tour from ${names[u]} back to A: ${base} + ${w[u][0]} = ${total}, not better than ${bestTour}.`,
      line: 7,
      grid: grid({ [`${fullRow},${u}`]: better ? 'found' : 'compare' }),
      graph: graph({ [names[u]]: 'active', A: 'frontier' }, { [edgeKey(u, 0)]: better ? 'found' : 'compare' }),
      vars: { end: names[u], total, bestTour },
    })
  }

  // Reconstruct tour
  const tour: number[] = [0]
  let curMask = fullMask
  let cur = bestEnd
  const rev: number[] = []
  while (cur !== 0) {
    rev.push(cur)
    const p = parent[maskRow[curMask]][cur]!
    curMask ^= 1 << cur
    cur = p
  }
  rev.reverse()
  tour.push(...rev, 0)

  const tourEdges: Record<string, Tone> = {}
  const tourNodes: Record<string, Tone> = {}
  for (let i = 0; i < tour.length - 1; i++) {
    tourNodes[names[tour[i]]] = 'found'
    tourEdges[edgeKey(tour[i], tour[i + 1])] = 'found'
  }
  const tourStr = tour.map((i) => names[i]).join('→')

  rec({
    note: `All subsets are solved. The shortest travelling-salesman tour is ${tourStr} with total cost ${bestTour}.`,
    line: 8,
    grid: grid({ [`${fullRow},${bestEnd}`]: 'found' }),
    graph: graph(tourNodes, tourEdges),
    vars: { answer: bestTour, tour: tourStr },
  })

  return {
    input: '4 cities (A, B, C, D) with symmetric travel costs, start at A',
    pseudo: [
      'dp[1][0] ← 0; all other entries ← ∞',
      'for mask ← 1 to (1<<n)−1:',
      '  for u in mask with dp[mask][u] < ∞:',
      '    for v not in mask:',
      '      cand ← dp[mask][u] + w[u][v]',
      '      if cand < dp[mask|1<<v][v]: update dp',
      'best ← ∞',
      'for u ← 1..n−1: best ← min(best, dp[FULL][u] + w[u][0])',
      'return best',
    ],
    frames,
  }
}
