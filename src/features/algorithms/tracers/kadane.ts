import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const a = input?.array?.length ? [...input.array] : [-2, 1, -3, 4, -1, 2, 1, -5, 4]
  const n = a.length
  const dp: (number | null)[] = Array(n).fill(null)
  const { frames, rec } = recorder()

  let cur = a[0]
  let curStart = 0
  let best = a[0]
  let bestL = 0
  let bestR = 0
  dp[0] = a[0]

  const buildArrays = (
    i: number,
    aTone: Record<number, Tone> = {},
    dpTone: Record<number, Tone> = {},
    finished = false,
  ): ArrayLayer[] => {
    // While comparing a[i], cur still describes the subarray ending at i − 1.
    const curEnd = dp[i] === null ? i - 1 : i
    const baseATones: Record<number, Tone> = {}
    if (finished) {
      for (let k = 0; k < n; k++) baseATones[k] = k >= bestL && k <= bestR ? 'found' : 'muted'
    } else {
      for (let k = curStart; k <= curEnd; k++) baseATones[k] = 'visited'
    }
    Object.assign(baseATones, aTone)

    const baseDpTones: Record<number, Tone> = {}
    for (let k = 0; k < n; k++) {
      if (dp[k] !== null) baseDpTones[k] = finished ? (k === bestR ? 'found' : 'done') : 'visited'
    }
    Object.assign(baseDpTones, dpTone)

    return [
      {
        label: 'a',
        values: a,
        tones: baseATones,
        pointers: finished ? { L: bestL, R: bestR } : { i },
        ranges: finished
          ? [{ from: bestL, to: bestR, tone: 'found' as Tone, label: `best = ${best}` }]
          : [{ from: curStart, to: curEnd, tone: 'active' as Tone, label: `cur = ${cur}` }],
      },
      {
        label: 'dp[i]',
        values: dp.map((v) => (v === null ? '—' : v)),
        tones: baseDpTones,
        pointers: finished ? { best: bestR } : { i },
      },
    ]
  }

  rec({
    note: `Initialize cur = best = a[0] = ${a[0]}. At each index i, dp[i] holds the largest subarray sum ending at i.`,
    line: 0,
    arrays: buildArrays(0, { 0: 'active' }, { 0: 'swap' }),
    vars: { i: 0, cur, best, bestRange: `[${bestL}..${bestR}]` },
  })

  for (let i = 1; i < n; i++) {
    const extend = cur + a[i]
    const restart = a[i]
    const shouldRestart = restart > extend
    rec({
      note: `At index ${i} (value ${a[i]}): extending gives ${cur} + ${a[i]} = ${extend}, while starting fresh gives ${restart}.`,
      line: 2,
      arrays: buildArrays(i, { [i]: 'compare' }, { [i - 1]: 'compare' }),
      vars: { i, 'a[i]': a[i], extend, restart, best },
    })

    if (shouldRestart) {
      cur = restart
      curStart = i
    } else {
      cur = extend
    }
    dp[i] = cur

    const improved = cur > best
    if (improved) {
      best = cur
      bestL = curStart
      bestR = i
    }

    rec({
      note: shouldRestart
        ? `Because ${restart} > ${extend}, drop the negative prefix and restart at index ${i} (cur = ${cur})${improved ? `, setting a new best = ${best}` : ''}.`
        : `Because ${extend} ≥ ${restart}, extend the subarray [${curStart}..${i}] (cur = ${cur})${improved ? `, beating the old best to reach ${best}` : `, keeping best = ${best}`}.`,
      line: improved ? 4 : 3,
      arrays: buildArrays(
        i,
        { [i]: improved ? 'found' : 'swap' },
        { [i]: improved ? 'found' : 'swap' },
      ),
      vars: { i, cur, best, curRange: `[${curStart}..${i}]`, bestRange: `[${bestL}..${bestR}]` },
    })
  }

  rec({
    note: `Done: the maximum subarray is a[${bestL}..${bestR}] = [${a.slice(bestL, bestR + 1).join(', ')}] with final total sum ${best}.`,
    line: 6,
    arrays: buildArrays(n - 1, {}, {}, true),
    vars: { best, range: `[${bestL}..${bestR}]` },
  })

  return {
    input: `Array of ${n} integers: [${a.join(', ')}]`,
    pseudo: [
      'cur ← a[0]; best ← a[0]',
      'for i ← 1 to n − 1:',
      '  // extend previous subarray or restart at a[i]',
      '  cur ← max(a[i], cur + a[i])',
      '  if cur > best: best ← cur',
      '',
      'return best',
    ],
    frames,
  }
}
