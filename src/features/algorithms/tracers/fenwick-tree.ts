import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const a = [3, 2, -1, 6, 5, 4, -3, 3]
  const n = a.length
  const bit = Array(n).fill(0)
  const idxLabels = Array.from({ length: n }, (_, i) => i + 1)
  const bin = (x: number) => x.toString(2).padStart(4, '0')
  const { frames, rec } = recorder()

  const layers = (
    aTones: Record<number, Tone> = {},
    bitTones: Record<number, Tone> = {},
    aRanges: { from: number; to: number; tone: Tone; label?: string }[] = [],
    bitPtr?: Record<string, number>,
  ): ArrayLayer[] => [
    { label: 'a (1..8)', values: [...a], indexLabels: idxLabels, tones: aTones, ranges: aRanges },
    { label: 'bit (1..8)', values: [...bit], indexLabels: idxLabels, tones: bitTones, pointers: bitPtr },
  ]

  rec({
    note: 'A Fenwick tree stores partial sums: bit[i] holds the sum of the last lowbit(i) = i & -i elements ending at index i.',
    line: 0,
    arrays: layers(),
    vars: { n },
  })

  // O(n) build: copy a into bit, then propagate each bit[i] to its parent i + (i & -i)
  for (let i = 0; i < n; i++) bit[i] = a[i]
  rec({
    note: 'Initialize bit[1..8] with a[1..8]. Next, propagate each bucket upward to its immediate parent i + lowbit(i).',
    line: 1,
    arrays: layers({}, Object.fromEntries(bit.map((_, i) => [i, 'frontier' as Tone]))),
  })

  for (let i = 1; i <= n; i++) {
    const lb = i & -i
    const p = i + lb
    if (p <= n) {
      bit[p - 1] += bit[i - 1]
      rec({
        note: `Build: i = ${i} (${bin(i)}), lowbit = ${lb}, so add bit[${i}] (${bit[i - 1]}) into parent bit[${p}] = ${bit[p - 1]}.`,
        line: 3,
        arrays: layers(
          {},
          { [i - 1]: 'compare', [p - 1]: 'swap' },
          [{ from: i - lb, to: i - 1, tone: 'compare', label: `bit[${i}]` }],
          { i: i - 1, parent: p - 1 },
        ),
        vars: { i, 'i (bin)': bin(i), lowbit: lb, parent: p },
      })
    }
  }

  rec({
    note: 'Build complete in O(n) time. Now query prefix sum(7) by repeatedly stripping the lowest set bit.',
    line: 4,
    arrays: layers({}, Object.fromEntries(bit.map((_, i) => [i, 'visited' as Tone]))),
    vars: { op: 'sum(7)' },
  })

  const runPrefixSum = (target: number, opLabel: string) => {
    let total = 0
    let i = target
    const usedRanges: { from: number; to: number; tone: Tone; label?: string }[] = []
    const usedBit: Record<number, Tone> = {}
    while (i > 0) {
      const lb = i & -i
      const from = i - lb
      const to = i - 1
      total += bit[i - 1]
      usedRanges.push({ from, to, tone: 'visited', label: `bit[${i}]` })
      const curRanges = usedRanges.map((r, idx) => (idx === usedRanges.length - 1 ? { ...r, tone: 'active' as Tone } : r))
      rec({
        note: `${opLabel}: read bit[${i}] = ${bit[i - 1]} covering a[${from + 1}..${to + 1}]. Running sum = ${total}; next i = ${i} − ${lb} = ${i - lb}.`,
        line: 7,
        arrays: layers({}, { ...usedBit, [i - 1]: 'active' }, curRanges, { i: i - 1 }),
        vars: { op: opLabel, i, 'i (bin)': bin(i), lowbit: lb, sum: total },
      })
      usedBit[i - 1] = 'found'
      i -= lb
    }
    rec({
      note: `${opLabel} reached i = 0 in ${usedRanges.length} hops: prefix sum of a[1..${target}] is ${total}.`,
      line: 8,
      arrays: layers(
        Object.fromEntries(Array.from({ length: target }, (_, k) => [k, 'found' as Tone])),
        usedBit,
        usedRanges.map((r) => ({ ...r, tone: 'found' as Tone })),
      ),
      vars: { op: opLabel, result: total },
    })
    return total
  }

  const firstSum = runPrefixSum(7, 'sum(7)')

  // Point update: add +4 at index 3
  const updIdx = 3
  const delta = 4
  a[updIdx - 1] += delta
  rec({
    note: `Update add(${updIdx}, +${delta}): a[${updIdx}] becomes ${a[updIdx - 1]}. Climb i ← i + lowbit(i) to update every bucket covering index ${updIdx}.`,
    line: 10,
    arrays: layers({ [updIdx - 1]: 'swap' }, {}, [], { i: updIdx - 1 }),
    vars: { op: `add(${updIdx}, +${delta})`, i: updIdx, delta },
  })

  let u = updIdx
  const touched: Record<number, Tone> = {}
  while (u <= n) {
    const lb = u & -u
    bit[u - 1] += delta
    rec({
      note: `add(${updIdx}, +${delta}): bit[${u}] covers a[${u - lb + 1}..${u}], so add ${delta} → ${bit[u - 1]}. Next i = ${u} + ${lb} = ${u + lb}.`,
      line: 12,
      arrays: layers(
        { [updIdx - 1]: 'active' },
        { ...touched, [u - 1]: 'swap' },
        [{ from: u - lb, to: u - 1, tone: 'swap', label: `bit[${u}]` }],
        { i: u - 1 },
      ),
      vars: { op: `add(${updIdx}, +${delta})`, i: u, 'i (bin)': bin(u), lowbit: lb, 'bit[i]': bit[u - 1] },
    })
    touched[u - 1] = 'visited'
    u += lb
  }

  const secondSum = runPrefixSum(7, 'sum(7) again')

  rec({
    note: `Done: sum(7) rose from ${firstSum} to ${secondSum} after add(3, +4), touching only 3 buckets per operation in O(log n) time.`,
    line: 8,
    arrays: layers(
      Object.fromEntries(a.map((_, i) => [i, 'done' as Tone])),
      Object.fromEntries(bit.map((_, i) => [i, 'done' as Tone])),
    ),
    vars: { before: firstSum, after: secondSum, delta },
  })

  return {
    input: 'Array of 8 numbers: build BIT, query sum(7), update add(3, +4), query sum(7)',
    pseudo: [
      'bit[1..n] ← a[1..n]',
      'for i ← 1 to n:',
      '  p ← i + (i & -i)',
      '  if p ≤ n: bit[p] ← bit[p] + bit[i]',
      '',
      'function sum(i):',
      '  s ← 0',
      '  while i > 0: s ← s + bit[i]; i ← i − (i & -i)',
      '  return s',
      '',
      'function add(i, delta):',
      '  while i ≤ n:',
      '    bit[i] ← bit[i] + delta; i ← i + (i & -i)',
    ],
    frames,
  }
}
