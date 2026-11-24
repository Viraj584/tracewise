import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const p = [10, 30, 5, 60, 10]
  const n = p.length - 1
  const names = Array.from({ length: n }, (_, i) => `A${i}`)
  const dims = names.map((name, i) => `${name}: ${p[i]}×${p[i + 1]}`)
  const dp: (number | null)[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : null)),
  )
  const split: number[][] = Array.from({ length: n }, () => Array(n).fill(-1))
  const { frames, rec } = recorder()

  const baseTones = (): Record<string, Tone> => {
    const t: Record<string, Tone> = {}
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (r > c) t[`${r},${c}`] = 'muted'
        else if (dp[r][c] !== null) t[`${r},${c}`] = 'visited'
      }
    }
    return t
  }

  const grid = (tones: Record<string, Tone> = {}, arrows: { from: [number, number]; to: [number, number] }[] = []) => ({
    label: 'dp',
    cells: dp,
    rowLabels: names,
    colLabels: names,
    tones: { ...baseTones(), ...tones },
    arrows,
  })

  const chainLayer = (ranges: { from: number; to: number; tone: Tone; label?: string }[] = []) => ({
    label: 'matrices',
    values: dims,
    indexLabels: names,
    ranges,
  })

  const buildExpr = (i: number, j: number): string => {
    if (i === j) return names[i]
    const k = split[i][j]
    return `(${buildExpr(i, k)}·${buildExpr(k + 1, j)})`
  }

  rec({
    note: 'A single matrix needs 0 multiplications, so the main diagonal of dp is 0. We fill longer intervals by increasing chain length.',
    line: 0,
    grid: grid(),
    arrays: [chainLayer()],
    vars: { n },
  })

  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1
      let best = Infinity
      let bestK = i
      for (let k = i; k < j; k++) {
        const mult = p[i] * p[k + 1] * p[j + 1]
        const cost = dp[i][k]! + dp[k + 1][j]! + mult
        const better = cost < best
        if (better) {
          best = cost
          bestK = k
          dp[i][j] = best
          split[i][j] = k
        }
        rec({
          note: better
            ? `Split [${names[i]}..${names[j]}] after ${names[k]}: ${dp[i][k]} + ${dp[k + 1][j]} + ${p[i]}×${p[k + 1]}×${p[j + 1]} = ${cost}, which beats the previous best.`
            : `Split [${names[i]}..${names[j]}] after ${names[k]}: ${dp[i][k]} + ${dp[k + 1][j]} + ${p[i]}×${p[k + 1]}×${p[j + 1]} = ${cost}, not better than ${best}.`,
          line: better ? 6 : 5,
          grid: grid(
            {
              [`${i},${j}`]: better ? 'swap' : 'active',
              [`${i},${k}`]: 'compare',
              [`${k + 1},${j}`]: 'compare',
            },
            [
              { from: [i, k], to: [i, j] },
              { from: [k + 1, j], to: [i, j] },
            ],
          ),
          arrays: [
            chainLayer([
              { from: i, to: k, tone: 'compare', label: 'left' },
              { from: k + 1, to: j, tone: 'frontier', label: 'right' },
            ]),
          ],
          vars: { len, i, j, k, cost, best },
        })
      }
      rec({
        note: `Interval [${names[i]}..${names[j]}] is settled at minimum cost ${best} by splitting after ${names[bestK]}.`,
        line: 7,
        grid: grid({ [`${i},${j}`]: 'done' }),
        arrays: [chainLayer([{ from: i, to: j, tone: 'done' }])],
        vars: { len, i, j, best, split: names[bestK] },
      })
    }
  }

  const expr = buildExpr(0, n - 1)
  const pathTones: Record<string, Tone> = {}
  const markOptimal = (i: number, j: number) => {
    pathTones[`${i},${j}`] = i === 0 && j === n - 1 ? 'found' : 'done'
    if (i === j) return
    const k = split[i][j]
    markOptimal(i, k)
    markOptimal(k + 1, j)
  }
  markOptimal(0, n - 1)

  rec({
    note: `The answer is dp[0][${n - 1}] = ${dp[0][n - 1]} scalar multiplications using parenthesisation ${expr}.`,
    line: 9,
    grid: grid(pathTones),
    arrays: [chainLayer([{ from: 0, to: n - 1, tone: 'found', label: expr }])],
    vars: { answer: dp[0][n - 1]!, order: expr },
  })

  return {
    input: `4 matrices with dimensions ${dims.join(', ')}`,
    pseudo: [
      'for i ← 0..n−1: dp[i][i] ← 0',
      'for len ← 2..n:',
      '  for i ← 0..n−len:',
      '    j ← i + len − 1; dp[i][j] ← ∞',
      '    for k ← i..j−1:',
      '      cost ← dp[i][k] + dp[k+1][j] + p[i]·p[k+1]·p[j+1]',
      '      if cost < dp[i][j]: dp[i][j] ← cost; split[i][j] ← k',
      '    // interval [i, j] complete',
      '',
      'return dp[0][n−1]',
    ],
    frames,
  }
}
