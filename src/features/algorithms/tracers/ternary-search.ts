import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const a = [3, 8, 15, 24, 31, 37, 42, 39, 33, 25, 16, 7]
  const { frames, rec } = recorder()

  const muted = (lo: number, hi: number, extra: Record<number, Tone> = {}): Record<number, Tone> => {
    const t: Record<number, Tone> = {}
    for (let i = 0; i < a.length; i++) {
      if (i < lo || i > hi) t[i] = 'muted'
    }
    return { ...t, ...extra }
  }

  let lo = 0
  let hi = a.length - 1

  rec({
    note: 'The values rise to a single peak and then fall (unimodal). Split [lo, hi] into thirds at m1 and m2 to discard one third each step.',
    line: 0,
    arrays: [{ label: 'a', values: a, bars: true, pointers: { lo, hi } }],
    vars: { lo, hi },
  })

  while (hi - lo >= 3) {
    const third = Math.floor((hi - lo) / 3)
    const m1 = lo + third
    const m2 = hi - third
    rec({
      note: `Place two probes inside [${lo}, ${hi}]: m1 = ${m1} (value ${a[m1]}) and m2 = ${m2} (value ${a[m2]}).`,
      line: 2,
      arrays: [{ label: 'a', values: a, bars: true, tones: muted(lo, hi, { [m1]: 'compare', [m2]: 'compare' }), pointers: { lo, m1, m2, hi } }],
      vars: { lo, hi, m1, m2, 'a[m1]': a[m1], 'a[m2]': a[m2] },
    })

    if (a[m1] < a[m2]) {
      rec({
        note: `a[${m1}] = ${a[m1]} < a[${m2}] = ${a[m2]}, so the curve is still rising at m1 and the peak cannot lie in [${lo}..${m1}]. Set lo = ${m1 + 1}.`,
        line: 4,
        arrays: [{ label: 'a', values: a, bars: true, tones: muted(m1 + 1, hi), pointers: { lo: m1 + 1, hi } }],
        vars: { lo: m1 + 1, hi, m1, m2 },
      })
      lo = m1 + 1
    } else {
      rec({
        note: `a[${m1}] = ${a[m1]} ≥ a[${m2}] = ${a[m2]}, so the curve is already falling by m2 and the peak cannot lie in [${m2}..${hi}]. Set hi = ${m2 - 1}.`,
        line: 6,
        arrays: [{ label: 'a', values: a, bars: true, tones: muted(lo, m2 - 1), pointers: { lo, hi: m2 - 1 } }],
        vars: { lo, hi: m2 - 1, m1, m2 },
      })
      hi = m2 - 1
    }
  }

  let best = lo
  rec({
    note: `Only ${hi - lo + 1} indices remain in [${lo}, ${hi}]. Scan them directly to pick the exact peak.`,
    line: 7,
    arrays: [{ label: 'a', values: a, bars: true, tones: muted(lo, hi, { [best]: 'active' }), pointers: { lo, hi } }],
    vars: { lo, hi, best, 'a[best]': a[best] },
  })

  for (let i = lo + 1; i <= hi; i++) {
    const better = a[i] > a[best]
    rec({
      note: better
        ? `a[${i}] = ${a[i]} > a[${best}] = ${a[best]}, so update best to index ${i}.`
        : `a[${i}] = ${a[i]} ≤ a[${best}] = ${a[best]}, so keep best at index ${best}.`,
      line: 8,
      arrays: [{ label: 'a', values: a, bars: true, tones: muted(lo, hi, { [best]: 'active', [i]: 'compare' }), pointers: { best, i } }],
      vars: { i, best, 'a[best]': a[best] },
    })
    if (better) best = i
  }

  rec({
    note: `Ternary search finished: peak found at index ${best} with maximum value ${a[best]}.`,
    line: 9,
    arrays: [{ label: 'a', values: a, bars: true, tones: muted(best, best, { [best]: 'found' }), pointers: { peak: best } }],
    vars: { peak: best, value: a[best] },
  })

  return {
    input: `Unimodal array of ${a.length} numbers`,
    pseudo: [
      'lo ← 0, hi ← n − 1',
      'while hi − lo ≥ 3:',
      '  m1 ← lo + (hi − lo) / 3; m2 ← hi − (hi − lo) / 3',
      '  if a[m1] < a[m2]:',
      '    lo ← m1 + 1',
      '  else:',
      '    hi ← m2 − 1',
      'best ← lo',
      'for i ← lo + 1 to hi: if a[i] > a[best]: best ← i',
      'return best',
    ],
    frames,
  }
}
