import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const a = input?.array?.length ? [...input.array] : [4, 2, 2, 5, 1, 4, 0, 2]
  const n = a.length
  const k = Math.max(...a) + 1
  const count = Array<number>(k).fill(0)
  const out: (number | null)[] = Array(n).fill(null)
  const { frames, rec } = recorder()

  const layers = (
    aTones: Record<number, Tone> = {},
    cTones: Record<number, Tone> = {},
    oTones: Record<number, Tone> = {},
    aPtrs: Record<string, number> = {},
    cPtrs: Record<string, number> = {},
    oPtrs: Record<string, number> = {},
  ) => [
    { label: 'a', values: a, tones: aTones, pointers: aPtrs },
    { label: 'count', values: [...count], tones: cTones, pointers: cPtrs, indexLabels: Array.from({ length: k }, (_, i) => i) },
    { label: 'out', values: [...out], tones: oTones, pointers: oPtrs },
  ]

  rec({
    note: `Keys lie in 0..${k - 1}, so we can sort without comparing elements. Start with an all-zero count array of size ${k}.`,
    line: 0,
    arrays: layers(),
    vars: { n, k, phase: 'count' },
  })

  // Phase 1: frequency counts
  for (let i = 0; i < n; i++) {
    const v = a[i]
    count[v]++
    const doneA: Record<number, Tone> = {}
    for (let j = 0; j < i; j++) doneA[j] = 'visited'
    doneA[i] = 'compare'
    rec({
      note: `Read a[${i}] = ${v} and increment count[${v}] to ${count[v]}.`,
      line: 2,
      arrays: layers(doneA, { [v]: 'swap' }, {}, { i }, { v }),
      vars: { phase: 'count', i, 'a[i]': v, 'count[v]': count[v] },
    })
  }

  // Phase 2: prefix sums
  rec({
    note: 'Convert counts into prefix sums so count[v] tells how many items are ≤ v (the end slot for value v).',
    line: 3,
    arrays: layers({}, { 0: 'visited' }),
    vars: { phase: 'prefix' },
  })

  for (let v = 1; v < k; v++) {
    const prev = count[v - 1]
    const cur = count[v]
    count[v] = prev + cur
    const cTones: Record<number, Tone> = {}
    for (let j = 0; j < v - 1; j++) cTones[j] = 'visited'
    cTones[v - 1] = 'compare'
    cTones[v] = 'swap'
    rec({
      note: `count[${v}] ← count[${v - 1}] + ${cur} = ${prev} + ${cur} = ${count[v]} items are ≤ ${v}.`,
      line: 4,
      arrays: layers({}, cTones, {}, {}, { v }),
      vars: { phase: 'prefix', v, 'count[v]': count[v] },
    })
  }

  // Phase 3: stable right-to-left placement
  const placed = new Set<number>()
  for (let i = n - 1; i >= 0; i--) {
    const v = a[i]
    count[v]--
    const pos = count[v]
    out[pos] = v
    placed.add(pos)
    const aTones: Record<number, Tone> = {}
    for (let j = i + 1; j < n; j++) aTones[j] = 'visited'
    aTones[i] = 'active'
    const oTones: Record<number, Tone> = {}
    for (const p of placed) oTones[p] = 'done'
    oTones[pos] = 'swap'
    rec({
      note: `Place a[${i}] = ${v} from right to left: decrement count[${v}] to ${pos} and write ${v} into out[${pos}] to preserve stability.`,
      line: 7,
      arrays: layers(aTones, { [v]: 'compare' }, oTones, { i }, { v }, { pos }),
      vars: { phase: 'place', i, val: v, pos },
    })
  }

  rec({
    note: `Counting sort complete: out = [${out.join(', ')}] is sorted in O(n + k) time without a single element comparison.`,
    line: 8,
    arrays: layers(
      {},
      {},
      Object.fromEntries(out.map((_, i) => [i, 'done' as Tone])),
    ),
    vars: { sorted: true },
  })

  return {
    input: `Array [${a.join(', ')}] with keys in 0..${k - 1}`,
    pseudo: [
      'count[0..k−1] ← 0',
      'for i ← 0 to n − 1:',
      '  count[a[i]] ← count[a[i]] + 1',
      'for v ← 1 to k − 1:',
      '  count[v] ← count[v] + count[v − 1]',
      'for i ← n − 1 down to 0:',
      '  count[a[i]] ← count[a[i]] − 1',
      '  out[count[a[i]]] ← a[i]',
      'return out',
    ],
    frames,
  }
}
