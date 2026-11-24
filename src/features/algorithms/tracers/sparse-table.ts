import { recorder, type ArrayLayer, type GridLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const a = [7, 2, 5, 4, 8, 3, 6, 1]
  const n = a.length
  const K = Math.floor(Math.log2(n)) + 1 // 4 rows: k = 0, 1, 2, 3
  const st: (number | null)[][] = Array.from({ length: K }, () => Array(n).fill(null))

  const { frames, rec } = recorder()

  const makeGrid = (
    extra: Record<string, Tone> = {},
    arrows: { from: [number, number]; to: [number, number] }[] = [],
  ): GridLayer => {
    const tones: Record<string, Tone> = {}
    for (let k = 0; k < K; k++) {
      for (let i = 0; i < n; i++) {
        if (st[k][i] !== null) tones[`${k},${i}`] = 'visited'
      }
    }
    return {
      label: 'Sparse table st[k][i] = min over length 2^k starting at i',
      cells: st.map((row) => [...row]),
      rowLabels: Array.from({ length: K }, (_, k) => `k=${k} (len ${1 << k})`),
      colLabels: Array.from({ length: n }, (_, i) => i),
      tones: { ...tones, ...extra },
      arrows,
    }
  }

  const makeArr = (
    tones: Record<number, Tone> = {},
    pointers?: Record<string, number>,
    ranges?: { from: number; to: number; tone: Tone; label?: string }[],
  ): ArrayLayer => ({
    label: 'a',
    values: a,
    tones,
    pointers,
    ranges,
  })

  // Base row k = 0
  for (let i = 0; i < n; i++) st[0][i] = a[i]
  rec({
    note: `Build a sparse table for range minimum queries on a = [${a.join(', ')}]. Row k = 0 stores length-1 windows: st[0][i] = a[i].`,
    line: 0,
    grid: makeGrid(Object.fromEntries(a.map((_, i) => [`0,${i}`, 'swap' as Tone]))),
    arrays: [makeArr(Object.fromEntries(a.map((_, i) => [i, 'compare' as Tone])))],
    vars: { phase: 'build', k: 0, len: 1 },
  })

  // Build k = 1..K-1
  for (let k = 1; k < K; k++) {
    const half = 1 << (k - 1)
    const len = 1 << k
    for (let i = 0; i + len <= n; i++) {
      const leftVal = st[k - 1][i]!
      const rightVal = st[k - 1][i + half]!
      st[k][i] = Math.min(leftVal, rightVal)

      const aTones: Record<number, Tone> = {}
      for (let idx = i; idx < i + len; idx++) aTones[idx] = 'frontier'

      rec({
        note: `st[${k}][${i}] covers a[${i}..${i + len - 1}] (length ${len}): combine halves st[${k - 1}][${i}] = ${leftVal} and st[${k - 1}][${i + half}] = ${rightVal} → min = ${st[k][i]}.`,
        line: 3,
        grid: makeGrid(
          { [`${k - 1},${i}`]: 'compare', [`${k - 1},${i + half}`]: 'compare', [`${k},${i}`]: 'swap' },
          [{ from: [k - 1, i], to: [k, i] }, { from: [k - 1, i + half], to: [k, i] }],
        ),
        arrays: [makeArr(aTones, { i }, [{ from: i, to: i + len - 1, tone: 'active', label: `len ${len}` }])],
        vars: { phase: 'build', k, i, len, left: leftVal, right: rightVal, min: st[k][i]! },
      })
    }
  }

  // O(1) overlapping queries
  const queries: [number, number][] = [[1, 6], [2, 7]]
  const answers: string[] = []
  for (const [L, R] of queries) {
    const span = R - L + 1
    const k = Math.floor(Math.log2(span))
    const len = 1 << k
    const rStart = R - len + 1
    const leftVal = st[k][L]!
    const rightVal = st[k][rStart]!
    const ans = Math.min(leftVal, rightVal)
    answers.push(`[${L},${R}]→${ans}`)

    const qTones: Record<number, Tone> = {}
    for (let idx = L; idx <= R; idx++) qTones[idx] = 'compare'
    for (let idx = rStart; idx <= L + len - 1; idx++) qTones[idx] = 'active'

    rec({
      note: `Query min(a[${L}..${R}]) (length ${span}): pick k = ⌊log₂(${span})⌋ = ${k} (block length ${len}). Cover [${L}..${R}] with two overlapping blocks [${L}..${L + len - 1}] and [${rStart}..${R}].`,
      line: 7,
      grid: makeGrid({ [`${k},${L}`]: 'compare', [`${k},${rStart}`]: 'compare' }),
      arrays: [
        makeArr(qTones, { L, R }, [
          { from: L, to: L + len - 1, tone: 'compare', label: `[${L}..${L + len - 1}]` },
          { from: rStart, to: R, tone: 'frontier', label: `[${rStart}..${R}]` },
        ]),
      ],
      vars: { phase: 'query', L, R, span, k, blockLen: len },
    })

    const minIdx = a.findIndex((v, idx) => idx >= L && idx <= R && v === ans)
    rec({
      note: `Because min is idempotent, the overlap on [${rStart}..${L + len - 1}] does not change the answer: min(st[${k}][${L}] = ${leftVal}, st[${k}][${rStart}] = ${rightVal}) = ${ans} in O(1).`,
      line: 8,
      grid: makeGrid({
        [`${k},${L}`]: leftVal === ans ? 'found' : 'compare',
        [`${k},${rStart}`]: rightVal === ans ? 'found' : 'compare',
      }),
      arrays: [makeArr({ ...qTones, [minIdx]: 'found' }, { L, R })],
      vars: { phase: 'query', L, R, leftVal, rightVal, answer: ans },
    })
  }

  rec({
    note: `Done: sparse table built in O(n log n) and answered both queries (${answers.join(', ')}) in O(1) time each via two overlapping power-of-two lookups.`,
    line: 8,
    grid: makeGrid(),
    arrays: [
      makeArr(Object.fromEntries(a.map((_, i) => [i, 'done' as Tone]))),
      { label: 'answers', values: answers, tones: Object.fromEntries(answers.map((_, i) => [i, 'found' as Tone])) },
    ],
    vars: { queries: answers.join(', ') },
  })

  return {
    input: `a = [${a.join(', ')}]; RMQ queries [1, 6] and [2, 7]`,
    pseudo: [
      'st[0][i] ← a[i] for i = 0..n−1',
      'for k ← 1 to ⌊log₂ n⌋:',
      '  for i ← 0 to n − 2^k:',
      '    st[k][i] ← min(st[k−1][i], st[k−1][i + 2^(k−1)])',
      '',
      'function query(L, R):',
      '  k ← ⌊log₂(R − L + 1)⌋',
      '  // two overlapping blocks of length 2^k cover [L, R]',
      '  return min(st[k][L], st[k][R − 2^k + 1])',
    ],
    frames,
  }
}
