import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const text = 'ABABABCB'
  const pattern = 'ABABC'
  const n = text.length
  const m = pattern.length
  const lps: (number | null)[] = Array(m).fill(null)
  lps[0] = 0

  const { frames, rec } = recorder()
  const matches: number[] = []

  const buildLayers = (
    textTones: Record<number, Tone> = {},
    textPtrs?: Record<string, number>,
    patTones: Record<number, Tone> = {},
    patPtrs?: Record<string, number>,
    lpsTones: Record<number, Tone> = {},
    lpsPtrs?: Record<string, number>,
  ): ArrayLayer[] => {
    const foundTones: Record<number, Tone> = {}
    for (const start of matches) {
      for (let k = 0; k < m; k++) foundTones[start + k] = 'found'
    }
    return [
      { label: 'text', values: [...text], tones: { ...foundTones, ...textTones }, pointers: textPtrs },
      { label: 'pattern', values: [...pattern], tones: patTones, pointers: patPtrs },
      { label: 'lps', values: [...lps], tones: lpsTones, pointers: lpsPtrs },
    ]
  }

  rec({
    note: `Phase 1: compute the prefix table lps for "${pattern}". lps[k] is the longest proper prefix of pattern[0..k] that is also a suffix; lps[0] = 0.`,
    line: 0,
    arrays: buildLayers({}, undefined, { 0: 'visited' }, { len: 0 }, { 0: 'done' }),
    vars: { phase: 'build lps', len: 0 },
  })

  // Phase 1: build LPS
  let len = 0
  let p = 1
  while (p < m) {
    if (pattern[p] === pattern[len]) {
      len++
      lps[p] = len
      rec({
        note: `pattern[${p}] = '${pattern[p]}' matches pattern[${len - 1}], so extend the matching prefix to length ${len} and set lps[${p}] = ${len}.`,
        line: 3,
        arrays: buildLayers({}, undefined, { [len - 1]: 'compare', [p]: 'compare' }, { len: len - 1, i: p }, { [p]: 'swap' }, { i: p }),
        vars: { phase: 'build lps', i: p, len },
      })
      p++
    } else if (len > 0) {
      const prevLen = len
      len = lps[len - 1]!
      rec({
        note: `pattern[${p}] = '${pattern[p]}' ≠ pattern[${prevLen}] = '${pattern[prevLen]}'. Fall back len to lps[${prevLen - 1}] = ${len} without moving i.`,
        line: 5,
        arrays: buildLayers({}, undefined, { [prevLen]: 'swap', [p]: 'active' }, { len, i: p }, { [prevLen - 1]: 'compare' }),
        vars: { phase: 'build lps', i: p, prevLen, len },
      })
    } else {
      lps[p] = 0
      rec({
        note: `pattern[${p}] = '${pattern[p]}' ≠ pattern[0] = '${pattern[0]}' and len is 0, so lps[${p}] = 0 and advance i.`,
        line: 6,
        arrays: buildLayers({}, undefined, { 0: 'compare', [p]: 'muted' }, { len: 0, i: p }, { [p]: 'swap' }, { i: p }),
        vars: { phase: 'build lps', i: p, len: 0 },
      })
      p++
    }
  }

  rec({
    note: `Prefix table lps = [${lps.join(', ')}] is ready. Phase 2: scan text left-to-right; index i never moves backward.`,
    line: 8,
    arrays: buildLayers({}, { i: 0 }, {}, { j: 0 }, Object.fromEntries(lps.map((_, k) => [k, 'done' as Tone]))),
    vars: { phase: 'search', i: 0, j: 0 },
  })

  // Phase 2: search text
  let i = 0
  let j = 0
  while (i < n) {
    const matchedPrefix = (count: number, curI: number): Record<number, Tone> => {
      const t: Record<number, Tone> = {}
      for (let k = curI - count; k < curI; k++) if (k >= 0) t[k] = 'visited'
      return t
    }
    const patMatched = (count: number): Record<number, Tone> => {
      const t: Record<number, Tone> = {}
      for (let k = 0; k < count; k++) t[k] = 'visited'
      return t
    }

    if (text[i] === pattern[j]) {
      const nextJ = j + 1
      if (nextJ === m) {
        const start = i - m + 1
        matches.push(start)
        const fallback = lps[j]!
        rec({
          note: `text[${i}] = pattern[${j}] = '${text[i]}' completes a full match of "${pattern}" at index ${start}! Reset j ← lps[${j}] = ${fallback}.`,
          line: 11,
          arrays: buildLayers(
            Object.fromEntries(Array.from({ length: m }, (_, k) => [start + k, 'found' as Tone])),
            { i },
            Object.fromEntries(Array.from({ length: m }, (_, k) => [k, 'found' as Tone])),
            { j },
            { [j]: 'compare' },
          ),
          vars: { phase: 'search', i, j, matchAt: start, nextJ: fallback },
        })
        j = fallback
        i++
      } else {
        rec({
          note: `text[${i}] = pattern[${j}] = '${text[i]}' matches (${nextJ}/${m} characters matched). Advance both i and j.`,
          line: 10,
          arrays: buildLayers(
            { ...matchedPrefix(j, i), [i]: 'compare' },
            { i },
            { ...patMatched(j), [j]: 'compare' },
            { j },
          ),
          vars: { phase: 'search', i, j, matched: nextJ },
        })
        i++
        j = nextJ
      }
    } else if (j > 0) {
      const nextJ = lps[j - 1]!
      rec({
        note: `Mismatch at text[${i}] = '${text[i]}' ≠ pattern[${j}] = '${pattern[j]}'. Keep i = ${i} and reuse the matched suffix by jumping j ← lps[${j - 1}] = ${nextJ}.`,
        line: 12,
        arrays: buildLayers(
          { ...matchedPrefix(j, i), [i]: 'active' },
          { i },
          { ...patMatched(nextJ), [j]: 'swap' },
          { j },
          { [j - 1]: 'compare' },
          { 'j-1': j - 1 },
        ),
        vars: { phase: 'search', i, prevJ: j, j: nextJ },
      })
      j = nextJ
    } else {
      rec({
        note: `Mismatch at text[${i}] = '${text[i]}' ≠ pattern[0] = '${pattern[0]}' with j = 0, so simply advance i to ${i + 1}.`,
        line: 13,
        arrays: buildLayers({ [i]: 'muted' }, { i }, { 0: 'compare' }, { j: 0 }),
        vars: { phase: 'search', i, j: 0 },
      })
      i++
    }
  }

  rec({
    note: `Search complete: found "${pattern}" at index ${matches.join(', ')} in linear time without ever backtracking i.`,
    line: 13,
    arrays: buildLayers({}, undefined, Object.fromEntries([...pattern].map((_, k) => [k, 'done' as Tone])), undefined, Object.fromEntries(lps.map((_, k) => [k, 'done' as Tone]))),
    vars: { matches: matches.join(', ') },
  })

  return {
    input: `text = "${text}", pattern = "${pattern}"`,
    pseudo: [
      'lps[0] ← 0; len ← 0; i ← 1',
      'while i < m:',
      '  if pattern[i] = pattern[len]:',
      '    len ← len + 1; lps[i] ← len; i ← i + 1',
      '  else if len > 0:',
      '    len ← lps[len − 1]',
      '  else: lps[i] ← 0; i ← i + 1',
      '',
      'i ← 0; j ← 0',
      'while i < n:',
      '  if text[i] = pattern[j]: i ← i + 1; j ← j + 1',
      '    if j = m: record i − m; j ← lps[j − 1]',
      '  else if j > 0: j ← lps[j − 1]',
      '  else: i ← i + 1',
    ],
    frames,
  }
}
