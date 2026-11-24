import { recorder, treeLayout, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const N = 6
  const memo: (number | null)[] = Array(N + 1).fill(null)
  const children: Record<string, (string | null)[]> = {}
  const labels: Record<string, string> = {}
  const badges: Record<string, string> = {}
  const nodeState: Record<string, 'open' | 'done' | 'hit'> = {}
  const edges: GraphEdge[] = []
  let rootId: string | null = null
  let nextId = 0
  let calls = 0
  let hits = 0

  const { frames, rec } = recorder()

  const buildGraph = (curId?: string, extra: Record<string, Tone> = {}) => {
    if (!rootId) {
      return {
        label: 'memoised call tree',
        nodes: [{ id: 'start', x: 50, y: 50, label: `f(${N})` }],
        edges: [],
        nodeTones: { start: 'frontier' as Tone },
        plain: true,
      }
    }
    const nodes = treeLayout(rootId, children, labels)
    const nodeTones: Record<string, Tone> = {}
    for (const n of nodes) {
      const st = nodeState[n.id]
      if (st === 'hit') nodeTones[n.id] = 'found'
      else if (st === 'done') nodeTones[n.id] = 'done'
      else nodeTones[n.id] = 'frontier'
    }
    if (curId) nodeTones[curId] = 'active'
    Object.assign(nodeTones, extra)
    return {
      label: 'memoised call tree',
      nodes,
      edges: [...edges],
      nodeTones,
      badges: { ...badges },
      plain: true,
    }
  }

  const memoArray = (tones: Record<number, Tone> = {}, ptr?: number) => ({
    label: 'memo',
    values: memo.map((v) => (v === null ? '—' : v)),
    tones: {
      ...Object.fromEntries(memo.map((v, i) => [i, (v !== null ? 'done' : 'muted') as Tone])),
      ...tones,
    },
    pointers: ptr !== undefined ? { n: ptr } : undefined,
  })

  rec({
    note: `Compute fib(${N}) with top-down memoisation. Start with an empty memo table; each subproblem fib(0)..fib(${N}) will be solved at most once.`,
    line: 0,
    graph: buildGraph(),
    arrays: [memoArray()],
    vars: { target: N, calls, cacheHits: hits },
  })

  const solve = (n: number, parentId: string | null): number => {
    const id = `c${nextId++}`
    calls++
    labels[id] = `f(${n})`
    children[id] = []
    nodeState[id] = 'open'
    if (!rootId) rootId = id
    if (parentId) {
      children[parentId].push(id)
      edges.push({ from: parentId, to: id })
    }

    if (memo[n] !== null) {
      hits++
      nodeState[id] = 'hit'
      badges[id] = `hit:${memo[n]}`
      rec({
        note: `Call fib(${n}): already cached in memo[${n}] = ${memo[n]}! Return immediately without expanding its subtree.`,
        line: 3,
        graph: buildGraph(undefined, { [id]: 'found' }),
        arrays: [memoArray({ [n]: 'found' }, n)],
        vars: { n, calls, cacheHits: hits, returned: memo[n]! },
      })
      return memo[n]!
    }

    if (n <= 1) {
      memo[n] = n
      nodeState[id] = 'done'
      badges[id] = `=${n}`
      rec({
        note: `Base case fib(${n}) = ${n}: store memo[${n}] = ${n} and return.`,
        line: 2,
        graph: buildGraph(id),
        arrays: [memoArray({ [n]: 'swap' }, n)],
        vars: { n, calls, cacheHits: hits, returned: n },
      })
      return n
    }

    rec({
      note: `Call fib(${n}): memo[${n}] is empty, so compute fib(${n - 1}) + fib(${n - 2}) recursively.`,
      line: 4,
      graph: buildGraph(id),
      arrays: [memoArray({ [n]: 'active' }, n)],
      vars: { n, calls, cacheHits: hits },
    })

    const a = solve(n - 1, id)
    const b = solve(n - 2, id)
    const val = a + b
    memo[n] = val
    nodeState[id] = 'done'
    badges[id] = `=${val}`

    rec({
      note: `Combine for fib(${n}): memo[${n - 1}] (${a}) + memo[${n - 2}] (${b}) = ${val}. Save memo[${n}] = ${val}.`,
      line: 5,
      graph: buildGraph(id, { [id]: 'swap' }),
      arrays: [memoArray({ [n - 1]: 'compare', [n - 2]: 'compare', [n]: 'swap' }, n)],
      vars: { n, 'f(n-1)': a, 'f(n-2)': b, 'memo[n]': val },
    })

    return val
  }

  const ans = solve(N, null)

  rec({
    note: `Done: fib(${N}) = ${ans} in ${calls} calls (${hits} cache hits, instead of 25 naive calls). Bottom-up tabulation fills this same memo[0..${N}] table from left to right.`,
    line: 7,
    graph: buildGraph(undefined, { [rootId!]: 'found' }),
    arrays: [memoArray({ [N]: 'found' })],
    vars: { answer: ans, totalCalls: calls, cacheHits: hits },
  })

  return {
    input: `Compute fib(${N}) with memoisation (n = ${N})`,
    pseudo: [
      'memo[0..n] ← empty',
      'fib(n):',
      '  if n ≤ 1: memo[n] ← n; return n',
      '  if memo[n] exists: return memo[n]',
      '  val ← fib(n − 1) + fib(n − 2)',
      '  memo[n] ← val',
      '  return val',
      'return fib(n)',
    ],
    frames,
  }
}
