import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const a = input?.array?.length ? [...input.array] : [2, 3, 1, 4, 3, 2, 6, 5]
  const target = input?.target !== undefined ? input.target : 11
  const { frames, rec } = recorder()

  let l = 0
  let sum = 0
  let bestLen = Infinity
  let bestL = -1
  let bestR = -1

  const layer = (r: number, tones: Record<number, Tone> = {}, winTone: Tone = 'frontier') => {
    const ranges: { from: number; to: number; tone: Tone; label?: string }[] = []
    if (l <= r && r >= 0) ranges.push({ from: l, to: r, tone: winTone, label: `sum=${sum}` })
    const pointers: Record<string, number> = r >= 0 ? { l, r } : { l }
    return {
      label: 'a',
      values: a,
      tones,
      pointers,
      ranges,
    }
  }

  rec({
    note: `Find the shortest contiguous subarray with sum ≥ ${target}. Expand the right edge to reach ${target}, then shrink the left edge while valid.`,
    line: 0,
    arrays: [{ label: 'a', values: a, pointers: { l: 0 } }],
    vars: { l: 0, sum: 0, target, best: '∞' },
  })

  for (let r = 0; r < a.length; r++) {
    sum += a[r]
    rec({
      note: `Expand right to index ${r}: include a[${r}] = ${a[r]}, bringing the window sum to ${sum}.`,
      line: 2,
      arrays: [layer(r, { [r]: 'active' }, sum >= target ? 'found' : 'frontier')],
      vars: { l, r, sum, target, best: bestLen === Infinity ? '∞' : bestLen },
    })

    while (sum >= target) {
      const len = r - l + 1
      const improved = len < bestLen
      if (improved) {
        bestLen = len
        bestL = l
        bestR = r
      }
      rec({
        note: improved
          ? `Window [${l}..${r}] sums to ${sum} ≥ ${target} with length ${len} — new shortest! Try shrinking from the left.`
          : `Window [${l}..${r}] sums to ${sum} ≥ ${target} (length ${len}, not shorter than ${bestLen}). Shrink from the left.`,
        line: 4,
        arrays: [layer(r, { [l]: 'compare' }, improved ? 'found' : 'visited')],
        vars: { l, r, sum, len, best: bestLen },
      })
      const removed = a[l]
      sum -= removed
      l++
      rec({
        note: `Drop a[${l - 1}] = ${removed} from the left; window sum drops to ${sum} and l moves to ${l}.`,
        line: 6,
        arrays: [layer(r, { [l - 1]: 'muted' }, sum >= target ? 'visited' : 'frontier')],
        vars: { l, r, sum, target, best: bestLen },
      })
    }
  }

  const finalTones: Record<number, Tone> = {}
  for (let i = 0; i < a.length; i++) {
    finalTones[i] = i >= bestL && i <= bestR ? 'found' : 'muted'
  }
  rec({
    note: `Finished scanning: the shortest subarray with sum ≥ ${target} is [${bestL}..${bestR}] = [${a.slice(bestL, bestR + 1).join(', ')}], length ${bestLen}.`,
    line: 8,
    arrays: [
      {
        label: 'a',
        values: a,
        tones: finalTones,
        ranges: bestL >= 0 ? [{ from: bestL, to: bestR, tone: 'found', label: `len=${bestLen}` }] : [],
      },
    ],
    vars: { answer: bestLen, range: `[${bestL}..${bestR}]` },
  })

  return {
    input: `Array [${a.join(', ')}], target sum ≥ ${target}`,
    pseudo: [
      'l ← 0, sum ← 0, best ← ∞',
      'for r ← 0 to n − 1:',
      '  sum ← sum + a[r]',
      '  while sum ≥ target:',
      '    best ← min(best, r − l + 1)',
      '    sum ← sum − a[l]',
      '    l ← l + 1',
      '',
      'return best',
    ],
    frames,
  }
}
