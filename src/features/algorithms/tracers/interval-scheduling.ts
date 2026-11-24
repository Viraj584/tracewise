import { recorder, type Tone, type Tracer } from '../trace'

interface Interval {
  id: string
  start: number
  end: number
}

export const trace: Tracer = () => {
  const raw: Interval[] = [
    { id: 'A', start: 0, end: 6 },
    { id: 'G', start: 8, end: 10 },
    { id: 'C', start: 2, end: 4 },
    { id: 'F', start: 6, end: 8 },
    { id: 'B', start: 1, end: 3 },
    { id: 'E', start: 4, end: 7 },
    { id: 'D', start: 3, end: 5 },
  ]
  const T = 10
  const { frames, rec } = recorder()

  const buildGrid = (list: Interval[], status: Record<string, Tone>, cur?: string) => {
    const cells: (string | null)[][] = list.map((iv) =>
      Array.from({ length: T }, (_, t) => (t >= iv.start && t < iv.end ? iv.id : null)),
    )
    const tones: Record<string, Tone> = {}
    list.forEach((iv, r) => {
      const tone = iv.id === cur ? 'active' : status[iv.id]
      if (!tone) return
      for (let t = iv.start; t < iv.end; t++) tones[`${r},${t}`] = tone
    })
    return {
      label: 'timeline (hours 0..9)',
      cells,
      rowLabels: list.map((iv) => `${iv.id} [${iv.start},${iv.end})`),
      colLabels: Array.from({ length: T }, (_, t) => t),
      tones,
    }
  }

  const listLayer = (list: Interval[], status: Record<string, Tone>, curIdx?: number) => {
    const tones: Record<number, Tone> = {}
    list.forEach((iv, i) => {
      if (status[iv.id]) tones[i] = status[iv.id]
    })
    if (curIdx !== undefined) tones[curIdx] = 'active'
    const pointers: Record<string, number> = curIdx !== undefined ? { i: curIdx } : {}
    return {
      label: 'intervals',
      values: list.map((iv) => `${iv.id}[${iv.start},${iv.end})`),
      ids: list.map((iv) => iv.id),
      tones,
      pointers,
    }
  }

  rec({
    note: 'We have 7 candidate intervals in arbitrary order. Picking by earliest start (A [0,6)) would block shorter jobs, so first sort by earliest finish time.',
    line: 0,
    grid: buildGrid(raw, {}),
    arrays: [listLayer(raw, {})],
    vars: { count: raw.length },
  })

  const sorted = [...raw].sort((x, y) => x.end - y.end || x.start - y.start)
  const status: Record<string, Tone> = {}
  const chosen: string[] = []
  let lastEnd = 0

  rec({
    note: 'Sorted by finish time ascending. The interval that finishes earliest always leaves the most remaining timeline for future choices.',
    line: 1,
    grid: buildGrid(sorted, status),
    arrays: [listLayer(sorted, status), { label: 'chosen', values: ['∅'] }],
    vars: { lastEnd },
  })

  for (let i = 0; i < sorted.length; i++) {
    const iv = sorted[i]
    rec({
      note: `Inspect ${iv.id} [${iv.start}, ${iv.end}): compare its start (${iv.start}) against lastEnd (${lastEnd}).`,
      line: 4,
      grid: buildGrid(sorted, status, iv.id),
      arrays: [
        listLayer(sorted, status, i),
        { label: 'chosen', values: chosen.length ? [...chosen] : ['∅'] },
      ],
      vars: { i, interval: `${iv.id}[${iv.start},${iv.end})`, start: iv.start, lastEnd },
    })

    if (iv.start >= lastEnd) {
      chosen.push(`${iv.id}[${iv.start},${iv.end})`)
      lastEnd = iv.end
      status[iv.id] = 'done'
      rec({
        note: `${iv.start} ≥ ${lastEnd === iv.end ? (chosen.length === 1 ? 0 : sorted.find((x) => x.id === chosen[chosen.length - 2][0])!.end) : lastEnd}, so ${iv.id} does not overlap. Select ${iv.id} and advance lastEnd to ${lastEnd}.`,
        line: 5,
        grid: buildGrid(sorted, { ...status, [iv.id]: 'swap' }),
        arrays: [
          listLayer(sorted, { ...status, [iv.id]: 'swap' }, i),
          {
            label: 'chosen',
            values: [...chosen],
            tones: { [chosen.length - 1]: 'swap' },
          },
        ],
        vars: { i, picked: iv.id, lastEnd, selected: chosen.length },
      })
    } else {
      status[iv.id] = 'muted'
      rec({
        note: `${iv.start} < ${lastEnd}, so ${iv.id} overlaps the last chosen interval. Discard ${iv.id}.`,
        line: 7,
        grid: buildGrid(sorted, status),
        arrays: [
          listLayer(sorted, status, i),
          { label: 'chosen', values: [...chosen] },
        ],
        vars: { i, skipped: iv.id, lastEnd, selected: chosen.length },
      })
    }
  }

  const finalStatus: Record<string, Tone> = {}
  for (const iv of sorted) finalStatus[iv.id] = status[iv.id] === 'done' ? 'found' : 'muted'

  rec({
    note: `All intervals checked. The optimal schedule contains ${chosen.length} non-overlapping intervals: ${chosen.join(', ')}.`,
    line: 8,
    grid: buildGrid(sorted, finalStatus),
    arrays: [
      listLayer(sorted, finalStatus),
      {
        label: 'chosen',
        values: [...chosen],
        tones: Object.fromEntries(chosen.map((_, k) => [k, 'found' as Tone])),
      },
    ],
    vars: { total: chosen.length },
  })

  return {
    input: '7 intervals on timeline [0, 10)',
    pseudo: [
      'sort intervals by end time ascending',
      'chosen ← []; lastEnd ← 0',
      'for iv in intervals:',
      '  // test compatibility with lastEnd',
      '  if iv.start ≥ lastEnd:',
      '    chosen.push(iv); lastEnd ← iv.end',
      '  else:',
      '    skip iv (overlaps)',
      'return chosen',
    ],
    frames,
  }
}
