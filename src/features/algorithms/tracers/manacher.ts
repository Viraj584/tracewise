import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const s = 'abbaba'
  const t = '#' + [...s].join('#') + '#'
  const n = t.length
  const p: (number | null)[] = Array(n).fill(null)
  let c = 0
  let r = 0

  const { frames, rec } = recorder()

  const layers = (
    tTones: Record<number, Tone> = {},
    tPtrs?: Record<string, number>,
    pTones: Record<number, Tone> = {},
    pPtrs?: Record<string, number>,
  ): ArrayLayer[] => {
    const settled: Record<number, Tone> = {}
    for (let k = 0; k < n; k++) if (p[k] !== null) settled[k] = 'visited'
    const box = r > 0 ? [{ from: 2 * c - r, to: r, tone: 'frontier' as Tone, label: 'palindrome [2c−r, r]' }] : undefined
    return [
      { label: 't', values: [...t], tones: tTones, pointers: tPtrs, ranges: box },
      { label: 'p', values: [...p], tones: { ...settled, ...pTones }, pointers: pPtrs },
    ]
  }

  rec({
    note: `Insert '#' between every character of "${s}" → "${t}" so both even and odd palindromes have a single center. Radius p[i] equals the palindrome length in s.`,
    line: 0,
    arrays: layers({}, { c, r }),
    vars: { s, c, r },
  })

  for (let i = 0; i < n; i++) {
    let rad = 0
    if (i < r) {
      const mirror = 2 * c - i
      const bound = r - i
      rad = Math.min(bound, p[mirror]!)
      p[i] = rad
      rec({
        note: `i = ${i} is inside [${2 * c - r}, ${r}] around c = ${c}. Mirror 2c − i = ${mirror} has p[${mirror}] = ${p[mirror]}; cap by r − i = ${bound} → start p[${i}] = ${rad}.`,
        line: 3,
        arrays: layers(
          { [i]: 'active', [mirror]: 'compare', [c]: 'frontier' },
          { mirror, c, i, r },
          { [mirror]: 'compare', [i]: 'swap' },
          { mirror, i },
        ),
        vars: { i, c, r, mirror, 'p[mirror]': p[mirror]!, 'r-i': bound, 'p[i]': rad },
      })
    } else {
      p[i] = 0
    }

    const startRad = rad
    while (i - rad - 1 >= 0 && i + rad + 1 < n && t[i - rad - 1] === t[i + rad + 1]) {
      rad++
    }
    p[i] = rad

    if (rad > startRad) {
      const spanTones: Record<number, Tone> = { [i]: 'active' }
      for (let d = 1; d <= rad; d++) {
        spanTones[i - d] = d > startRad ? 'compare' : 'visited'
        spanTones[i + d] = d > startRad ? 'compare' : 'visited'
      }
      const pal = t.slice(i - rad, i + rad + 1).replaceAll('#', '')
      rec({
        note: `Expand around i = ${i} ('${t[i]}') from radius ${startRad} to ${rad}, matching palindrome "${pal}" across [${i - rad}, ${i + rad}].`,
        line: 5,
        arrays: layers(spanTones, { i, ...(r > 0 ? { c, r } : {}) }, { [i]: 'swap' }, { i }),
        vars: { i, 'p[i]': rad, palindrome: pal || '∅', c, r },
      })
    } else if (i >= r) {
      rec({
        note: `At i = ${i} ('${t[i]}'), neighbors do not match, so p[${i}] stays 0.`,
        line: 4,
        arrays: layers({ [i]: 'muted' }, { i }, { [i]: 'done' }, { i }),
        vars: { i, 'p[i]': 0, c, r },
      })
    }

    if (i + rad > r) {
      c = i
      r = i + rad
      rec({
        note: `Right edge ${r} extends past the previous boundary, so update the rightmost palindrome to center c = ${c}, right r = ${r}.`,
        line: 7,
        arrays: layers(
          Object.fromEntries(Array.from({ length: 2 * rad + 1 }, (_, k) => [i - rad + k, 'frontier' as Tone])),
          { c, r },
          { [i]: 'done' },
          { i },
        ),
        vars: { i, c, r, 'p[i]': rad },
      })
    }
  }

  let bestI = 0
  for (let i = 1; i < n; i++) {
    if (p[i]! > p[bestI]!) bestI = i
  }
  const bestRad = p[bestI]!
  const bestPal = t.slice(bestI - bestRad, bestI + bestRad + 1).replaceAll('#', '')
  const bestTones: Record<number, Tone> = {}
  for (let k = bestI - bestRad; k <= bestI + bestRad; k++) bestTones[k] = 'found'

  rec({
    note: `Done: the largest radius is p[${bestI}] = ${bestRad}, giving the longest palindromic substring "${bestPal}" (length ${bestRad}) in O(n) time.`,
    line: 8,
    arrays: [
      { label: 't', values: [...t], tones: bestTones, pointers: { best: bestI } },
      { label: 'p', values: [...p], tones: { ...Object.fromEntries(p.map((_, k) => [k, 'done' as Tone])), [bestI]: 'found' }, pointers: { best: bestI } },
    ],
    vars: { longest: bestPal, length: bestRad, center: bestI },
  })

  return {
    input: `s = "${s}" → transformed t = "${t}"`,
    pseudo: [
      't ← "#" + join(s, "#") + "#"; c ← 0; r ← 0',
      'for i ← 0 to len(t) − 1:',
      '  if i < r:',
      '    p[i] ← min(r − i, p[2c − i])',
      '  while t[i − p[i] − 1] = t[i + p[i] + 1]:',
      '    p[i] ← p[i] + 1',
      '  if i + p[i] > r:',
      '    c ← i; r ← i + p[i]',
      'return longest palindrome from max(p)',
    ],
    frames,
  }
}
