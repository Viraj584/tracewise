import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const a = input?.array?.length ? [...input.array] : [5, 8, 3, 4, 7, 5, 6, 2, 9]
  const n = a.length
  const tails: number[] = []
  const tailIdx: number[] = []
  const prev: number[] = Array(n).fill(-1)

  const { frames, rec } = recorder()

  const buildArrays = (
    curI?: number,
    pos?: number,
    actionTone: Tone = 'active',
    lisIndices?: Set<number>,
  ): ArrayLayer[] => {
    const aTones: Record<number, Tone> = {}
    for (let i = 0; i < n; i++) {
      if (lisIndices) aTones[i] = lisIndices.has(i) ? 'found' : 'muted'
      else if (curI !== undefined && i < curI) aTones[i] = 'visited'
    }
    if (curI !== undefined) aTones[curI] = actionTone

    const tailsTones: Record<number, Tone> = {}
    for (let k = 0; k < tails.length; k++) {
      tailsTones[k] = lisIndices ? 'done' : 'visited'
    }
    if (pos !== undefined && pos < tails.length) tailsTones[pos] = actionTone

    return [
      {
        label: 'a',
        values: a,
        tones: aTones,
        pointers: curI !== undefined ? { i: curI } : undefined,
      },
      {
        label: 'tails',
        values: tails.length ? [...tails] : ['∅'],
        indexLabels: tails.length ? tails.map((_, k) => `L${k + 1}`) : ['—'],
        tones: tails.length ? tailsTones : { 0: 'muted' as Tone },
        pointers: pos !== undefined && tails.length ? { pos } : undefined,
      },
    ]
  }

  rec({
    note: 'Maintain tails[k] = smallest possible ending value of any increasing subsequence of length k + 1. tails stays sorted, so binary search finds where each a[i] belongs.',
    line: 0,
    arrays: buildArrays(),
    vars: { n, lisLen: 0 },
  })

  for (let i = 0; i < n; i++) {
    const x = a[i]
    let lo = 0
    let hi = tails.length
    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2)
      if (tails[mid] < x) lo = mid + 1
      else hi = mid
    }
    const pos = lo

    rec({
      note: `Process a[${i}] = ${x}: binary search in tails = [${tails.join(', ')}] finds lower-bound index pos = ${pos}.`,
      line: 2,
      arrays: buildArrays(i, pos < tails.length ? pos : undefined, 'compare'),
      vars: { i, x, pos, lisLen: tails.length },
    })

    if (pos > 0) prev[i] = tailIdx[pos - 1]
    if (pos === tails.length) {
      tails.push(x)
      tailIdx.push(i)
      rec({
        note: pos === 0
          ? `Start the first subsequence with ${x}. Its length is 1.`
          : `${x} exceeds the last tail, so it extends a length-${pos} subsequence to length ${tails.length}.`,
        line: 5,
        arrays: buildArrays(i, pos, 'swap'),
        vars: { i, x, pos, lisLen: tails.length },
      })
    } else {
      const old = tails[pos]
      tails[pos] = x
      tailIdx[pos] = i
      rec({
        note: old === x
          ? `${x} already ends a length-${pos + 1} subsequence. Equal values cannot extend a strictly increasing sequence.`
          : `Replace ${old} with ${x} in tails[${pos}]. The smaller ending value makes this length-${pos + 1} subsequence easier to extend.`,
        line: 7,
        arrays: buildArrays(i, pos, 'swap'),
        vars: { i, x, replaced: old, pos, lisLen: tails.length },
      })
    }
  }

  // reconstruct actual LIS using prev[]
  const lisIdx: number[] = []
  let k = tailIdx[tailIdx.length - 1]
  while (k !== -1) {
    lisIdx.push(k)
    k = prev[k]
  }
  lisIdx.reverse()
  const lisVals = lisIdx.map((idx) => a[idx])

  rec({
    note: `Following the predecessor links gives a longest increasing subsequence [${lisVals.join(', ')}]. Its final length is ${tails.length}.`,
    line: 9,
    arrays: buildArrays(undefined, undefined, 'done', new Set(lisIdx)),
    vars: { answer: tails.length, lis: lisVals.join(',') },
  })

  return {
    input: `Array of ${n} numbers: [${a.join(', ')}]`,
    pseudo: [
      'tails ← []; tailIdx ← []; prev[*] ← −1',
      'for i ← 0 to n − 1:',
      '  pos ← lowerBound(tails, a[i])',
      '  if pos > 0: prev[i] ← tailIdx[pos − 1]',
      '  if pos = len(tails):',
      '    tails.push(a[i]); tailIdx.push(i)',
      '  else:',
      '    tails[pos] ← a[i]; tailIdx[pos] ← i',
      '',
      'return len(tails)  (walk back prev[] from tailIdx.last)',
    ],
    frames,
  }
}
