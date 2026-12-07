import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const vals = input?.array?.length ? [...input.array] : [7, 3, 9, 2, 6, 4, 1]
  let items = vals.map((v, id) => ({ v, id }))
  const n = items.length
  const { frames, rec } = recorder()

  const layer = (tones: Record<number, Tone>, pointers: Record<string, number> = {}, doneTo = 0) => {
    const t: Record<number, Tone> = {}
    for (let k = 0; k < doneTo; k++) t[k] = 'done'
    return {
      label: 'a',
      values: items.map((x) => x.v),
      ids: items.map((x) => x.id),
      bars: true,
      tones: { ...t, ...tones },
      pointers,
    }
  }

  rec({
    note: 'Selection sort repeatedly finds the smallest element in the unsorted suffix and swaps it into the next front position.',
    line: 0,
    arrays: [layer({})],
    vars: { n },
  })

  for (let i = 0; i < n - 1; i++) {
    let min = i
    rec({
      note: `Start slot ${i}: assume a[${i}] = ${items[i].v} is the minimum of indices ${i}..${n - 1}.`,
      line: 1,
      arrays: [layer({ [min]: 'active' }, { i, min }, i)],
      vars: { i, min, 'a[min]': items[min].v },
    })

    for (let j = i + 1; j < n; j++) {
      const smaller = items[j].v < items[min].v
      if (smaller) {
        const prevMin = items[min].v
        min = j
        rec({
          note: `a[${j}] = ${items[j].v} < ${prevMin}, so update min to index ${j}.`,
          line: 4,
          arrays: [layer({ [min]: 'active' }, { i, min, j }, i)],
          vars: { i, j, min, 'a[min]': items[min].v },
        })
      } else {
        rec({
          note: `a[${j}] = ${items[j].v} ≥ a[${min}] = ${items[min].v}; keep min at index ${min}.`,
          line: 3,
          arrays: [layer({ [min]: 'active', [j]: 'compare' }, { i, min, j }, i)],
          vars: { i, j, min, 'a[min]': items[min].v },
        })
      }
    }

    if (min !== i) {
      const vMin = items[min].v
      const vI = items[i].v
      ;[items[i], items[min]] = [items[min], items[i]]
      items = [...items]
      rec({
        note: `Swap minimum ${vMin} into index ${i} (displacing ${vI} to index ${min}). Slot ${i} is now final.`,
        line: 5,
        arrays: [layer({ [i]: 'swap', [min]: 'swap' }, { i }, i)],
        vars: { i, swapped: `${vI} ↔ ${vMin}` },
      })
    } else {
      rec({
        note: `${items[i].v} is already the smallest remaining value, so index ${i} needs no swap and is final.`,
        line: 5,
        arrays: [layer({ [i]: 'done' }, { i }, i + 1)],
        vars: { i, min },
      })
    }
  }

  rec({
    note: `Selection sort complete: all ${n} elements are sorted as [${items.map((x) => x.v).join(', ')}].`,
    line: 6,
    arrays: [layer(Object.fromEntries(items.map((_, k) => [k, 'done' as Tone])))],
    vars: { sorted: true },
  })

  return {
    input: `Array of ${n} numbers: [${vals.join(', ')}]`,
    pseudo: [
      'for i ← 0 to n − 2:',
      '  min ← i',
      '  for j ← i + 1 to n − 1:',
      '    if a[j] < a[min]:',
      '      min ← j',
      '  swap(a[i], a[min])',
      'return a',
    ],
    frames,
  }
}
