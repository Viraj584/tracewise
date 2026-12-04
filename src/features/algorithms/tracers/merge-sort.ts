import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const vals = input?.array?.length ? [...input.array] : [6, 2, 8, 3, 7, 1, 5, 4]
  let items = vals.map((v, id) => ({ v, id }))
  const n = items.length
  const { frames, rec } = recorder()

  const mainLayer = (
    tones: Record<number, Tone> = {},
    pointers: Record<string, number> = {},
    ranges: { from: number; to: number; tone: Tone; label?: string }[] = [],
  ) => ({
    label: 'a',
    values: items.map((x) => x.v),
    ids: items.map((x) => x.id),
    bars: true,
    tones,
    pointers,
    ranges,
  })

  rec({
    note: 'Merge sort splits the array in half recursively until single elements remain, then merges sorted halves back together.',
    line: 0,
    arrays: [mainLayer()],
    vars: { n },
  })

  const sort = (lo: number, hi: number) => {
    if (lo >= hi) return
    const mid = lo + Math.floor((hi - lo) / 2)
    sort(lo, mid)
    sort(mid + 1, hi)

    const buf: ({ v: number; id: number } | null)[] = Array(hi - lo + 1).fill(null)
    const bufLayer = (activeSlot?: number) => ({
      label: 'buf',
      values: buf.map((x) => (x ? x.v : null)),
      tones: activeSlot !== undefined ? { [activeSlot]: 'swap' as Tone } : {},
    })

    rec({
      note: `Merge sorted halves [${lo}..${mid}] and [${mid + 1}..${hi}] into an auxiliary buffer.`,
      line: 4,
      arrays: [
        mainLayer({}, { l: lo, r: mid + 1 }, [
          { from: lo, to: mid, tone: 'frontier', label: 'left' },
          { from: mid + 1, to: hi, tone: 'visited', label: 'right' },
        ]),
        bufLayer(),
      ],
      vars: { lo, mid, hi },
    })

    let i = lo
    let j = mid + 1
    let k = 0
    while (i <= mid && j <= hi) {
      const takeLeft = items[i].v <= items[j].v
      if (takeLeft) {
        buf[k] = items[i]
        rec({
          note: `Compare a[${i}] = ${items[i].v} and a[${j}] = ${items[j].v}: ${items[i].v} ≤ ${items[j].v}, so append ${items[i].v} to buf[${k}].`,
          line: 6,
          arrays: [
            mainLayer({ [i]: 'active', [j]: 'compare' }, { l: i, r: j }, [{ from: lo, to: hi, tone: 'frontier' }]),
            bufLayer(k),
          ],
          vars: { lo, hi, l: i, r: j, pick: items[i].v },
        })
        i++
      } else {
        buf[k] = items[j]
        rec({
          note: `Compare a[${i}] = ${items[i].v} and a[${j}] = ${items[j].v}: ${items[j].v} < ${items[i].v}, so append ${items[j].v} to buf[${k}].`,
          line: 8,
          arrays: [
            mainLayer({ [i]: 'compare', [j]: 'active' }, { l: i, r: j }, [{ from: lo, to: hi, tone: 'frontier' }]),
            bufLayer(k),
          ],
          vars: { lo, hi, l: i, r: j, pick: items[j].v },
        })
        j++
      }
      k++
    }

    while (i <= mid) {
      buf[k] = items[i]
      rec({
        note: `Right half exhausted; copy remaining left element a[${i}] = ${items[i].v} into buf[${k}].`,
        line: 9,
        arrays: [
          mainLayer({ [i]: 'active' }, { l: i }, [{ from: lo, to: hi, tone: 'frontier' }]),
          bufLayer(k),
        ],
        vars: { lo, hi, l: i, pick: items[i].v },
      })
      i++
      k++
    }
    while (j <= hi) {
      buf[k] = items[j]
      rec({
        note: `Left half exhausted; copy remaining right element a[${j}] = ${items[j].v} into buf[${k}].`,
        line: 9,
        arrays: [
          mainLayer({ [j]: 'active' }, { r: j }, [{ from: lo, to: hi, tone: 'frontier' }]),
          bufLayer(k),
        ],
        vars: { lo, hi, r: j, pick: items[j].v },
      })
      j++
      k++
    }

    const next = [...items]
    for (let t = 0; t < buf.length; t++) next[lo + t] = buf[t]!
    items = next
    const copiedTones: Record<number, Tone> = {}
    for (let t = lo; t <= hi; t++) copiedTones[t] = lo === 0 && hi === n - 1 ? 'done' : 'visited'
    rec({
      note: `Write merged buffer [${buf.map((x) => x!.v).join(', ')}] back into a[${lo}..${hi}].`,
      line: 10,
      arrays: [
        mainLayer(copiedTones, {}, [{ from: lo, to: hi, tone: lo === 0 && hi === n - 1 ? 'done' : 'visited', label: 'sorted' }]),
        bufLayer(),
      ],
      vars: { lo, hi, merged: buf.length },
    })
  }

  sort(0, n - 1)

  rec({
    note: `Merge sort finished: the array is completely sorted as [${items.map((x) => x.v).join(', ')}].`,
    line: 10,
    arrays: [mainLayer(Object.fromEntries(items.map((_, k) => [k, 'done' as Tone])))],
    vars: { sorted: true },
  })

  return {
    input: `Array of ${n} numbers: [${vals.join(', ')}]`,
    pseudo: [
      'function mergeSort(lo, hi):',
      '  if lo ≥ hi: return',
      '  mid ← (lo + hi) / 2',
      '  mergeSort(lo, mid); mergeSort(mid + 1, hi)',
      '  l ← lo, r ← mid + 1, buf ← []',
      '  while l ≤ mid and r ≤ hi:',
      '    if a[l] ≤ a[r]: buf.push(a[l++])',
      '    else:',
      '      buf.push(a[r++])',
      '  append remaining elements of left or right',
      '  copy buf back into a[lo..hi]',
    ],
    frames,
  }
}
