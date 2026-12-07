import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const vals = input?.array?.length ? [...input.array] : [5, 2, 9, 1, 6, 3, 8]
  // carry identities so bars slide when they move
  let items = vals.map((v, i) => ({ v, id: i }))
  const { frames, rec } = recorder()
  const layer = (tones: Record<number, Tone>, pointers: Record<string, number> = {}, sortedTo = 0) => ({
    label: 'a',
    values: items.map((x) => x.v),
    ids: items.map((x) => x.id),
    bars: true,
    tones: { ...Object.fromEntries(Array.from({ length: sortedTo }, (_, k) => [k, 'visited' as Tone])), ...tones },
    pointers,
  })
  rec({ note: 'The first element on its own is a sorted prefix. Grow that prefix one element at a time.', line: 0, arrays: [layer({ 0: 'visited' })] })
  for (let i = 1; i < items.length; i++) {
    const key = items[i]
    rec({ note: `Take ${key.v} (index ${i}) and insert it into the sorted prefix to its left.`, line: 1, arrays: [layer({ [i]: 'active' }, { i }, i)], vars: { i, key: key.v } })
    let j = i - 1
    while (j >= 0 && items[j].v > key.v) {
      rec({ note: `${items[j].v} > ${key.v}, so ${items[j].v} shifts one slot right.`, line: 3, arrays: [layer({ [j]: 'compare', [j + 1]: 'active' }, { j }, i + 1)], vars: { i, j, key: key.v } })
      ;[items[j], items[j + 1]] = [items[j + 1], items[j]]
      items = [...items]
      rec({ note: `Shifted. ${key.v} now sits at index ${j}.`, line: 4, arrays: [layer({ [j]: 'swap', [j + 1]: 'visited' }, { j }, i + 1)], vars: { i, j, key: key.v } })
      j--
    }
    rec({ note: j >= 0 ? `${items[j].v} ≤ ${key.v}, so ${key.v} stops at index ${j + 1}. The prefix of ${i + 1} is sorted.` : `${key.v} is the smallest so far and lands at index 0.`, line: 6, arrays: [layer({ [j + 1]: 'done' }, {}, i + 1)], vars: { i, key: key.v } })
  }
  rec({ note: 'Every element has been inserted; the whole array is sorted. Nearly sorted input needs very few shifts, which is why insertion sort finishes small arrays inside library sorts.', line: 7, arrays: [layer(Object.fromEntries(items.map((_, k) => [k, 'done' as Tone])))] })
  return {
    input: `Array of ${vals.length} numbers`,
    pseudo: ['for i ← 1 to n − 1:', '  key ← a[i]', '  j ← i − 1', '  while j ≥ 0 and a[j] > key:', '    a[j + 1] ← a[j]', '    j ← j − 1', '  a[j + 1] ← key', 'return a'],
    frames,
  }
}
