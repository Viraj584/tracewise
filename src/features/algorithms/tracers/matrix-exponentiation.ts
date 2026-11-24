import { recorder, type ArrayLayer, type GridLayer, type Tone, type Tracer } from '../trace'

type Mat2 = [[number, number], [number, number]]

const mul2 = (A: Mat2, B: Mat2): Mat2 => [
  [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
  [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
]

export const trace: Tracer = () => {
  const N = 13 // 1101 in binary = 8 + 4 + 1
  const bits = N.toString(2).split('').map(Number) // [1, 1, 0, 1]
  const B = bits.length
  const bitLabels = bits.map((_, i) => `2^${B - 1 - i}`)
  const bitTones: Record<number, Tone> = {}

  let res: Mat2 = [[1, 0], [0, 1]]
  let base: Mat2 = [[1, 1], [1, 0]]
  let resPow = 0
  let basePow = 1

  const { frames, rec } = recorder()

  const makeGrid = (
    opSym: string,
    resTone: Tone,
    baseTone: Tone,
    extra: Record<string, Tone> = {},
  ): GridLayer => ({
    label: `res = M^${resPow}  |  base = M^${basePow}`,
    cells: [
      [res[0][0], res[0][1], opSym, base[0][0], base[0][1]],
      [res[1][0], res[1][1], null, base[1][0], base[1][1]],
    ],
    rowLabels: ['r0', 'r1'],
    colLabels: ['res c0', 'res c1', 'op', 'base c0', 'base c1'],
    tones: {
      '0,0': resTone,
      '0,1': resTone,
      '1,0': resTone,
      '1,1': resTone,
      '0,2': opSym === ' ' ? 'muted' : 'active',
      '1,2': 'muted',
      '0,3': baseTone,
      '0,4': baseTone,
      '1,3': baseTone,
      '1,4': baseTone,
      ...extra,
    },
  })

  const makeArrays = (curIdx?: number, extraBit: Record<number, Tone> = {}): ArrayLayer[] => [
    {
      label: 'bits(n)',
      values: bits,
      indexLabels: bitLabels,
      tones: { ...bitTones, ...extraBit },
      pointers: curIdx !== undefined ? { bit: curIdx } : undefined,
    },
    {
      label: 'fib',
      values: [res[0][0], res[0][1]],
      indexLabels: [`F(${resPow + 1})`, `F(${resPow})`],
      tones: resPow === N ? { 0: 'done', 1: 'found' } : { 0: 'visited', 1: 'active' },
    },
  ]

  rec({
    note: `Compute F(${N}) using M = [[1, 1], [1, 0]], since M^n = [[F(n+1), F(n)], [F(n), F(n−1)]]. Start with res = I (M^0) and base = M^1; ${N} = ${bits.join('')}₂.`,
    line: 0,
    grid: makeGrid(' ', 'frontier', 'active'),
    arrays: makeArrays(B - 1, { [B - 1]: 'active' }),
    vars: { n: N, e: N, resPow, basePow },
  })

  let e = N
  for (let k = 0; k < B; k++) {
    const idx = B - 1 - k
    const bit = e & 1

    rec({
      note: `Inspect bit 2^${k} of e = ${e}: bit is ${bit} (${bit ? 'odd — include M^' + basePow : 'even — skip multiplying'}).`,
      line: 2,
      grid: makeGrid(bit ? '×' : ' ', 'compare', bit ? 'compare' : 'muted'),
      arrays: makeArrays(idx, { [idx]: 'active' }),
      vars: { k, e, bit, resPow, basePow },
    })

    if (bit === 1) {
      const prevPow = resPow
      res = mul2(res, base)
      resPow += basePow
      bitTones[idx] = 'found'
      rec({
        note: `Multiply res ← M^${prevPow} × M^${basePow} = M^${resPow} = [[${res[0][0]}, ${res[0][1]}], [${res[1][0]}, ${res[1][1]}]], giving F(${resPow}) = ${res[0][1]}.`,
        line: 3,
        grid: makeGrid('×', 'swap', 'compare'),
        arrays: makeArrays(idx),
        vars: { k, e, resPow, [`F(${resPow})`]: res[0][1] },
      })
    } else {
      bitTones[idx] = 'muted'
      rec({
        note: `Bit 2^${k} is 0, so leave res = M^${resPow} unchanged.`,
        line: 2,
        grid: makeGrid(' ', 'visited', 'muted'),
        arrays: makeArrays(idx),
        vars: { k, e, resPow, basePow },
      })
    }

    const nextE = e >> 1
    if (nextE > 0) {
      base = mul2(base, base)
      basePow *= 2
      rec({
        note: `Square base ← base × base = M^${basePow} = [[${base[0][0]}, ${base[0][1]}], [${base[1][0]}, ${base[1][1]}]] and halve e ← ${nextE}.`,
        line: 4,
        grid: makeGrid('²', 'visited', 'swap'),
        arrays: makeArrays(idx - 1, { [idx - 1]: 'frontier' }),
        vars: { k, e: nextE, resPow, basePow },
      })
    }
    e = nextE
  }

  rec({
    note: `Done: M^${N} = [[${res[0][0]}, ${res[0][1]}], [${res[1][0]}, ${res[1][1]}]], so the answer is F(${N}) = ${res[0][1]}, computed in ${B} matrix squaring steps.`,
    line: 6,
    grid: makeGrid(' ', 'done', 'visited', { '0,1': 'found', '1,0': 'found' }),
    arrays: makeArrays(undefined),
    vars: { n: N, [`F(${N})`]: res[0][1], steps: B },
  })

  return {
    input: `F(${N}) via [[1, 1], [1, 0]]^${N} (${N} = ${bits.join('')}₂)`,
    pseudo: [
      'res ← I; base ← [[1, 1], [1, 0]]',
      'while e > 0:',
      '  if e is odd:',
      '    res ← matMul(res, base)',
      '  base ← matMul(base, base)',
      '  e ← ⌊e / 2⌋',
      'return res[0][1]   // F(n)',
    ],
    frames,
  }
}
