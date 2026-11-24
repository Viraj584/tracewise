import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const weights = [3, 2, 2, 4, 1, 4]
  const maxDays = 3
  const minCap = Math.max(...weights)
  const maxCap = weights.reduce((a, b) => a + b, 0)
  const caps = Array.from({ length: maxCap - minCap + 1 }, (_, i) => minCap + i)
  const idx = (c: number) => c - minCap
  const { frames, rec } = recorder()

  const capTones = (lo: number, hi: number, extra: Record<number, Tone> = {}): Record<number, Tone> => {
    const t: Record<number, Tone> = {}
    for (let i = 0; i < caps.length; i++) {
      if (caps[i] < lo || caps[i] > hi) t[i] = 'muted'
    }
    return { ...t, ...extra }
  }

  const packDays = (cap: number) => {
    const groups: { from: number; to: number; load: number }[] = []
    let start = 0
    let load = 0
    for (let i = 0; i < weights.length; i++) {
      if (load + weights[i] > cap) {
        groups.push({ from: start, to: i - 1, load })
        start = i
        load = weights[i]
      } else {
        load += weights[i]
      }
    }
    groups.push({ from: start, to: weights.length - 1, load })
    return groups
  }

  let lo = minCap
  let hi = maxCap

  rec({
    note: `Find the smallest ship capacity that delivers all packages in at most ${maxDays} days. Capacity must be between max weight (${lo}) and total weight (${hi}).`,
    line: 0,
    arrays: [
      { label: 'weights', values: weights },
      { label: 'capacity', values: caps, pointers: { lo: idx(lo), hi: idx(hi) }, indexLabels: caps },
    ],
    vars: { lo, hi, maxDays },
  })

  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    rec({
      note: `Test midpoint capacity ${mid}: greedily pack packages left to right and count how many days it takes.`,
      line: 2,
      arrays: [
        { label: 'weights', values: weights },
        { label: 'capacity', values: caps, tones: capTones(lo, hi, { [idx(mid)]: 'compare' }), pointers: { lo: idx(lo), mid: idx(mid), hi: idx(hi) }, indexLabels: caps },
      ],
      vars: { lo, hi, mid, maxDays },
    })

    const groups = packDays(mid)
    const days = groups.length
    const ok = days <= maxDays
    const ranges = groups.map((g, k) => ({
      from: g.from,
      to: g.to,
      tone: (k >= maxDays ? 'swap' : ok ? 'visited' : 'frontier') as Tone,
      label: `d${k + 1}:${g.load}`,
    }))

    if (ok) {
      rec({
        note: `Capacity ${mid} packs the cargo in ${days} days (≤ ${maxDays}), so ${mid} is feasible and larger capacities are redundant. Set hi = ${mid}.`,
        line: 4,
        arrays: [
          { label: 'weights', values: weights, ranges },
          { label: 'capacity', values: caps, tones: capTones(lo, mid, { [idx(mid)]: 'frontier' }), pointers: { lo: idx(lo), hi: idx(mid) }, indexLabels: caps },
        ],
        vars: { lo, hi: mid, mid, days, feasible: true },
      })
      hi = mid
    } else {
      rec({
        note: `Capacity ${mid} needs ${days} days (> ${maxDays}), so anything ≤ ${mid} fails too. Raise lo to ${mid + 1}.`,
        line: 6,
        arrays: [
          { label: 'weights', values: weights, ranges },
          { label: 'capacity', values: caps, tones: capTones(mid + 1, hi), pointers: { lo: idx(mid + 1), hi: idx(hi) }, indexLabels: caps },
        ],
        vars: { lo: mid + 1, hi, mid, days, feasible: false },
      })
      lo = mid + 1
    }
  }

  const finalGroups = packDays(lo)
  rec({
    note: `Search converged at capacity ${lo}: the minimum answer that ships all packages in ${finalGroups.length} days.`,
    line: 8,
    arrays: [
      {
        label: 'weights',
        values: weights,
        ranges: finalGroups.map((g, k) => ({ from: g.from, to: g.to, tone: 'done' as Tone, label: `d${k + 1}:${g.load}` })),
      },
      { label: 'capacity', values: caps, tones: capTones(lo, lo, { [idx(lo)]: 'found' }), pointers: { ans: idx(lo) }, indexLabels: caps },
    ],
    vars: { answer: lo, days: finalGroups.length },
  })

  return {
    input: `Packages [${weights.join(', ')}], limit ${maxDays} days (search space ${minCap}..${maxCap})`,
    pseudo: [
      'lo ← max(weights), hi ← sum(weights)',
      'while lo < hi:',
      '  mid ← lo + (hi − lo) / 2',
      '  if daysNeeded(mid) ≤ D:',
      '    hi ← mid',
      '  else:',
      '    lo ← mid + 1',
      '',
      'return lo',
    ],
    frames,
  }
}
