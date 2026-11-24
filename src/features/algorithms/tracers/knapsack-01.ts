import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const items = [
    { name: 'A', w: 1, v: 1 },
    { name: 'B', w: 3, v: 4 },
    { name: 'C', w: 4, v: 5 },
    { name: 'D', w: 5, v: 7 },
  ]
  const n = items.length
  const W = 7
  const dp: (number | null)[][] = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: W + 1 }, (_, c) => (i === 0 || c === 0 ? 0 : null)),
  )

  const { frames, rec } = recorder()

  const grid = (tones: Record<string, Tone> = {}, arrows: { from: [number, number]; to: [number, number] }[] = []) => ({
    label: 'dp[item][cap]',
    cells: dp,
    rowLabels: ['∅', ...items.map((it) => `${it.name}(${it.w}w,${it.v}v)`)],
    colLabels: Array.from({ length: W + 1 }, (_, c) => c),
    tones,
    arrows,
  })

  const itemArray = (activeIdx?: number, pickedSet?: Set<number>): ArrayLayer => ({
    label: 'items',
    values: items.map((it) => `${it.name}:${it.w}w/${it.v}v`),
    tones: Object.fromEntries(
      items.map((_, idx) => [
        idx,
        (pickedSet ? (pickedSet.has(idx) ? 'found' : 'muted') : idx === activeIdx ? 'active' : 'visited') as Tone,
      ]),
    ),
    pointers: activeIdx !== undefined ? { i: activeIdx } : undefined,
  })

  rec({
    note: `dp[i][c] is the maximum value using the first i items within capacity c (W = ${W}). Row 0 and column 0 start at 0.`,
    line: 0,
    grid: grid(),
    arrays: [itemArray()],
    vars: { items: n, capacity: W },
  })

  for (let i = 1; i <= n; i++) {
    const it = items[i - 1]
    for (let c = 1; c <= W; c++) {
      const skip = dp[i - 1][c]!
      if (it.w > c) {
        dp[i][c] = skip
        rec({
          note: `Item ${it.name} (w=${it.w}) is too heavy for capacity ${c}: copy dp[${i - 1}][${c}] = ${skip}.`,
          line: 4,
          grid: grid({ [`${i - 1},${c}`]: 'compare', [`${i},${c}`]: 'visited' }, [{ from: [i - 1, c], to: [i, c] }]),
          arrays: [itemArray(i - 1)],
          vars: { item: it.name, w: it.w, v: it.v, cap: c, dp: skip },
        })
      } else {
        const take = it.v + dp[i - 1][c - it.w]!
        const choseTake = take > skip
        dp[i][c] = Math.max(skip, take)
        rec({
          note: choseTake
            ? `Cap ${c}, item ${it.name} (${it.w}w,${it.v}v): take = ${it.v} + dp[${i - 1}][${c - it.w}] (${dp[i - 1][c - it.w]}) = ${take} beats skip (${skip}), so dp[${i}][${c}] = ${take}.`
            : `Cap ${c}, item ${it.name} (${it.w}w,${it.v}v): skip (${skip}) ≥ take (${take}), so keep dp[${i}][${c}] = ${skip}.`,
          line: 6,
          grid: grid(
            {
              [`${i - 1},${c}`]: 'compare',
              [`${i - 1},${c - it.w}`]: 'compare',
              [`${i},${c}`]: choseTake ? 'swap' : 'active',
            },
            [
              { from: [i - 1, c], to: [i, c] },
              { from: [i - 1, c - it.w], to: [i, c] },
            ],
          ),
          arrays: [itemArray(i - 1)],
          vars: { item: it.name, cap: c, skip, take, best: dp[i][c]! },
        })
      }
    }
  }

  // walk back to find selected items
  const pathTones: Record<string, Tone> = {}
  const picked = new Set<number>()
  let r = n
  let c = W
  while (r > 0 && c > 0) {
    if (dp[r][c] !== dp[r - 1][c]) {
      pathTones[`${r},${c}`] = 'found'
      picked.add(r - 1)
      c -= items[r - 1].w
    } else {
      pathTones[`${r},${c}`] = 'visited'
    }
    r--
  }
  pathTones[`${r},${c}`] = 'visited'

  const pickedNames = [...picked].sort().map((idx) => items[idx].name)
  const totalW = [...picked].reduce((s, idx) => s + items[idx].w, 0)
  rec({
    note: `Done: optimal value is dp[${n}][${W}] = ${dp[n][W]}. Walking back selects {${pickedNames.join(', ')}} (weight ${totalW}/${W}), beating greedy's {D, A} = 8.`,
    line: 8,
    grid: grid(pathTones),
    arrays: [itemArray(undefined, picked)],
    vars: { answer: dp[n][W]!, chosen: pickedNames.join(','), weight: totalW },
  })

  return {
    input: `4 items (A:1w/1v, B:3w/4v, C:4w/5v, D:5w/7v), capacity W = ${W}`,
    pseudo: [
      'dp[0][*] ← 0; dp[*][0] ← 0',
      'for i ← 1 to n:',
      '  for c ← 1 to W:',
      '    if w[i] > c:',
      '      dp[i][c] ← dp[i − 1][c]',
      '    else:',
      '      dp[i][c] ← max(dp[i − 1][c], v[i] + dp[i − 1][c − w[i]])',
      '',
      'return dp[n][W]  (walk back to recover items)',
    ],
    frames,
  }
}
