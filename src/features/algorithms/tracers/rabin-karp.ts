import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const text = 'ABACDBCAB'
  const pattern = 'CAB'
  const n = text.length
  const m = pattern.length
  const base = 10
  const mod = 11
  const code = (ch: string) => ch.charCodeAt(0) - 64 // A=1, B=2, C=3, D=4
  const highPow = Math.pow(base, m - 1) % mod

  const { frames, rec } = recorder()
  const winHashes: (number | null)[] = Array(n - m + 1).fill(null)
  const hashTones: Record<number, Tone> = {}
  const matches: number[] = []

  const layers = (
    winStart: number,
    winTone: Tone,
    textExtra: Record<number, Tone> = {},
    patExtra: Record<number, Tone> = {},
    hashExtra: Record<number, Tone> = {},
  ): ArrayLayer[] => {
    const tTones: Record<number, Tone> = {}
    for (const idx of matches) {
      for (let k = 0; k < m; k++) tTones[idx + k] = 'found'
    }
    if (winStart >= 0 && winStart <= n - m) {
      for (let k = 0; k < m; k++) tTones[winStart + k] = winTone
    }
    return [
      {
        label: 'text',
        values: [...text],
        tones: { ...tTones, ...textExtra },
        pointers: winStart >= 0 && winStart <= n - m ? { i: winStart } : undefined,
        ranges: winStart >= 0 && winStart <= n - m ? [{ from: winStart, to: winStart + m - 1, tone: winTone, label: 'window' }] : undefined,
      },
      {
        label: 'pattern',
        values: [...pattern],
        tones: patExtra,
      },
      {
        label: 'hashes',
        values: [...winHashes],
        tones: { ...hashTones, ...hashExtra },
        pointers: winStart >= 0 && winStart <= n - m ? { w: winStart } : undefined,
      },
    ]
  }

  let patHash = 0
  let curHash = 0
  for (let k = 0; k < m; k++) {
    patHash = (patHash * base + code(pattern[k])) % mod
    curHash = (curHash * base + code(text[k])) % mod
  }
  winHashes[0] = curHash

  rec({
    note: `Map A=1..D=4 with base ${base} mod ${mod}. Hash "${pattern}" to ${patHash} and the first window "${text.slice(0, m)}" to ${curHash}.`,
    line: 1,
    arrays: layers(0, 'active', {}, Object.fromEntries([...pattern].map((_, k) => [k, 'compare' as Tone])), { 0: 'swap' }),
    vars: { patHash, winHash: curHash, base, mod, highPow },
  })

  for (let i = 0; i <= n - m; i++) {
    const winStr = text.slice(i, i + m)
    if (curHash !== patHash) {
      hashTones[i] = 'muted'
      rec({
        note: `Window "${winStr}" at index ${i} has hash ${curHash} ≠ ${patHash}, so skip character comparisons.`,
        line: 3,
        arrays: layers(i, 'muted', {}, {}, { [i]: 'compare' }),
        vars: { i, window: winStr, winHash: curHash, patHash },
      })
    } else {
      rec({
        note: `Window "${winStr}" at index ${i} has hash ${curHash} = ${patHash}! Verify characters to rule out a hash collision.`,
        line: 4,
        arrays: layers(i, 'compare', {}, Object.fromEntries([...pattern].map((_, k) => [k, 'compare' as Tone])), { [i]: 'compare' }),
        vars: { i, window: winStr, winHash: curHash, patHash },
      })

      let ok = true
      for (let k = 0; k < m; k++) {
        if (text[i + k] !== pattern[k]) {
          ok = false
          hashTones[i] = 'muted'
          rec({
            note: `Spurious hit at index ${i}: text[${i + k}] = '${text[i + k]}' ≠ pattern[${k}] = '${pattern[k]}' despite matching hashes.`,
            line: 5,
            arrays: layers(i, 'muted', { [i + k]: 'swap' }, { [k]: 'swap' }, { [i]: 'muted' }),
            vars: { i, k, spuriousHit: true },
          })
          break
        }
      }

      if (ok) {
        matches.push(i)
        hashTones[i] = 'found'
        rec({
          note: `All ${m} characters of "${winStr}" match "${pattern}": confirmed match at index ${i}.`,
          line: 6,
          arrays: layers(i, 'found', {}, Object.fromEntries([...pattern].map((_, k) => [k, 'found' as Tone])), { [i]: 'found' }),
          vars: { i, match: i, matches: matches.join(', ') },
        })
      }
    }

    if (i < n - m) {
      const outCh = text[i]
      const inCh = text[i + m]
      const nextHash = ((curHash - code(outCh) * highPow) * base + code(inCh) + mod * 100) % mod
      winHashes[i + 1] = nextHash
      rec({
        note: `Roll the hash in O(1): drop '${outCh}' (${code(outCh)}·${highPow}), multiply by ${base}, add '${inCh}' (${code(inCh)}) mod ${mod} → ${nextHash}.`,
        line: 8,
        arrays: layers(i + 1, 'active', { [i]: 'muted', [i + m]: 'swap' }, {}, { [i + 1]: 'swap' }),
        vars: { i: i + 1, out: outCh, in: inCh, prevHash: curHash, winHash: nextHash },
      })
      curHash = nextHash
    }
  }

  rec({
    note: `Scan complete: found "${pattern}" at index ${matches.join(', ')} (with 1 spurious hash hit at index 1 rejected on verification).`,
    line: 9,
    arrays: layers(-1, 'visited'),
    vars: { matches: matches.join(', '), patHash },
  })

  return {
    input: `text = "${text}", pattern = "${pattern}" (A=1..D=4, base ${base}, mod ${mod})`,
    pseudo: [
      'patHash ← hash(pattern)',
      'winHash ← hash(text[0..m−1])',
      'for i ← 0 to n − m:',
      '  if winHash = patHash:',
      '    verify text[i..i+m−1] against pattern',
      '    if mismatch: spurious hit, continue',
      '    record match at i',
      '  if i < n − m:',
      '    winHash ← ((winHash − text[i]·B^(m−1))·B + text[i+m]) mod Q',
      'return matches',
    ],
    frames,
  }
}
