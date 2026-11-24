import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const N = 211
  const digits = String(N).split('').map(Number)
  const target = 4
  const L = digits.length

  // Rows: p0 tight, p1 tight, p1 loose, p2 tight, p2 loose, p3 tight, p3 loose
  const rowIndex = (pos: number, tight: 0 | 1) => (pos === 0 ? 0 : (pos - 1) * 2 + (tight === 1 ? 1 : 2))
  const rowLabels = ['p0 tight', 'p1 tight', 'p1 loose', 'p2 tight', 'p2 loose', 'p3 tight', 'p3 loose']
  const colLabels = Array.from({ length: target + 1 }, (_, s) => `s=${s}`)

  const dp: (number | null)[][] = Array.from({ length: rowLabels.length }, () =>
    Array<number | null>(target + 1).fill(0),
  )
  dp[rowIndex(0, 1)][0] = 1

  const { frames, rec } = recorder()

  const grid = (tones: Record<string, Tone> = {}, arrows: { from: [number, number]; to: [number, number] }[] = []) => {
    const base: Record<string, Tone> = {}
    for (let r = 0; r < dp.length; r++) {
      for (let c = 0; c <= target; c++) {
        base[`${r},${c}`] = dp[r][c] ? 'visited' : 'muted'
      }
    }
    return {
      label: 'dp[pos, tight][sum]',
      cells: dp,
      rowLabels,
      colLabels,
      tones: { ...base, ...tones },
      arrows,
    }
  }

  const numLayer = (pos?: number) => {
    const tones: Record<number, Tone> = pos !== undefined && pos < L ? { [pos]: 'active' } : {}
    const pointers: Record<string, number> = pos !== undefined && pos < L ? { pos } : {}
    return { label: 'N digits', values: digits, tones, pointers }
  }

  rec({
    note: `Count integers in 0..${N} whose digit sum is ${target}. Start at pos 0 with sum 0, tight = true (still bounded by ${N}), count = 1.`,
    line: 0,
    grid: grid({ '0,0': 'active' }),
    arrays: [numLayer(0)],
    vars: { N, target, pos: 0 },
  })

  for (let pos = 0; pos < L; pos++) {
    const bound = digits[pos]
    for (const tight of [1, 0] as const) {
      if (pos === 0 && tight === 0) continue
      const r = rowIndex(pos, tight)
      const limit = tight === 1 ? bound : 9

      for (let sum = 0; sum <= target; sum++) {
        const ways = dp[r][sum]!
        if (ways === 0) continue

        if (tight === 1) {
          // Step digit-by-digit on tight states to highlight how d < bound unlocks loose
          for (let d = 0; d <= limit; d++) {
            const ns = sum + d
            if (ns > target) {
              rec({
                note: `At pos ${pos} (tight, sum ${sum}), digit ${d} would push sum to ${ns} > ${target}, so prune it.`,
                line: 5,
                grid: grid({ [`${r},${sum}`]: 'compare' }),
                arrays: [numLayer(pos)],
                vars: { pos, tight: true, sum, d, limit },
              })
              continue
            }
            const nextTight: 0 | 1 = d === limit ? 1 : 0
            const nr = rowIndex(pos + 1, nextTight)
            dp[nr][ns] = dp[nr][ns]! + ways
            rec({
              note:
                nextTight === 1
                  ? `At pos ${pos} (tight, sum ${sum}), choose d = ${d} (matches bound ${limit}): stay tight and add ${ways} to (p${pos + 1} tight, s=${ns}).`
                  : `At pos ${pos} (tight, sum ${sum}), choose d = ${d} (< bound ${limit}): become loose and add ${ways} to (p${pos + 1} loose, s=${ns}).`,
              line: 6,
              grid: grid(
                { [`${r},${sum}`]: 'compare', [`${nr},${ns}`]: 'swap' },
                [{ from: [r, sum], to: [nr, ns] }],
              ),
              arrays: [numLayer(pos)],
              vars: { pos, tight: true, sum, d, nextTight: nextTight === 1, newSum: ns },
            })
          }
        } else {
          // Loose state: all digits 0..min(9, target - sum) stay loose
          const maxD = Math.min(9, target - sum)
          const nr = rowIndex(pos + 1, 0)
          const tones: Record<string, Tone> = { [`${r},${sum}`]: 'compare' }
          const arrows: { from: [number, number]; to: [number, number] }[] = []
          for (let d = 0; d <= maxD; d++) {
            const ns = sum + d
            dp[nr][ns] = dp[nr][ns]! + ways
            tones[`${nr},${ns}`] = 'swap'
            arrows.push({ from: [r, sum], to: [nr, ns] })
          }
          rec({
            note: `At pos ${pos} (loose, sum ${sum}, ${ways} ways), any digit 0..${maxD} keeps sum ≤ ${target} and stays loose, adding ${ways} to sums ${sum}..${sum + maxD}.`,
            line: 6,
            grid: grid(tones, arrows),
            arrays: [numLayer(pos)],
            vars: { pos, tight: false, sum, ways, digits: `0..${maxD}` },
          })
        }
      }
    }
  }

  const rTight = rowIndex(L, 1)
  const rLoose = rowIndex(L, 0)
  const tightAns = dp[rTight][target]!
  const looseAns = dp[rLoose][target]!
  const total = tightAns + looseAns

  rec({
    note: `All ${L} digits are placed. The final answer is dp[p${L} tight][${target}] + dp[p${L} loose][${target}] = ${tightAns} + ${looseAns} = ${total} numbers.`,
    line: 8,
    grid: grid({ [`${rTight},${target}`]: 'found', [`${rLoose},${target}`]: 'found' }),
    arrays: [numLayer()],
    vars: { tightWays: tightAns, looseWays: looseAns, total },
  })

  return {
    input: `Count integers in 0..${N} with digit sum = ${target}`,
    pseudo: [
      'dp[0][tight=1][sum=0] ← 1',
      'for pos ← 0..len(N)−1:',
      '  for tight in {1, 0}, sum ← 0..target:',
      '    limit ← digits[pos] if tight else 9',
      '    for d ← 0..limit:',
      '      if sum + d > target: continue',
      '      dp[pos+1][tight ∧ (d = limit)][sum+d] += dp[pos][tight][sum]',
      '',
      'return dp[len][1][target] + dp[len][0][target]',
    ],
    frames,
  }
}
