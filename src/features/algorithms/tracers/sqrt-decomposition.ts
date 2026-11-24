import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const a = [3, 1, 4, 2, 5, 1, 6, 2, 3]
  const n = a.length
  const B = Math.floor(Math.sqrt(n)) // 3
  const numBlocks = Math.ceil(n / B)
  const blocks: (number | null)[] = Array(numBlocks).fill(null)
  const blockLabels = Array.from({ length: numBlocks }, (_, b) => `b${b} [${b * B}..${Math.min(n - 1, (b + 1) * B - 1)}]`)

  const { frames, rec } = recorder()

  const layers = (opts: {
    aTones?: Record<number, Tone>
    aPtrs?: Record<string, number>
    aRanges?: { from: number; to: number; tone: Tone; label?: string }[]
    bTones?: Record<number, Tone>
    bPtrs?: Record<string, number>
  } = {}): ArrayLayer[] => {
    const settledB: Record<number, Tone> = {}
    for (let b = 0; b < numBlocks; b++) if (blocks[b] !== null) settledB[b] = 'visited'
    return [
      { label: 'a', values: [...a], tones: opts.aTones, pointers: opts.aPtrs, ranges: opts.aRanges },
      {
        label: 'blocks',
        values: [...blocks],
        indexLabels: blockLabels,
        tones: { ...settledB, ...opts.bTones },
        pointers: opts.bPtrs,
      },
    ]
  }

  rec({
    note: `Split n = ${n} elements into √${n} = ${B} blocks of size ${B}. Precomputing each block's sum turns range queries into O(√n) and point updates into O(1).`,
    line: 0,
    arrays: layers(),
    vars: { n, B, numBlocks },
  })

  // Phase 1: Build block sums
  for (let b = 0; b < numBlocks; b++) {
    const lo = b * B
    const hi = Math.min(n - 1, lo + B - 1)
    let sum = 0
    const aTones: Record<number, Tone> = {}
    for (let i = lo; i <= hi; i++) {
      sum += a[i]
      aTones[i] = 'compare'
    }
    blocks[b] = sum
    rec({
      note: `Build block b${b} covering a[${lo}..${hi}]: ${a.slice(lo, hi + 1).join(' + ')} = ${sum}.`,
      line: 2,
      arrays: layers({
        aTones,
        aRanges: [{ from: lo, to: hi, tone: 'active', label: `b${b}` }],
        bTones: { [b]: 'swap' },
        bPtrs: { b },
      }),
      vars: { op: 'build', b, range: `[${lo}..${hi}]`, sum },
    })
  }

  const runQuery = (L: number, R: number) => {
    let total = 0
    const usedA: Record<number, Tone> = {}
    const usedB: Record<number, Tone> = {}

    rec({
      note: `Query sum(a[${L}..${R}]): scan partial boundary tails element by element, and jump across any fully covered block in O(1).`,
      line: 4,
      arrays: layers({
        aPtrs: { L, R },
        aRanges: [{ from: L, to: R, tone: 'frontier', label: `query [${L}..${R}]` }],
      }),
      vars: { op: 'query', L, R, total },
    })

    let i = L
    while (i <= R) {
      if (i % B === 0 && i + B - 1 <= R) {
        const b = Math.floor(i / B)
        const val = blocks[b]!
        total += val
        for (let k = i; k < i + B; k++) usedA[k] = 'visited'
        usedB[b] = 'found'
        rec({
          note: `Block b${b} [${i}..${i + B - 1}] lies completely inside [${L}..${R}]: add blocks[${b}] = ${val} in one step (total = ${total}) and jump i to ${i + B}.`,
          line: 7,
          arrays: layers({
            aTones: { ...usedA, ...Object.fromEntries(Array.from({ length: B }, (_, k) => [i + k, 'active' as Tone])) },
            aPtrs: { i, R },
            aRanges: [{ from: L, to: R, tone: 'frontier' }],
            bTones: { ...usedB, [b]: 'active' },
            bPtrs: { b },
          }),
          vars: { op: 'query', L, R, i, fullBlock: `b${b}`, added: val, total },
        })
        i += B
      } else {
        const val = a[i]
        total += val
        usedA[i] = 'visited'
        rec({
          note: `Partial tail at index ${i}: add a[${i}] = ${val} directly (total = ${total}) and advance i to ${i + 1}.`,
          line: 9,
          arrays: layers({
            aTones: { ...usedA, [i]: 'compare' },
            aPtrs: { i, R },
            aRanges: [{ from: L, to: R, tone: 'frontier' }],
            bTones: { ...usedB },
          }),
          vars: { op: 'query', L, R, i, added: val, total },
        })
        i++
      }
    }

    rec({
      note: `Query sum(a[${L}..${R}]) finished with result ${total}.`,
      line: 10,
      arrays: layers({
        aTones: Object.fromEntries(Array.from({ length: R - L + 1 }, (_, k) => [L + k, 'found' as Tone])),
        aPtrs: { L, R },
        bTones: usedB,
      }),
      vars: { op: 'query', L, R, answer: total },
    })
    return total
  }

  const ans1 = runQuery(1, 7)

  // Phase 3: O(1) point update
  const updIdx = 4
  const newVal = 9
  const oldVal = a[updIdx]
  const delta = newVal - oldVal
  const updBlock = Math.floor(updIdx / B)

  rec({
    note: `Point update a[${updIdx}] ← ${newVal} (was ${oldVal}, delta +${delta}). Only a[${updIdx}] and its owning block b${updBlock} need to change.`,
    line: 12,
    arrays: layers({
      aTones: { [updIdx]: 'active' },
      aPtrs: { idx: updIdx },
      bTones: { [updBlock]: 'compare' },
      bPtrs: { b: updBlock },
    }),
    vars: { op: 'update', idx: updIdx, oldVal, newVal, delta, block: updBlock },
  })

  a[updIdx] = newVal
  blocks[updBlock] = blocks[updBlock]! + delta
  rec({
    note: `Updated a[${updIdx}] = ${newVal} and blocks[${updBlock}] ← ${blocks[updBlock]! - delta} + ${delta} = ${blocks[updBlock]} in O(1) time.`,
    line: 13,
    arrays: layers({
      aTones: { [updIdx]: 'swap' },
      aPtrs: { idx: updIdx },
      bTones: { [updBlock]: 'swap' },
      bPtrs: { b: updBlock },
    }),
    vars: { op: 'update', idx: updIdx, 'a[4]': newVal, 'blocks[1]': blocks[updBlock]! },
  })

  const ans2 = runQuery(2, 6)

  rec({
    note: `All operations complete: sum[1..7] = ${ans1}, updated a[4] ← ${newVal} in O(1), and sum[2..6] = ${ans2} using the updated middle block.`,
    line: 10,
    arrays: layers({
      aTones: Object.fromEntries(a.map((_, i) => [i, 'done' as Tone])),
      bTones: Object.fromEntries(blocks.map((_, i) => [i, 'done' as Tone])),
    }),
    vars: { 'sum(1,7)': ans1, 'sum(2,6)': ans2 },
  })

  return {
    input: `a = [3, 1, 4, 2, 5, 1, 6, 2, 3], B = ${B}; query(1,7), update(4,9), query(2,6)`,
    pseudo: [
      'B ← ⌊√n⌋; blocks[0..⌈n/B⌉−1] ← 0',
      'for i ← 0 to n − 1:',
      '  blocks[⌊i / B⌋] ← blocks[⌊i / B⌋] + a[i]',
      '',
      'function query(L, R):',
      '  total ← 0; i ← L',
      '  while i ≤ R:',
      '    if i mod B = 0 and i + B − 1 ≤ R: total += blocks[i / B]; i += B',
      '    else: total += a[i]; i += 1',
      '  return total',
      '',
      'function update(idx, val):',
      '  blocks[⌊idx / B⌋] += val − a[idx]',
      '  a[idx] ← val',
    ],
    frames,
  }
}
