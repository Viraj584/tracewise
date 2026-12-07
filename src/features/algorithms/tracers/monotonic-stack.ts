import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const a = input?.array?.length ? [...input.array] : [4, 7, 2, 5, 9, 1, 6]
  const n = a.length
  const ans: (number | null)[] = Array(n).fill(null)
  const stack: number[] = []
  const { frames, rec } = recorder()

  const aLayer = (tones: Record<number, Tone> = {}, pointers?: Record<string, number>): ArrayLayer => {
    const merged: Record<number, Tone> = {}
    for (let k = 0; k < n; k++) {
      if (ans[k] !== null) merged[k] = 'visited'
    }
    for (const idx of stack) merged[idx] = 'frontier'
    Object.assign(merged, tones)
    return {
      label: 'a',
      values: a,
      bars: true,
      tones: merged,
      pointers,
    }
  }

  const stackLayer = (topTone?: Tone): ArrayLayer => ({
    label: 'stack',
    values: stack.length ? stack.map((idx) => `${a[idx]}`) : ['∅'],
    indexLabels: stack.length ? stack.map((idx) => `[${idx}]`) : ['—'],
    tones: stack.length
      ? Object.fromEntries(
          stack.map((_, k) => [k, (topTone && k === stack.length - 1 ? topTone : 'frontier') as Tone]),
        )
      : { 0: 'muted' },
    pointers: stack.length ? { top: stack.length - 1 } : undefined,
  })

  const ansLayer = (highlight?: number, tone: Tone = 'found'): ArrayLayer => {
    const tones: Record<number, Tone> = {}
    for (let k = 0; k < n; k++) {
      if (ans[k] !== null) tones[k] = ans[k] === -1 ? 'muted' : 'visited'
    }
    if (highlight !== undefined) tones[highlight] = tone
    return {
      label: 'next',
      values: [...ans],
      tones,
    }
  }

  rec({
    note: 'Find the next greater element to the right for every item. Keep a strictly decreasing stack of unresolved indices.',
    line: 0,
    arrays: [aLayer(), stackLayer(), ansLayer()],
    vars: { stackSize: 0 },
  })

  for (let i = 0; i < n; i++) {
    rec({
      note: `Scan index ${i} (value ${a[i]}). Any smaller element on the stack has just found its next greater element.`,
      line: 1,
      arrays: [aLayer({ [i]: 'active' }, { i }), stackLayer(), ansLayer()],
      vars: { i, 'a[i]': a[i], stackTop: stack.length ? a[stack[stack.length - 1]] : 'none' },
    })

    while (stack.length > 0 && a[stack[stack.length - 1]] < a[i]) {
      const topIdx = stack[stack.length - 1]
      rec({
        note: `Top of stack a[${topIdx}] = ${a[topIdx]} < ${a[i]}, so ${a[i]} is the first greater element to the right of index ${topIdx}.`,
        line: 2,
        arrays: [aLayer({ [i]: 'active', [topIdx]: 'compare' }, { i, top: topIdx }), stackLayer('compare'), ansLayer()],
        vars: { i, 'a[i]': a[i], topIdx, 'a[top]': a[topIdx] },
      })
      stack.pop()
      ans[topIdx] = a[i]
      rec({
        note: `Pop index ${topIdx} and record next[${topIdx}] = ${a[i]}.`,
        line: 4,
        arrays: [aLayer({ [i]: 'active', [topIdx]: 'swap' }, { i }), stackLayer(), ansLayer(topIdx, 'swap')],
        vars: { i, popped: topIdx, [`next[${topIdx}]`]: a[i] },
      })
    }

    if (stack.length > 0) {
      const topIdx = stack[stack.length - 1]
      rec({
        note: `Top a[${topIdx}] = ${a[topIdx]} ≥ ${a[i]}, so popping stops and the decreasing order is preserved.`,
        line: 2,
        arrays: [aLayer({ [i]: 'active', [topIdx]: 'compare' }, { i, top: topIdx }), stackLayer('compare'), ansLayer()],
        vars: { i, 'a[i]': a[i], 'a[top]': a[topIdx] },
      })
    }

    stack.push(i)
    rec({
      note: `Push index ${i} (value ${a[i]}) onto the stack to wait for a greater element further right.`,
      line: 5,
      arrays: [aLayer({ [i]: 'frontier' }, { i }), stackLayer('active'), ansLayer()],
      vars: { i, stackSize: stack.length },
    })
  }

  for (const idx of stack) ans[idx] = -1
  rec({
    note: `Scan complete. Remaining indices [${stack.join(', ')}] have no greater element to their right (−1). Result: [${ans.join(', ')}].`,
    line: 6,
    arrays: [
      aLayer(Object.fromEntries(a.map((_, k) => [k, (ans[k] === -1 ? 'muted' : 'done') as Tone]))),
      stackLayer('muted'),
      {
        label: 'next',
        values: [...ans],
        tones: Object.fromEntries(ans.map((v, k) => [k, (v === -1 ? 'muted' : 'found') as Tone])),
      },
    ],
    vars: { result: ans.join(', ') },
  })

  return {
    input: `Next greater element on [${a.join(', ')}]`,
    pseudo: [
      'stack ← []; next ← [−1 × n]',
      'for i ← 0 to n − 1:',
      '  while stack not empty and a[stack.top] < a[i]:',
      '    j ← stack.pop()',
      '    next[j] ← a[i]',
      '  stack.push(i)',
      'return next',
    ],
    frames,
  }
}
