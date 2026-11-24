import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const s = 'TRACE'
  const t = 'RATES'
  const n = s.length
  const m = t.length
  const dp: (number | null)[][] = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : null)),
  )

  const { frames, rec } = recorder()

  const grid = (tones: Record<string, Tone> = {}, arrows: { from: [number, number]; to: [number, number] }[] = []) => ({
    label: 'dp[i][j] (edit cost)',
    cells: dp,
    rowLabels: ['∅', ...s],
    colLabels: ['∅', ...t],
    tones,
    arrows,
  })

  const strs = (i?: number, j?: number): ArrayLayer[] => [
    { label: 's', values: [...s], tones: i ? { [i - 1]: 'compare' as Tone } : {} },
    { label: 't', values: [...t], tones: j ? { [j - 1]: 'compare' as Tone } : {} },
  ]

  rec({
    note: `Transform "${s}" into "${t}" with minimum insertions, deletions, and replacements. Row 0 costs j insertions; column 0 costs i deletions.`,
    line: 0,
    grid: grid(),
    arrays: strs(),
    vars: { s, t },
  })

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (s[i - 1] === t[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]!
        rec({
          note: `s[${i - 1}] = t[${j - 1}] = '${s[i - 1]}': letters match with 0 extra cost, so copy diagonal dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`,
          line: 3,
          grid: grid(
            { [`${i - 1},${j - 1}`]: 'compare', [`${i},${j}`]: 'found' },
            [{ from: [i - 1, j - 1], to: [i, j] }],
          ),
          arrays: strs(i, j),
          vars: { i, j, op: 'match', cost: dp[i][j]! },
        })
      } else {
        const del = dp[i - 1][j]! + 1
        const ins = dp[i][j - 1]! + 1
        const rep = dp[i - 1][j - 1]! + 1
        const best = Math.min(del, ins, rep)
        dp[i][j] = best
        const winner = best === rep ? 'replace' : best === del ? 'delete' : 'insert'
        rec({
          note: `'${s[i - 1]}' ≠ '${t[j - 1]}': min(replace ${rep}, delete ${del}, insert ${ins}) = ${best} (${winner}).`,
          line: 5,
          grid: grid(
            {
              [`${i - 1},${j - 1}`]: 'compare',
              [`${i - 1},${j}`]: 'compare',
              [`${i},${j - 1}`]: 'compare',
              [`${i},${j}`]: 'swap',
            },
            [
              { from: [i - 1, j - 1], to: [i, j] },
              { from: [i - 1, j], to: [i, j] },
              { from: [i, j - 1], to: [i, j] },
            ],
          ),
          arrays: strs(i, j),
          vars: { i, j, rep, del, ins, best },
        })
      }
    }
  }

  // walk back optimal edit script
  const pathTones: Record<string, Tone> = {}
  const ops: string[] = []
  let i = n
  let j = m
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && s[i - 1] === t[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
      pathTones[`${i},${j}`] = 'visited'
      i--
      j--
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1]! + 1) {
      pathTones[`${i},${j}`] = 'found'
      ops.push(`${s[i - 1]}→${t[j - 1]}`)
      i--
      j--
    } else if (i > 0 && dp[i][j] === dp[i - 1][j]! + 1) {
      pathTones[`${i},${j}`] = 'found'
      ops.push(`del ${s[i - 1]}`)
      i--
    } else {
      pathTones[`${i},${j}`] = 'found'
      ops.push(`ins ${t[j - 1]}`)
      j--
    }
  }
  pathTones['0,0'] = 'visited'
  ops.reverse()

  rec({
    note: `Done: edit distance dp[${n}][${m}] = ${dp[n][m]}. Optimal script from "${s}" to "${t}": ${ops.join(', ')}.`,
    line: 7,
    grid: grid(pathTones),
    arrays: strs(),
    vars: { answer: dp[n][m]!, edits: ops.join(', ') },
  })

  return {
    input: `s = "${s}", t = "${t}"`,
    pseudo: [
      'dp[i][0] ← i; dp[0][j] ← j',
      'for i ← 1..n, j ← 1..m:',
      '  if s[i − 1] = t[j − 1]:',
      '    dp[i][j] ← dp[i − 1][j − 1]',
      '  else:',
      '    dp[i][j] ← 1 + min(dp[i−1][j−1], dp[i−1][j], dp[i][j−1])',
      '',
      'return dp[n][m]  (walk back edit script)',
    ],
    frames,
  }
}
