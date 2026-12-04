import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const a = input?.array?.length ? [...input.array] : [3, 1, 4, 2, 5, 2, 6]
  const n = a.length
  const pref: (number | null)[] = Array.from({ length: n + 1 }, (_, i) => (i === 0 ? 0 : null))
  const { frames, rec } = recorder()

  rec({
    note: 'Build a prefix sum array pref where pref[k] stores the sum of the first k elements. Start with pref[0] = 0 for the empty prefix.',
    line: 0,
    arrays: [
      { label: 'a', values: a },
      { label: 'pref', values: [...pref], tones: { 0: 'done' } },
    ],
    vars: { n, 'pref[0]': 0 },
  })

  for (let i = 0; i < n; i++) {
    const prev = pref[i]!
    const next = prev + a[i]
    pref[i + 1] = next
    const pTones: Record<number, Tone> = {}
    for (let k = 0; k < i; k++) pTones[k] = 'visited'
    pTones[i] = 'compare'
    pTones[i + 1] = 'swap'
    rec({
      note: `pref[${i + 1}] = pref[${i}] + a[${i}] = ${prev} + ${a[i]} = ${next}.`,
      line: 2,
      arrays: [
        { label: 'a', values: a, tones: { [i]: 'compare' }, pointers: { i } },
        { label: 'pref', values: [...pref], tones: pTones, pointers: { 'i+1': i + 1 } },
      ],
      vars: { i, 'a[i]': a[i], 'pref[i]': prev, 'pref[i+1]': next },
    })
  }

  rec({
    note: 'Prefix array complete. Now any subarray sum a[l..r] can be answered in O(1) by subtracting pref[l] from pref[r + 1].',
    line: 4,
    arrays: [
      { label: 'a', values: a },
      { label: 'pref', values: [...pref], tones: Object.fromEntries(pref.map((_, k) => [k, 'done' as Tone])) },
    ],
    vars: { status: 'built' },
  })

  const queries: [number, number][] = [
    [2, 5],
    [1, 4],
  ]
  const results: string[] = []
  for (const [l, r] of queries) {
    const ans = pref[r + 1]! - pref[l]!
    results.push(`[${l}..${r}]=${ans}`)
    const aTones: Record<number, Tone> = {}
    for (let i = 0; i < n; i++) aTones[i] = i >= l && i <= r ? 'found' : 'muted'
    rec({
      note: `Query sum(${l}..${r}): pref[${r + 1}] includes indices 0..${r} (${pref[r + 1]}), and subtracting pref[${l}] (${pref[l]}) removes indices 0..${l - 1}, leaving ${ans}.`,
      line: 5,
      arrays: [
        { label: 'a', values: a, tones: aTones, pointers: { l, r }, ranges: [{ from: l, to: r, tone: 'found', label: `sum=${ans}` }] },
        { label: 'pref', values: [...pref], tones: { [l]: 'compare', [r + 1]: 'active' }, pointers: { l, 'r+1': r + 1 } },
      ],
      vars: { l, r, 'pref[r+1]': pref[r + 1]!, 'pref[l]': pref[l]!, answer: ans },
    })
  }

  rec({
    note: `All queries answered in O(1) each: ${results.join(', ')}. One linear pass pays for unlimited range sums.`,
    line: 5,
    arrays: [
      { label: 'a', values: a },
      { label: 'pref', values: [...pref], tones: Object.fromEntries(pref.map((_, k) => [k, 'done' as Tone])) },
    ],
    vars: { results: results.join(', ') },
  })

  return {
    input: `Array [${a.join(', ')}], queries [2..5] and [1..4]`,
    pseudo: [
      'pref[0] ← 0',
      'for i ← 0 to n − 1:',
      '  pref[i + 1] ← pref[i] + a[i]',
      '',
      'function rangeSum(l, r):',
      '  return pref[r + 1] − pref[l]',
    ],
    frames,
  }
}
