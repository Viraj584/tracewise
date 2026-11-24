import { recorder, treeLayout, type ArrayLayer, type GraphEdge, type Tone, type Tracer } from '../trace'

interface SegNode {
  id: string
  l: number
  r: number
  sum: number | null
  left: SegNode | null
  right: SegNode | null
}

export const trace: Tracer = () => {
  const a = [2, 5, 1, 4, 9, 3]
  const n = a.length
  const { frames, rec } = recorder()

  let uid = 0
  const makeSkeleton = (l: number, r: number): SegNode => {
    const id = `s${uid++}`
    if (l === r) return { id, l, r, sum: null, left: null, right: null }
    const m = Math.floor((l + r) / 2)
    return { id, l, r, sum: null, left: makeSkeleton(l, m), right: makeSkeleton(m + 1, r) }
  }
  const root = makeSkeleton(0, n - 1)

  const buildGraph = (nodeTones: Record<string, Tone> = {}, edgeTones: Record<string, Tone> = {}) => {
    const children: Record<string, (string | null)[]> = {}
    const labels: Record<string, string> = {}
    const badges: Record<string, string> = {}
    const edges: GraphEdge[] = []
    const walk = (node: SegNode) => {
      labels[node.id] = node.sum === null ? '·' : String(node.sum)
      badges[node.id] = node.l === node.r ? `[${node.l}]` : `[${node.l}..${node.r}]`
      children[node.id] = [node.left ? node.left.id : null, node.right ? node.right.id : null]
      if (node.left) {
        edges.push({ from: node.id, to: node.left.id })
        walk(node.left)
      }
      if (node.right) {
        edges.push({ from: node.id, to: node.right.id })
        walk(node.right)
      }
    }
    walk(root)
    return {
      label: 'Segment tree (node = sum, badge = covered range)',
      nodes: treeLayout(root.id, children, labels),
      edges,
      nodeTones,
      edgeTones,
      badges,
      plain: true,
    }
  }

  const arrLayer = (
    tones: Record<number, Tone> = {},
    ranges: { from: number; to: number; tone: Tone; label?: string }[] = [],
  ): ArrayLayer => ({
    label: 'a',
    values: [...a],
    tones,
    ranges,
  })

  rec({
    note: 'A segment tree splits [0..5] in half recursively until each leaf holds one element. Internal nodes store the sum of their two children.',
    line: 0,
    graph: buildGraph(),
    arrays: [arrLayer()],
  })

  const build = (node: SegNode): number => {
    if (node.l === node.r) {
      node.sum = a[node.l]
      return node.sum
    }
    const lv = build(node.left!)
    const rv = build(node.right!)
    node.sum = lv + rv
    rec({
      note: `Build [${node.l}..${node.r}]: combine left child ${lv} and right child ${rv} to get ${node.sum}.`,
      line: 3,
      graph: buildGraph(
        { [node.id]: 'swap', [node.left!.id]: 'compare', [node.right!.id]: 'compare' },
        { [`${node.id}-${node.left!.id}`]: 'compare', [`${node.id}-${node.right!.id}`]: 'compare' },
      ),
      arrays: [arrLayer({}, [{ from: node.l, to: node.r, tone: 'active', label: `[${node.l}..${node.r}]` }])],
      vars: { range: `[${node.l}..${node.r}]`, left: lv, right: rv, sum: node.sum },
    })
    return node.sum
  }
  build(root)

  const ql = 1
  const qr = 4
  const qRange = [{ from: ql, to: qr, tone: 'frontier' as Tone, label: 'query [1..4]' }]
  const qTones: Record<string, Tone> = {}
  const qEdges: Record<string, Tone> = {}

  rec({
    note: `Tree built (root sum = ${root.sum}). Now run range query sum(${ql}..${qr}) to see total, partial, and disjoint overlaps.`,
    line: 5,
    graph: buildGraph({ [root.id]: 'active' }),
    arrays: [arrLayer({}, qRange)],
    vars: { op: `query(${ql}, ${qr})` },
  })

  const query = (node: SegNode): number => {
    if (node.r < ql || node.l > qr) {
      qTones[node.id] = 'muted'
      rec({
        note: `Node [${node.l}..${node.r}] is outside [${ql}..${qr}], so skip it and return 0.`,
        line: 6,
        graph: buildGraph({ ...qTones }, { ...qEdges }),
        arrays: [arrLayer({}, qRange)],
        vars: { op: `query(${ql}, ${qr})`, node: `[${node.l}..${node.r}]`, overlap: 'none' },
      })
      return 0
    }
    if (ql <= node.l && node.r <= qr) {
      qTones[node.id] = 'found'
      rec({
        note: `Node [${node.l}..${node.r}] lies completely inside [${ql}..${qr}], so take its stored sum ${node.sum} without descending further.`,
        line: 7,
        graph: buildGraph({ ...qTones }, { ...qEdges }),
        arrays: [
          arrLayer({}, [
            ...qRange,
            { from: node.l, to: node.r, tone: 'found', label: `+${node.sum}` },
          ]),
        ],
        vars: { op: `query(${ql}, ${qr})`, node: `[${node.l}..${node.r}]`, take: node.sum! },
      })
      return node.sum!
    }
    qTones[node.id] = 'compare'
    rec({
      note: `Node [${node.l}..${node.r}] partially overlaps [${ql}..${qr}], so recurse into both children.`,
      line: 8,
      graph: buildGraph({ ...qTones, [node.id]: 'active' }, { ...qEdges }),
      arrays: [arrLayer({}, qRange)],
      vars: { op: `query(${ql}, ${qr})`, node: `[${node.l}..${node.r}]`, overlap: 'partial' },
    })
    qEdges[`${node.id}-${node.left!.id}`] = 'visited'
    const lv = query(node.left!)
    qEdges[`${node.id}-${node.right!.id}`] = 'visited'
    const rv = query(node.right!)
    return lv + rv
  }

  const qSum = query(root)
  rec({
    note: `Query sum(${ql}..${qr}) = ${qSum}, combining only the 3 fully covered nodes ([1], [2], and [3..4]).`,
    line: 8,
    graph: buildGraph({ ...qTones }, { ...qEdges }),
    arrays: [arrLayer({}, [{ from: ql, to: qr, tone: 'found', label: `sum = ${qSum}` }])],
    vars: { op: `query(${ql}, ${qr})`, result: qSum },
  })

  // Point update: set a[2] = 7 (was 1)
  const pos = 2
  const newVal = 7
  const oldVal = a[pos]
  a[pos] = newVal
  const uTones: Record<string, Tone> = {}
  const uEdges: Record<string, Tone> = {}

  rec({
    note: `Point update: change a[${pos}] from ${oldVal} to ${newVal}. Walk down one root-to-leaf path, then recompute ancestors on the way back up.`,
    line: 10,
    graph: buildGraph({ [root.id]: 'active' }),
    arrays: [arrLayer({ [pos]: 'swap' })],
    vars: { op: `update(${pos}, ${newVal})`, oldVal, newVal },
  })

  const update = (node: SegNode) => {
    if (node.l === node.r) {
      node.sum = newVal
      uTones[node.id] = 'swap'
      rec({
        note: `Reached leaf [${pos}]: replace ${oldVal} with ${newVal}.`,
        line: 11,
        graph: buildGraph({ ...uTones }, { ...uEdges }),
        arrays: [arrLayer({ [pos]: 'swap' })],
        vars: { op: `update(${pos}, ${newVal})`, node: `[${pos}]`, sum: newVal },
      })
      return
    }
    uTones[node.id] = 'compare'
    const mid = Math.floor((node.l + node.r) / 2)
    const next = pos <= mid ? node.left! : node.right!
    uEdges[`${node.id}-${next.id}`] = 'active'
    rec({
      note: `Index ${pos} is in [${next.l}..${next.r}], so descend ${pos <= mid ? 'left' : 'right'}.`,
      line: 12,
      graph: buildGraph({ ...uTones, [node.id]: 'active' }, { ...uEdges }),
      arrays: [arrLayer({ [pos]: 'active' })],
      vars: { op: `update(${pos}, ${newVal})`, at: `[${node.l}..${node.r}]` },
    })
    update(next)
    node.sum = node.left!.sum! + node.right!.sum!
    uTones[node.id] = 'swap'
    uEdges[`${node.id}-${next.id}`] = 'swap'
    rec({
      note: `Bubble up to [${node.l}..${node.r}]: recompute sum = ${node.left!.sum} + ${node.right!.sum} = ${node.sum}.`,
      line: 13,
      graph: buildGraph({ ...uTones }, { ...uEdges }),
      arrays: [arrLayer({ [pos]: 'done' }, [{ from: node.l, to: node.r, tone: 'swap' }])],
      vars: { op: `update(${pos}, ${newVal})`, node: `[${node.l}..${node.r}]`, sum: node.sum },
    })
  }
  update(root)

  rec({
    note: `Update complete: query(1..4) returned ${qSum} before the change, and updating a[2] → 7 refreshed only the 4 nodes along its root-to-leaf path (new total ${root.sum}).`,
    line: 13,
    graph: buildGraph(Object.fromEntries(Object.keys(uTones).map((k) => [k, 'done' as Tone]))),
    arrays: [arrLayer(Object.fromEntries(a.map((_, i) => [i, 'done' as Tone])))],
    vars: { queryBefore: qSum, newTotal: root.sum! },
  })

  return {
    input: 'Array [2, 5, 1, 4, 9, 3]: build tree, query sum(1..4), update a[2] ← 7',
    pseudo: [
      'function build(v, l, r):',
      '  if l = r: tree[v] ← a[l]; return',
      '  build(2v, l, m); build(2v+1, m+1, r)',
      '  tree[v] ← tree[2v] + tree[2v+1]',
      '',
      'function query(v, l, r, ql, qr):',
      '  if r < ql or l > qr: return 0',
      '  if ql ≤ l and r ≤ qr: return tree[v]',
      '  return query(left) + query(right)',
      '',
      'function update(v, l, r, pos, val):',
      '  if l = r: tree[v] ← val; return',
      '  descend to child containing pos',
      '  tree[v] ← tree[2v] + tree[2v+1]',
    ],
    frames,
  }
}
