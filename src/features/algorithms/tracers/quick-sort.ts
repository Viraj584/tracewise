import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const vals = input?.array?.length ? [...input.array] : [6, 3, 8, 2, 7, 1, 5, 4]
  let items = vals.map((v, id) => ({ v, id }))
  const n = items.length
  const locked = new Set<number>()
  const { frames, rec } = recorder()

  const layer = (
    tones: Record<number, Tone> = {},
    pointers: Record<string, number> = {},
    ranges: { from: number; to: number; tone: Tone; label?: string }[] = [],
  ) => {
    const t: Record<number, Tone> = {}
    for (const k of locked) t[k] = 'done'
    return {
      label: 'a',
      values: items.map((x) => x.v),
      ids: items.map((x) => x.id),
      bars: true,
      tones: { ...t, ...tones },
      pointers,
      ranges,
    }
  }

  rec({
    note: 'Quicksort picks a pivot, partitions smaller items to its left and larger items to its right, then recurses on each side.',
    line: 0,
    arrays: [layer()],
    vars: { n },
  })

  const quick = (lo: number, hi: number) => {
    if (lo > hi) return
    if (lo === hi) {
      locked.add(lo)
      rec({
        note: `Single element a[${lo}] = ${items[lo].v} needs no partitioning and is already in its final slot.`,
        line: 1,
        arrays: [layer({ [lo]: 'done' })],
        vars: { lo, hi, locked: items[lo].v },
      })
      return
    }

    const pivot = items[hi].v
    let i = lo
    rec({
      note: `Partition [${lo}..${hi}] around pivot a[${hi}] = ${pivot}. Elements ≤ ${pivot} will accumulate starting at i = ${i}.`,
      line: 4,
      arrays: [
        layer({ [hi]: 'active' }, { i, p: hi }, [{ from: lo, to: hi, tone: 'frontier', label: `pivot=${pivot}` }]),
      ],
      vars: { lo, hi, pivot, i },
    })

    for (let j = lo; j < hi; j++) {
      const val = items[j].v
      if (val <= pivot) {
        rec({
          note: `a[${j}] = ${val} ≤ pivot ${pivot}: belongs on the left side at index ${i}.`,
          line: 6,
          arrays: [
            layer({ [hi]: 'active', [j]: 'compare' }, { i, j, p: hi }, [{ from: lo, to: hi, tone: 'frontier' }]),
          ],
          vars: { lo, hi, pivot, i, j },
        })
        if (i !== j) {
          const moved = items[i].v
          ;[items[i], items[j]] = [items[j], items[i]]
          items = [...items]
          rec({
            note: `Swap a[${i}] (${moved}) and a[${j}] (${val}), then advance i to ${i + 1}.`,
            line: 7,
            arrays: [
              layer({ [hi]: 'active', [i]: 'swap', [j]: 'swap' }, { i: i + 1, j, p: hi }, [{ from: lo, to: hi, tone: 'frontier' }]),
            ],
            vars: { lo, hi, pivot, i: i + 1, j },
          })
        }
        i++
      } else {
        rec({
          note: `a[${j}] = ${val} > pivot ${pivot}: leave it in the right region and advance j.`,
          line: 6,
          arrays: [
            layer({ [hi]: 'active', [j]: 'compare' }, { i, j, p: hi }, [{ from: lo, to: hi, tone: 'frontier' }]),
          ],
          vars: { lo, hi, pivot, i, j },
        })
      }
    }

    if (i !== hi) {
      ;[items[i], items[hi]] = [items[hi], items[i]]
      items = [...items]
    }
    locked.add(i)
    rec({
      note: `Place pivot ${pivot} at index ${i}. Everything left of ${i} is ≤ ${pivot} and everything right is > ${pivot}, so ${pivot} is locked.`,
      line: 8,
      arrays: [
        layer({ [i]: 'done', ...(i !== hi ? { [hi]: 'swap' } : {}) }, { p: i }, [{ from: lo, to: hi, tone: 'visited' }]),
      ],
      vars: { lo, hi, pivot, placedAt: i },
    })

    quick(lo, i - 1)
    quick(i + 1, hi)
  }

  quick(0, n - 1)

  rec({
    note: `Quicksort complete: every pivot has settled and the array is sorted as [${items.map((x) => x.v).join(', ')}].`,
    line: 9,
    arrays: [layer(Object.fromEntries(items.map((_, k) => [k, 'done' as Tone])))],
    vars: { sorted: true },
  })

  return {
    input: `Array of ${n} numbers: [${vals.join(', ')}]`,
    pseudo: [
      'function quickSort(lo, hi):',
      '  if lo ≥ hi: return',
      '  p ← partition(lo, hi)',
      '  quickSort(lo, p − 1); quickSort(p + 1, hi)',
      'function partition(lo, hi):  pivot ← a[hi], i ← lo',
      '  for j ← lo to hi − 1:',
      '    if a[j] ≤ pivot:',
      '      swap(a[i], a[j]); i ← i + 1',
      '  swap(a[i], a[hi]); return i',
      'return a',
    ],
    frames,
  }
}
