import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const vals = input?.array?.length ? [...input.array] : [8, 5, 3, 9, 2, 6, 1, 4]
  let items = vals.map((v, id) => ({ v, id }))
  const n = items.length
  const { frames, rec } = recorder()

  const layer = (tones: Record<number, Tone>, pointers: Record<string, number> = {}) => ({
    label: 'a',
    values: items.map((x) => x.v),
    ids: items.map((x) => x.id),
    bars: true,
    tones,
    pointers,
  })

  const subseqTones = (start: number, gap: number, extra: Record<number, Tone> = {}): Record<number, Tone> => {
    const t: Record<number, Tone> = {}
    for (let k = start % gap; k < n; k += gap) t[k] = 'frontier'
    return { ...t, ...extra }
  }

  rec({
    note: 'Shell sort runs insertion sort on elements spaced by a shrinking gap, moving far-out-of-place values quickly before the final gap-1 pass.',
    line: 0,
    arrays: [layer({})],
    vars: { n, gap: Math.floor(n / 2) },
  })

  for (let gap = Math.floor(n / 2); gap >= 1; gap = Math.floor(gap / 2)) {
    rec({
      note: gap > 1
        ? `Start gap = ${gap}: insertion-sort each subsequence of indices spaced ${gap} apart.`
        : 'Start final pass with gap = 1: the array is already nearly sorted, so plain insertion sort finishes in very few shifts.',
      line: 1,
      arrays: [layer(subseqTones(0, gap))],
      vars: { gap },
    })

    for (let i = gap; i < n; i++) {
      const key = items[i]
      let j = i
      let shifted = false

      while (j >= gap && items[j - gap].v > key.v) {
        const leftVal = items[j - gap].v
        rec({
          note: `Gap ${gap}: compare a[${j - gap}] = ${leftVal} with key ${key.v}. Since ${leftVal} > ${key.v}, shift ${leftVal} right by ${gap}.`,
          line: 4,
          arrays: [layer(subseqTones(i, gap, { [j - gap]: 'compare', [j]: 'active' }), { 'j-gap': j - gap, j })],
          vars: { gap, i, j, key: key.v },
        })
        ;[items[j], items[j - gap]] = [items[j - gap], items[j]]
        items = [...items]
        shifted = true
        rec({
          note: `Shifted ${leftVal} to index ${j}; key ${key.v} moves left to index ${j - gap}.`,
          line: 5,
          arrays: [layer(subseqTones(i, gap, { [j - gap]: 'swap', [j]: 'visited' }), { j: j - gap })],
          vars: { gap, i, j: j - gap, key: key.v },
        })
        j -= gap
      }

      if (!shifted) {
        rec({
          note: `Gap ${gap}: a[${j - gap}] = ${items[j - gap].v} ≤ a[${j}] = ${key.v}, so ${key.v} stays put.`,
          line: 4,
          arrays: [layer(subseqTones(i, gap, { [j - gap]: 'compare', [j]: 'visited' }), { 'j-gap': j - gap, j })],
          vars: { gap, i, j, key: key.v },
        })
      }
    }
  }

  rec({
    note: `Shell sort complete: the array is fully sorted as [${items.map((x) => x.v).join(', ')}].`,
    line: 8,
    arrays: [layer(Object.fromEntries(items.map((_, k) => [k, 'done' as Tone])))],
    vars: { sorted: true },
  })

  return {
    input: `Array of ${n} numbers: [${vals.join(', ')}]`,
    pseudo: [
      'gap ← ⌊n / 2⌋',
      'while gap ≥ 1:',
      '  for i ← gap to n − 1:',
      '    j ← i',
      '    while j ≥ gap and a[j − gap] > a[j]:',
      '      swap(a[j], a[j − gap])',
      '      j ← j − gap',
      '  gap ← ⌊gap / 2⌋',
      'return a',
    ],
    frames,
  }
}
