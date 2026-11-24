import { recorder, type ArrayLayer, type GridLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const a = 11
  const m = 26
  const { frames, rec } = recorder()

  // Pre-compute number of rows for stable grid height
  let steps = 0
  for (let x = m, y = a; y !== 0; ) {
    ;[x, y] = [y, x % y]
    steps++
  }
  const totalRows = steps + 2
  const rows: (number | string | null)[][] = Array.from({ length: totalRows }, () => [null, null, null, null])
  const rowLabels = Array.from({ length: totalRows }, (_, i) => `r${i}`)

  rows[0] = ['—', m, 0, 1]
  rows[1] = ['—', a, 1, 0]

  const makeGrid = (filled: number, extra: Record<string, Tone> = {}, arrows: { from: [number, number]; to: [number, number] }[] = []): GridLayer => {
    const tones: Record<string, Tone> = {}
    for (let i = 0; i < filled; i++) {
      for (let c = 0; c < 4; c++) tones[`${i},${c}`] = 'visited'
    }
    return {
      label: `Extended Euclidean table (invariant: ${a}·s + ${m}·t = r)`,
      cells: rows.map((r) => [...r]),
      rowLabels,
      colLabels: ['q', 'r', 's', 't'],
      tones: { ...tones, ...extra },
      arrows,
    }
  }

  const invLayer = (sVal: number, tVal: number, rVal: number, tones: Record<number, Tone> = {}): ArrayLayer => ({
    label: 'check',
    values: [`${a}·(${sVal})`, `${m}·(${tVal})`, rVal],
    indexLabels: ['a·s', 'm·t', 'a·s + m·t = r'],
    tones,
  })

  rec({
    note: `Find the modular inverse of ${a} mod ${m} (x such that ${a}·x ≡ 1 mod ${m}). Seed the Extended Euclidean table with two rows satisfying ${a}·s + ${m}·t = r.`,
    line: 0,
    grid: makeGrid(2, { '0,1': 'active', '0,2': 'frontier', '0,3': 'frontier', '1,1': 'active', '1,2': 'frontier', '1,3': 'frontier' }),
    arrays: [invLayer(1, 0, a, { 0: 'active', 1: 'muted', 2: 'active' })],
    vars: { a, m },
  })

  let oldR = m, r = a
  let oldS = 0, s = 1
  let oldT = 1, t = 0
  let rowIdx = 2

  while (r !== 0) {
    const q = Math.floor(oldR / r)
    const nextR = oldR - q * r
    const nextS = oldS - q * s
    const nextT = oldT - q * t

    rows[rowIdx] = [q, nextR, null, null]
    rec({
      note: `Divide ${oldR} by ${r}: quotient q = ${q}, new remainder r = ${oldR} − ${q}·${r} = ${nextR}.`,
      line: 2,
      grid: makeGrid(
        rowIdx,
        {
          [`${rowIdx - 2},1`]: 'compare',
          [`${rowIdx - 1},1`]: 'compare',
          [`${rowIdx},0`]: 'active',
          [`${rowIdx},1`]: 'swap',
        },
        [{ from: [rowIdx - 1, 1], to: [rowIdx, 1] }],
      ),
      arrays: [invLayer(s, t, r, { 2: 'compare' })],
      vars: { oldR, r, q, nextR },
    })

    rows[rowIdx] = [q, nextR, nextS, nextT]
    rec({
      note: nextR === 0
        ? `Update coefficients with the same q = ${q}: s = ${nextS}, t = ${nextT}. Remainder hit 0, so the previous row holds gcd(${a}, ${m}).`
        : `Apply the same quotient q = ${q} to s and t: s = ${oldS} − ${q}·(${s}) = ${nextS}, t = ${oldT} − ${q}·(${t}) = ${nextT}. Check: ${a}·(${nextS}) + ${m}·(${nextT}) = ${nextR}.`,
      line: 3,
      grid: makeGrid(
        rowIdx,
        {
          [`${rowIdx - 2},2`]: 'compare',
          [`${rowIdx - 1},2`]: 'compare',
          [`${rowIdx},2`]: 'swap',
          [`${rowIdx},3`]: 'swap',
          [`${rowIdx},1`]: nextR === 0 ? 'muted' : 'active',
        },
        [{ from: [rowIdx - 1, 2], to: [rowIdx, 2] }, { from: [rowIdx - 1, 3], to: [rowIdx, 3] }],
      ),
      arrays: [invLayer(nextS, nextT, nextR, { 0: 'swap', 1: 'swap', 2: nextR === 1 ? 'found' : 'active' })],
      vars: { q, r: nextR, s: nextS, t: nextT },
    })

    oldR = r
    r = nextR
    oldS = s
    s = nextS
    oldT = t
    t = nextT
    rowIdx++
  }

  const gcdRow = rowIdx - 2
  rec({
    note: `The last nonzero remainder is r = ${oldR} = gcd(${a}, ${m}), confirming an inverse exists! Its Bézout coefficient is s = ${oldS} (${a}·(${oldS}) + ${m}·${oldT} = 1).`,
    line: 5,
    grid: makeGrid(totalRows, { [`${gcdRow},1`]: 'done', [`${gcdRow},2`]: 'active', [`${gcdRow},3`]: 'visited', [`${totalRows - 1},1`]: 'muted' }),
    arrays: [invLayer(oldS, oldT, oldR, { 0: 'active', 1: 'visited', 2: 'done' })],
    vars: { gcd: oldR, rawS: oldS },
  })

  const inv = ((oldS % m) + m) % m
  rec({
    note: `Since s = ${oldS} is negative, wrap it into [0, ${m}): (${oldS} mod ${m} + ${m}) mod ${m} = ${inv}.`,
    line: 6,
    grid: makeGrid(totalRows, { [`${gcdRow},2`]: 'swap', [`${gcdRow},1`]: 'done' }),
    arrays: [
      {
        label: 'normalize',
        values: [oldS, `+ ${m}`, inv],
        indexLabels: ['raw s', 'add mod', 'inverse'],
        tones: { 0: 'compare', 1: 'active', 2: 'found' },
      },
    ],
    vars: { rawS: oldS, mod: m, inverse: inv },
  })

  rec({
    note: `Done: the modular inverse of ${a} mod ${m} is ${inv}. Verification: ${a} × ${inv} = ${a * inv} = ${Math.floor((a * inv) / m)} × ${m} + ${(a * inv) % m} ≡ 1 (mod ${m}).`,
    line: 7,
    grid: makeGrid(totalRows, { [`${gcdRow},1`]: 'done', [`${gcdRow},2`]: 'found' }),
    arrays: [
      {
        label: 'verify',
        values: [a, inv, a * inv, (a * inv) % m],
        indexLabels: ['a', 'a⁻¹', 'a · a⁻¹', 'mod 26'],
        tones: { 0: 'done', 1: 'found', 2: 'visited', 3: 'found' },
      },
    ],
    vars: { a, m, inverse: inv, productModM: (a * inv) % m },
  })

  return {
    input: `Find ${a}⁻¹ mod ${m} via Extended Euclidean Algorithm`,
    pseudo: [
      '(old_r, r) ← (m, a); (old_s, s) ← (0, 1); (old_t, t) ← (1, 0)',
      'while r ≠ 0:',
      '  q ← ⌊old_r / r⌋',
      '  (old_r, r) ← (r, old_r − q·r)',
      '  (old_s, s) ← (s, old_s − q·s); (old_t, t) ← (t, old_t − q·t)',
      'if old_r ≠ 1: no inverse exists',
      'inv ← (old_s mod m + m) mod m',
      'return inv',
    ],
    frames,
  }
}
