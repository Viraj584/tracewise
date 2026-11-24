import { recorder, treeLayout, type GraphEdge, type GraphLayer, type GridLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const { frames, rec } = recorder()

  // 10-node rooted tree (root 0), depths 0..5
  const parentOf = [0, 0, 0, 1, 1, 3, 4, 5, 6, 7]
  const n = parentOf.length
  const LOG = 3 // jumps 2^0=1, 2^1=2, 2^2=4

  const children: Record<string, (string | null)[]> = {}
  const labels: Record<string, string> = {}
  const edges: GraphEdge[] = []
  const depth = Array<number>(n).fill(0)

  for (let v = 0; v < n; v++) {
    labels[String(v)] = String(v)
    children[String(v)] = []
  }
  for (let v = 1; v < n; v++) {
    const p = parentOf[v]
    depth[v] = depth[p] + 1
    children[String(p)].push(String(v))
    edges.push({ from: String(p), to: String(v) })
  }
  const nodes = treeLayout('0', children, labels)
  const depthBadges = Object.fromEntries(depth.map((d, v) => [String(v), `d=${d}`]))

  // up[v][k] = 2^k-th ancestor of v (null until computed)
  const up: (number | null)[][] = Array.from({ length: n }, () => Array<number | null>(LOG).fill(null))
  for (let v = 0; v < n; v++) up[v][0] = parentOf[v]

  const buildGraph = (
    nodeTones: Record<string, Tone> = {},
    edgeTones: Record<string, Tone> = {},
    extraBadges: Record<string, string> = {},
  ): GraphLayer => ({
    label: 'rooted tree (root = 0)',
    nodes,
    edges,
    nodeTones,
    edgeTones,
    badges: { ...depthBadges, ...extraBadges },
    plain: true,
  })

  const buildGrid = (
    tones: Record<string, Tone> = {},
    arrows: { from: [number, number]; to: [number, number] }[] = [],
  ): GridLayer => ({
    label: 'up[v][k] (2^k-th ancestor)',
    cells: up,
    rowLabels: Array.from({ length: n }, (_, v) => `v${v}`),
    colLabels: ['2⁰ (1)', '2¹ (2)', '2² (4)'],
    tones,
    arrows,
  })

  rec({
    note: 'Precompute ancestor jumps in powers of 2. Column 2⁰ holds every node’s direct parent (root 0 points to itself).',
    line: 0,
    graph: buildGraph({ '0': 'visited' }),
    grid: buildGrid(Object.fromEntries(Array.from({ length: n }, (_, v) => [`${v},0`, 'visited' as Tone]))),
    vars: { query: 'LCA(9, 8)', LOG },
  })

  // Fill binary lifting table for k = 1..LOG-1
  for (let k = 1; k < LOG; k++) {
    for (let v = 0; v < n; v++) {
      const mid = up[v][k - 1]!
      const anc = up[mid][k - 1]!
      up[v][k] = anc
      // Record the illustrative non-trivial jumps (skip root/trivial self-loops to keep frame count crisp)
      if (v >= 3) {
        rec({
          note: `up[${v}][${k}] = up[up[${v}][${k - 1}]][${k - 1}] = up[${mid}][${k - 1}] = ${anc}: jumping 2^${k} = ${1 << k} from ${v} lands on ${anc}.`,
          line: 2,
          graph: buildGraph({ [String(v)]: 'active', [String(mid)]: 'compare', [String(anc)]: 'frontier' }),
          grid: buildGrid(
            {
              [`${v},${k}`]: 'swap',
              [`${v},${k - 1}`]: 'compare',
              [`${mid},${k - 1}`]: 'compare',
            },
            [{ from: [v, k - 1], to: [v, k] }],
          ),
          vars: { v, k, jump: 1 << k, mid, anc },
        })
      }
    }
  }

  // Answer query LCA(9, 8)
  let u = 9
  let v = 8
  rec({
    note: `Table ready. Query LCA(${u}, ${v}): depth[${u}] = ${depth[u]} and depth[${v}] = ${depth[v]}.`,
    line: 4,
    graph: buildGraph({ [String(u)]: 'active', [String(v)]: 'active' }, {}, { [String(u)]: 'u (d=5)', [String(v)]: 'v (d=4)' }),
    grid: buildGrid(),
    vars: { u, v, 'depth[u]': depth[u], 'depth[v]': depth[v] },
  })

  // Step 1: equalize depths
  if (depth[u] < depth[v]) [u, v] = [v, u]
  const diff = depth[u] - depth[v]
  for (let k = LOG - 1; k >= 0; k--) {
    if ((diff >> k) & 1) {
      const nextU = up[u][k]!
      rec({
        note: `Depth gap is ${diff}; bit ${k} is set, so lift u from ${u} by 2^${k} = ${1 << k} to ${nextU} (depth ${depth[nextU]}).`,
        line: 6,
        graph: buildGraph(
          { [String(u)]: 'compare', [String(nextU)]: 'swap', [String(v)]: 'active' },
          {},
          { [String(nextU)]: `u (d=${depth[nextU]})`, [String(v)]: `v (d=${depth[v]})` },
        ),
        grid: buildGrid({ [`${u},${k}`]: 'swap' }),
        vars: { diff, k, jump: 1 << k, u: nextU, v },
      })
      u = nextU
    }
  }

  rec({
    note: `Both u = ${u} and v = ${v} now share depth ${depth[u]}. Since u ≠ v, lift both together from the largest jump down.`,
    line: 7,
    graph: buildGraph({ [String(u)]: 'active', [String(v)]: 'active' }, {}, { [String(u)]: 'u', [String(v)]: 'v' }),
    grid: buildGrid(),
    vars: { u, v, depth: depth[u] },
  })

  // Step 2: lift both together while ancestors differ
  for (let k = LOG - 1; k >= 0; k--) {
    const au = up[u][k]!
    const av = up[v][k]!
    if (au !== av) {
      rec({
        note: `k = ${k} (jump ${1 << k}): up[${u}][${k}] = ${au} ≠ up[${v}][${k}] = ${av}, so the LCA is strictly higher — jump both to ${au} and ${av}.`,
        line: 10,
        graph: buildGraph(
          { [String(u)]: 'visited', [String(v)]: 'visited', [String(au)]: 'swap', [String(av)]: 'swap' },
          {},
          { [String(au)]: 'u', [String(av)]: 'v' },
        ),
        grid: buildGrid({ [`${u},${k}`]: 'swap', [`${v},${k}`]: 'swap' }),
        vars: { k, jump: 1 << k, u: au, v: av },
      })
      u = au
      v = av
    } else {
      rec({
        note: `k = ${k} (jump ${1 << k}): up[${u}][${k}] = up[${v}][${k}] = ${au}. Jumping would land on or above the LCA, so skip this power of 2.`,
        line: 9,
        graph: buildGraph(
          { [String(u)]: 'active', [String(v)]: 'active', [String(au)]: 'compare' },
          {},
          { [String(u)]: 'u', [String(v)]: 'v' },
        ),
        grid: buildGrid({ [`${u},${k}`]: 'compare', [`${v},${k}`]: 'compare' }),
        vars: { k, jump: 1 << k, 'up[u][k]': au, 'up[v][k]': av },
      })
    }
  }

  const lca = up[u][0]!
  // Highlight paths from 9 and 8 up to LCA
  const pathTones: Record<string, Tone> = { [String(lca)]: 'found' }
  const edgeTones: Record<string, Tone> = {}
  for (let start of [9, 8]) {
    let cur = start
    while (cur !== lca) {
      pathTones[String(cur)] = 'visited'
      const p = parentOf[cur]
      edgeTones[`${p}-${cur}`] = 'found'
      cur = p
    }
  }
  rec({
    note: `u = ${u} and v = ${v} sit directly below their meeting point. One final step up gives the answer: LCA(9, 8) = up[${u}][0] = ${lca}.`,
    line: 11,
    graph: buildGraph(pathTones, edgeTones, { [String(lca)]: 'LCA' }),
    grid: buildGrid({ [`${u},0`]: 'found', [`${v},0`]: 'found' }),
    vars: { u, v, lca },
  })

  return {
    input: '10-node tree (depth 5), query LCA(9, 8) with binary lifting',
    pseudo: [
      'up[v][0] ← parent[v]  for every node v',
      'for k ← 1 to LOG − 1, for v ← 0 to n − 1:',
      '  up[v][k] ← up[up[v][k − 1]][k − 1]',
      '',
      'lca(u, v):',
      '  if depth[u] < depth[v]: swap(u, v)',
      '  lift u by (depth[u] − depth[v]) using bits of diff',
      '  if u = v: return u',
      '  for k ← LOG − 1 down to 0:',
      '    if up[u][k] ≠ up[v][k]:',
      '      u ← up[u][k]; v ← up[v][k]',
      '  return up[u][0]',
    ],
    frames,
  }
}
