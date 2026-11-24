import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const s = 'abaababa'
  const n = s.length
  const z: (number | null)[] = Array(n).fill(null)
  z[0] = 0
  let l = 0
  let r = 0

  const { frames, rec } = recorder()

  const layers = (
    sTones: Record<number, Tone> = {},
    sPtrs?: Record<string, number>,
    zTones: Record<number, Tone> = {},
    zPtrs?: Record<string, number>,
  ): ArrayLayer[] => {
    const zBox = r > 0 ? [{ from: l, to: r, tone: 'frontier' as Tone, label: 'Z-box [l, r]' }] : undefined
    const settled: Record<number, Tone> = {}
    for (let k = 0; k < n; k++) if (z[k] !== null) settled[k] = 'visited'
    return [
      { label: 's', values: [...s], tones: sTones, pointers: sPtrs, ranges: zBox },
      { label: 'z', values: [...z], tones: { ...settled, ...zTones }, pointers: zPtrs },
    ]
  }

  rec({
    note: `Compute z[i]: the longest substring starting at i that matches a prefix of "${s}". Start with z[0] = 0 and empty Z-box [l, r] = [0, 0].`,
    line: 0,
    arrays: layers({}, { l, r }, { 0: 'done' }),
    vars: { l, r },
  })

  for (let i = 1; i < n; i++) {
    let cur = 0
    if (i <= r) {
      const mirror = i - l
      const bound = r - i + 1
      cur = Math.min(bound, z[mirror]!)
      z[i] = cur
      rec({
        note: `i = ${i} is inside Z-box [${l}, ${r}]. Mirror index i − l = ${mirror} gives z[${mirror}] = ${z[mirror]}; cap by remaining box length ${bound} → start z[${i}] = ${cur}.`,
        line: 3,
        arrays: layers(
          { [i]: 'active', [mirror]: 'compare' },
          { i, l, r },
          { [mirror]: 'compare', [i]: 'swap' },
          { 'i-l': mirror, i },
        ),
        vars: { i, l, r, 'i-l': mirror, 'z[i-l]': z[mirror]!, 'r-i+1': bound, 'z[i]': cur },
      })
    } else {
      z[i] = 0
      rec({
        note: `i = ${i} lies past r = ${r}, outside the Z-box. Start matching from z[${i}] = 0.`,
        line: 2,
        arrays: layers({ [i]: 'active' }, { i, ...(r > 0 ? { l, r } : {}) }, { [i]: 'active' }, { i }),
        vars: { i, l, r, 'z[i]': 0 },
      })
    }

    let extended = 0
    while (i + cur < n && s[cur] === s[i + cur]) {
      const matchPrefix = cur
      const matchPos = i + cur
      cur++
      extended++
      z[i] = cur
      rec({
        note: `Compare s[${matchPrefix}] = '${s[matchPrefix]}' with s[${matchPos}] = '${s[matchPos]}': match! Extend z[${i}] to ${cur}.`,
        line: 5,
        arrays: layers(
          { [matchPrefix]: 'compare', [matchPos]: 'compare', [i]: 'active' },
          { i, ...(r > 0 ? { l, r } : {}) },
          { [i]: 'swap' },
          { i },
        ),
        vars: { i, l, r, 'z[i]': cur, matched: s.slice(0, cur) },
      })
    }

    if (extended === 0 && i + cur < n) {
      rec({
        note: `s[${cur}] = '${s[cur]}' ≠ s[${i + cur}] = '${s[i + cur]}', so extension stops immediately with z[${i}] = ${cur}.`,
        line: 4,
        arrays: layers(
          { [cur]: 'muted', [i + cur]: 'muted', [i]: 'visited' },
          { i, ...(r > 0 ? { l, r } : {}) },
          { [i]: 'done' },
          { i },
        ),
        vars: { i, l, r, 'z[i]': cur },
      })
    }

    if (i + cur - 1 > r) {
      l = i
      r = i + cur - 1
      rec({
        note: `Match [${i}, ${r}] reaches past the old right edge, so shift the Z-box to [${l}, ${r}].`,
        line: 7,
        arrays: layers(
          Object.fromEntries(Array.from({ length: cur }, (_, k) => [i + k, 'frontier' as Tone])),
          { l, r },
          { [i]: 'done' },
          { i },
        ),
        vars: { i, l, r, 'z[i]': cur },
      })
    }
  }

  rec({
    note: `All Z-values computed: z = [${z.join(', ')}]. Every index was extended at most once past r, giving O(n) total time.`,
    line: 8,
    arrays: layers(
      Object.fromEntries([...s].map((_, k) => [k, 'visited' as Tone])),
      undefined,
      Object.fromEntries(z.map((_, k) => [k, (z[k]! >= 3 ? 'found' : 'done') as Tone])),
    ),
    vars: { z: `[${z.join(', ')}]`, maxZ: Math.max(...(z as number[])) },
  })

  return {
    input: `s = "${s}" (length ${n})`,
    pseudo: [
      'z[0] ← 0; l ← 0; r ← 0',
      'for i ← 1 to n − 1:',
      '  if i ≤ r:',
      '    z[i] ← min(r − i + 1, z[i − l])',
      '  while i + z[i] < n and s[z[i]] = s[i + z[i]]:',
      '    z[i] ← z[i] + 1',
      '  if i + z[i] − 1 > r:',
      '    l ← i; r ← i + z[i] − 1',
      'return z',
    ],
    frames,
  }
}
