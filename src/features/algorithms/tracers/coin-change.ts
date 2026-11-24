import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const coins = [1, 3, 4]
  const target = 6
  const dp: number[] = Array(target + 1).fill(Infinity)
  const choice: (number | null)[] = Array(target + 1).fill(null)
  dp[0] = 0

  const { frames, rec } = recorder()
  const fmt = (v: number) => (v === Infinity ? '∞' : v)

  const buildArrays = (
    a?: number,
    coinIdx?: number,
    prev?: number,
    aTone: Tone = 'active',
    pathSet?: Set<number>,
  ) => {
    const dpTones: Record<number, Tone> = {}
    for (let i = 0; i <= target; i++) {
      if (pathSet) dpTones[i] = pathSet.has(i) ? 'found' : 'visited'
      else if (dp[i] < Infinity) dpTones[i] = 'visited'
      else dpTones[i] = 'muted'
    }
    if (prev !== undefined) dpTones[prev] = 'compare'
    if (a !== undefined) dpTones[a] = aTone

    const ptrs: Record<string, number> = {}
    if (prev !== undefined) ptrs['a−c'] = prev
    if (a !== undefined) ptrs.a = a

    return [
      {
        label: 'coins',
        values: coins,
        tones: coinIdx !== undefined ? { [coinIdx]: 'compare' as Tone } : {},
      },
      {
        label: 'dp',
        values: dp.map(fmt),
        tones: dpTones,
        pointers: Object.keys(ptrs).length ? ptrs : undefined,
      },
      {
        label: 'pick',
        values: choice.map((c) => (c === null ? '—' : c)),
        tones: pathSet
          ? Object.fromEntries(Array.from({ length: target + 1 }, (_, i) => [i, (pathSet.has(i) && i > 0 ? 'found' : 'muted') as Tone]))
          : a !== undefined && aTone === 'swap'
            ? { [a]: 'swap' as Tone }
            : {},
      },
    ]
  }

  rec({
    note: `Find the fewest coins from [${coins.join(', ')}] that sum to ${target}. Set dp[0] = 0 (zero coins make 0) and dp[1..${target}] = ∞.`,
    line: 0,
    arrays: buildArrays(0, undefined, undefined, 'done'),
    vars: { target, coins: coins.join(',') },
  })

  for (let a = 1; a <= target; a++) {
    for (let ci = 0; ci < coins.length; ci++) {
      const c = coins[ci]
      if (c > a) continue
      const prev = a - c
      const cand = dp[prev] + 1
      if (cand < dp[a]) {
        const old = dp[a]
        dp[a] = cand
        choice[a] = c
        rec({
          note: `Amount ${a} with coin ${c}: dp[${prev}] + 1 = ${cand} beats ${fmt(old)}, so set dp[${a}] = ${cand} and record coin ${c}.`,
          line: 5,
          arrays: buildArrays(a, ci, prev, 'swap'),
          vars: { a, coin: c, 'dp[a-c]': dp[prev], 'dp[a]': dp[a] },
        })
      } else {
        rec({
          note: `Amount ${a} with coin ${c}: dp[${prev}] + 1 = ${cand} does not improve dp[${a}] = ${dp[a]}${a === 6 && c === 4 ? ' (greedy would pick 4+1+1 = 3 coins)' : ''}.`,
          line: 4,
          arrays: buildArrays(a, ci, prev, 'active'),
          vars: { a, coin: c, cand, 'dp[a]': dp[a] },
        })
      }
    }
  }

  const used: number[] = []
  const pathSet = new Set<number>([target])
  let rem = target
  while (rem > 0 && choice[rem] !== null) {
    const c = choice[rem]!
    used.push(c)
    rem -= c
    pathSet.add(rem)
  }

  rec({
    note: `Done: dp[${target}] = ${dp[target]} coins. Walking back via pick[] recovers [${used.join(' + ')}] = ${target}, beating greedy's 3-coin answer (4 + 1 + 1).`,
    line: 7,
    arrays: buildArrays(undefined, undefined, undefined, 'done', pathSet),
    vars: { answer: dp[target], coinsUsed: used.join('+') },
  })

  return {
    input: `Coins [${coins.join(', ')}], target amount ${target} (greedy fails)`,
    pseudo: [
      'dp[0] ← 0; dp[1..target] ← ∞',
      'for a ← 1 to target:',
      '  for c in coins:',
      '    if c ≤ a:',
      '      if dp[a − c] + 1 < dp[a]:',
      '        dp[a] ← dp[a − c] + 1; pick[a] ← c',
      '',
      'return dp[target]  (walk back pick[])',
    ],
    frames,
  }
}
