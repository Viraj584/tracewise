import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const vals = input?.array?.length ? [...input.array] : [5, 2, 7, 1, 4, 6]
  let items = vals.map((v, id) => ({ v, id }))
  const n = items.length
  const { frames, rec } = recorder()

  const layer = (tones: Record<number, Tone>, pointers: Record<string, number> = {}, sortedFrom = n) => {
    const t: Record<number, Tone> = {}
    for (let k = sortedFrom; k < n; k++) t[k] = 'done'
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
    note: 'Each pass sweeps adjacent pairs left to right, bubbling the largest unsorted value to the right end.',
    line: 0,
    arrays: [layer({})],
    vars: { n },
  })

  for (let pass = 0; pass < n - 1; pass++) {
    let swapped = false
    const limit = n - 1 - pass
    for (let j = 0; j < limit; j++) {
      const left = items[j].v
      const right = items[j + 1].v
      rec({
        note: `Pass ${pass + 1}: compare adjacent pair a[${j}] = ${left} and a[${j + 1}] = ${right}.`,
        line: 3,
        arrays: [layer({ [j]: 'compare', [j + 1]: 'compare' }, { j }, n - pass)],
        vars: { pass: pass + 1, j, swapped },
      })
      if (left > right) {
        ;[items[j], items[j + 1]] = [items[j + 1], items[j]]
        items = [...items]
        swapped = true
        rec({
          note: `${left} > ${right}, so swap them to push ${left} rightward.`,
          line: 4,
          arrays: [layer({ [j]: 'swap', [j + 1]: 'swap' }, { j }, n - pass)],
          vars: { pass: pass + 1, j, swapped },
        })
      }
    }

    if (!swapped) {
      rec({
        note: `No swaps happened during pass ${pass + 1}, which proves the remaining prefix is already ordered. Stop early!`,
        line: 6,
        arrays: [layer(Object.fromEntries(items.map((_, k) => [k, 'done' as Tone])))],
        vars: { pass: pass + 1, swapped },
      })
      break
    }

    rec({
      note: `End of pass ${pass + 1}: ${items[limit].v} has bubbled into its final slot at index ${limit}.`,
      line: 0,
      arrays: [layer({ [limit]: 'done' }, {}, limit)],
      vars: { pass: pass + 1, locked: items[limit].v },
    })
  }

  rec({
    note: `Bubble sort complete: the array is sorted as [${items.map((x) => x.v).join(', ')}].`,
    line: 7,
    arrays: [layer(Object.fromEntries(items.map((_, k) => [k, 'done' as Tone])))],
    vars: { sorted: true },
  })

  return {
    input: `Array of ${n} numbers: [${vals.join(', ')}]`,
    pseudo: [
      'for pass ← 0 to n − 2:',
      '  swapped ← false',
      '  for j ← 0 to n − 2 − pass:',
      '    if a[j] > a[j + 1]:',
      '      swap(a[j], a[j + 1])',
      '      swapped ← true',
      '  if not swapped: break',
      'return a',
    ],
    frames,
  }
}
