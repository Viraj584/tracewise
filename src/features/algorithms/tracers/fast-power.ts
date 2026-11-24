import { recorder, type ArrayLayer, type GridLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const initBase = 3
  const initExp = 22 // 10110 in binary = 16 + 4 + 2
  const mod = 97
  const bits = initExp.toString(2).split('').map(Number) // MSB -> LSB: [1, 0, 1, 1, 0]
  const B = bits.length
  const bitLabels = bits.map((_, i) => `2^${B - 1 - i}`)
  const powers: (number | null)[] = Array(B).fill(null)
  const bitTones: Record<number, Tone> = {}
  const powTones: Record<number, Tone> = {}
  const tableRows: (number | string | null)[][] = Array.from({ length: B }, () => [null, null, null, null])

  const { frames, rec } = recorder()

  const makeArrays = (
    curIdx?: number,
    extraBit: Record<number, Tone> = {},
    extraPow: Record<number, Tone> = {},
  ): ArrayLayer[] => [
    {
      label: 'bits(e)',
      values: bits,
      indexLabels: bitLabels,
      tones: { ...bitTones, ...extraBit },
      pointers: curIdx !== undefined ? { bit: curIdx } : undefined,
    },
    {
      label: '3^(2^k)',
      values: [...powers],
      indexLabels: bitLabels,
      tones: { ...powTones, ...extraPow },
      pointers: curIdx !== undefined ? { base: curIdx } : undefined,
    },
  ]

  const makeGrid = (activeRow: number, extra: Record<string, Tone> = {}): GridLayer => {
    const tones: Record<string, Tone> = {}
    for (let r = 0; r < activeRow; r++) {
      for (let c = 0; c < 4; c++) tones[`${r},${c}`] = 'visited'
    }
    return {
      label: `Binary exponentiation steps (mod ${mod})`,
      cells: tableRows.map((row) => [...row]),
      rowLabels: Array.from({ length: B }, (_, i) => `k=${i}`),
      colLabels: ['e', 'e & 1', 'base', 'res'],
      tones: { ...tones, ...extra },
    }
  }

  let base = initBase % mod
  let e = initExp
  let res = 1
  powers[B - 1] = base

  rec({
    note: `Compute ${initBase}^${initExp} mod ${mod}. Write ${initExp} in binary (${bits.join('')}₂ = 16 + 4 + 2): we only multiply the powers of ${initBase} whose bit is 1.`,
    line: 0,
    grid: makeGrid(0),
    arrays: makeArrays(B - 1, { [B - 1]: 'active' }, { [B - 1]: 'active' }),
    vars: { base, e, res, mod },
  })

  for (let k = 0; k < B; k++) {
    const idx = B - 1 - k
    const bit = e & 1
    powers[idx] = base
    tableRows[k] = [e, bit, base, res]

    if (bit === 1) {
      const prevRes = res
      res = (res * base) % mod
      tableRows[k][3] = res
      bitTones[idx] = 'found'
      powTones[idx] = 'done'
      rec({
        note: `Bit 2^${k} is 1 (e = ${e} is odd): multiply res ← (${prevRes} × ${base}) mod ${mod} = ${res}.`,
        line: 3,
        grid: makeGrid(k, { [`${k},0`]: 'compare', [`${k},1`]: 'active', [`${k},2`]: 'compare', [`${k},3`]: 'swap' }),
        arrays: makeArrays(idx, { [idx]: 'active' }, { [idx]: 'swap' }),
        vars: { k, e, bit, base, prevRes, res },
      })
    } else {
      bitTones[idx] = 'muted'
      powTones[idx] = 'muted'
      rec({
        note: `Bit 2^${k} is 0 (e = ${e} is even): skip multiplying by ${base}, so res stays ${res}.`,
        line: 2,
        grid: makeGrid(k, { [`${k},0`]: 'compare', [`${k},1`]: 'muted', [`${k},2`]: 'muted', [`${k},3`]: 'visited' }),
        arrays: makeArrays(idx, { [idx]: 'muted' }, { [idx]: 'muted' }),
        vars: { k, e, bit, base, res },
      })
    }

    const nextE = e >> 1
    if (nextE > 0) {
      const prevBase = base
      base = (base * base) % mod
      powers[idx - 1] = base
      rec({
        note: `Square the base: (${prevBase}²) mod ${mod} = ${base} (which is ${initBase}^${1 << (k + 1)} mod ${mod}), and shift e ← ⌊${e} / 2⌋ = ${nextE}.`,
        line: 4,
        grid: makeGrid(k + 1),
        arrays: makeArrays(idx - 1, { [idx - 1]: 'frontier' }, { [idx]: 'compare', [idx - 1]: 'swap' }),
        vars: { k, prevBase, base, e: nextE, res },
      })
    } else {
      rec({
        note: `Shift e ← ⌊${e} / 2⌋ = 0, so no bits remain and the loop terminates.`,
        line: 5,
        grid: makeGrid(k + 1, { [`${k},3`]: 'done' }),
        arrays: makeArrays(undefined),
        vars: { e: 0, res },
      })
    }
    e = nextE
  }

  rec({
    note: `Done: ${initBase}^${initExp} mod ${mod} = ${res} (= ${initBase}² · ${initBase}⁴ · ${initBase}¹⁶ mod ${mod}), computed in just ${B} loop iterations instead of ${initExp} multiplications.`,
    line: 6,
    grid: makeGrid(B, { [`${B - 1},3`]: 'found' }),
    arrays: makeArrays(undefined),
    vars: { answer: res, iterations: B },
  })

  return {
    input: `${initBase}^${initExp} mod ${mod} (${initExp} = ${bits.join('')}₂)`,
    pseudo: [
      'res ← 1; base ← base mod m',
      'while e > 0:',
      '  if e is odd:',
      '    res ← (res · base) mod m',
      '  base ← (base · base) mod m',
      '  e ← ⌊e / 2⌋',
      'return res',
    ],
    frames,
  }
}
