import { recorder, type ArrayLayer, type GridLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const initA = 186
  const initB = 114
  const { frames, rec } = recorder()

  // Pre-count steps so the division table keeps a stable height across frames
  let steps = 0
  for (let x = initA, y = initB; y !== 0; ) {
    ;[x, y] = [y, x % y]
    steps++
  }

  const rows: (number | null)[][] = Array.from({ length: steps }, () => [null, null, null, null])
  const rowLabels = Array.from({ length: steps }, (_, i) => `s${i + 1}`)

  const makeGrid = (activeRow: number, rowTones: Record<string, Tone> = {}): GridLayer => {
    const tones: Record<string, Tone> = {}
    for (let i = 0; i < activeRow; i++) {
      for (let c = 0; c < 4; c++) tones[`${i},${c}`] = 'visited'
    }
    return {
      label: 'Euclidean division trace (a = q·b + r)',
      cells: rows.map((r) => [...r]),
      rowLabels,
      colLabels: ['a', 'b', 'q', 'r'],
      tones: { ...tones, ...rowTones },
    }
  }

  const barsLayer = (a: number, b: number, r: number | null, tones: Record<number, Tone>): ArrayLayer => ({
    label: 'values',
    values: [a, b, r],
    indexLabels: ['a', 'b', 'r = a mod b'],
    bars: true,
    tones,
  })

  let a = initA
  let b = initB

  rec({
    note: `Find gcd(${a}, ${b}). Any common divisor of a and b also divides a mod b, so replacing (a, b) with (b, a mod b) shrinks the pair without changing the GCD.`,
    line: 0,
    grid: makeGrid(0),
    arrays: [barsLayer(a, b, null, { 0: 'active', 1: 'compare' })],
    vars: { a, b },
  })

  let step = 0
  while (b !== 0) {
    const q = Math.floor(a / b)
    const r = a % b
    rows[step] = [a, b, q, r]

    rec({
      note: `Divide ${a} by ${b}: ${a} = ${q} × ${b} + ${r}, so a mod b = ${r}. Because ${r} < ${b}, the problem shrinks immediately.`,
      line: 2,
      grid: makeGrid(step, { [`${step},0`]: 'compare', [`${step},1`]: 'compare', [`${step},2`]: 'active', [`${step},3`]: 'swap' }),
      arrays: [barsLayer(a, b, r, { 0: 'compare', 1: 'compare', 2: 'swap' })],
      vars: { a, b, q, r },
    })

    const nextA = b
    const nextB = r
    rec({
      note: nextB === 0
        ? `Remainder is 0, so ${nextA} divides ${a} evenly. Shift (a, b) ← (${nextA}, 0) and exit the loop.`
        : `Shift (a, b) ← (${nextA}, ${nextB}). By the Euclidean invariant, gcd(${a}, ${b}) = gcd(${nextA}, ${nextB}).`,
      line: 3,
      grid: makeGrid(step + 1, { [`${step},1`]: 'active', [`${step},3`]: nextB === 0 ? 'done' : 'frontier' }),
      arrays: [barsLayer(nextA, nextB, null, { 0: 'active', 1: nextB === 0 ? 'muted' : 'frontier' })],
      vars: { a: nextA, b: nextB },
    })

    a = nextA
    b = nextB
    step++
  }

  rec({
    note: `b reached 0, so the answer is a = ${a}: gcd(${initA}, ${initB}) = ${a}, found in just ${steps} divisions.`,
    line: 5,
    grid: makeGrid(steps, { [`${steps - 1},1`]: 'found', [`${steps - 1},3`]: 'done' }),
    arrays: [barsLayer(a, 0, null, { 0: 'found', 1: 'muted' })],
    vars: { gcd: a, divisions: steps },
  })

  return {
    input: `a = ${initA}, b = ${initB}`,
    pseudo: [
      'function gcd(a, b):',
      '  while b ≠ 0:',
      '    r ← a mod b',
      '    a ← b; b ← r',
      '',
      '  return a',
    ],
    frames,
  }
}
