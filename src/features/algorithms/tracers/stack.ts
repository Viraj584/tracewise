import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

type Op = { type: 'push'; val: number } | { type: 'pop' } | { type: 'peek' }

export const trace: Tracer = () => {
  const { frames, rec } = recorder()
  const cap = 6
  const st: (number | null)[] = Array(cap).fill(null)
  let top = 0
  const popped: number[] = []

  const ops: Op[] = [
    { type: 'push', val: 14 },
    { type: 'push', val: 27 },
    { type: 'push', val: 9 },
    { type: 'peek' },
    { type: 'pop' },
    { type: 'push', val: 42 },
    { type: 'push', val: 5 },
    { type: 'pop' },
    { type: 'pop' },
  ]
  const opLabels = ops.map((o) => (o.type === 'push' ? `push ${o.val}` : o.type))

  const stackLayer = (tones: Record<number, Tone> = {}): ArrayLayer => {
    const merged: Record<number, Tone> = {}
    for (let i = 0; i < cap; i++) merged[i] = i < top ? 'frontier' : 'muted'
    Object.assign(merged, tones)
    return {
      label: 'stack',
      values: [...st],
      tones: merged,
      pointers: top > 0 ? { top: top - 1 } : { top: 0 },
      ranges: top > 0 ? [{ from: 0, to: top - 1, tone: 'visited', label: `size=${top}` }] : undefined,
    }
  }

  const opsLayer = (idx: number): ArrayLayer => ({
    label: 'ops',
    values: opLabels,
    tones: Object.fromEntries(
      ops.map((_, i) => [i, (i < idx ? 'visited' : i === idx ? 'active' : 'frontier') as Tone]),
    ),
    pointers: idx < ops.length ? { op: idx } : undefined,
  })

  const outLayer = (highlightLast = false): ArrayLayer => ({
    label: 'popped',
    values: popped.length ? [...popped] : ['—'],
    tones: popped.length
      ? Object.fromEntries(popped.map((_, i) => [i, (highlightLast && i === popped.length - 1 ? 'found' : 'visited') as Tone]))
      : { 0: 'muted' },
  })

  rec({
    note: 'Start with an empty stack (top = 0). Every push and pop happens at the top end in O(1) time (last in, first out).',
    line: 0,
    arrays: [stackLayer(), opsLayer(0), outLayer()],
    vars: { top, size: top },
  })

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i]
    if (op.type === 'push') {
      st[top] = op.val
      const slot = top
      top++
      rec({
        note: `push(${op.val}): place ${op.val} at index ${slot} and advance top to ${top}.`,
        line: 2,
        arrays: [stackLayer({ [slot]: 'active' }), opsLayer(i), outLayer()],
        vars: { op: `push(${op.val})`, top, size: top },
      })
    } else if (op.type === 'peek') {
      const val = st[top - 1]!
      rec({
        note: `peek(): read the top element ${val} at index ${top - 1} without removing it.`,
        line: 4,
        arrays: [stackLayer({ [top - 1]: 'compare' }), opsLayer(i), outLayer()],
        vars: { op: 'peek()', peek: val, size: top },
      })
    } else {
      const slot = top - 1
      const val = st[slot]!
      rec({
        note: `pop(): read ${val} from index ${slot} — the most recently pushed item leaves first.`,
        line: 6,
        arrays: [stackLayer({ [slot]: 'swap' }), opsLayer(i), outLayer()],
        vars: { op: 'pop()', popped: val, size: top },
      })
      st[slot] = null
      top--
      popped.push(val)
      rec({
        note: `Remove ${val} and move top down to ${top}. Popped sequence so far: [${popped.join(', ')}].`,
        line: 7,
        arrays: [stackLayer({ [slot]: 'muted' }), opsLayer(i), outLayer(true)],
        vars: { popped: val, top, size: top },
      })
    }
  }

  rec({
    note: `All operations complete. Popped in LIFO order [${popped.join(', ')}]; stack retains [${st.slice(0, top).join(', ')}] with ${st[top - 1]} on top.`,
    line: 8,
    arrays: [
      stackLayer(Object.fromEntries(Array.from({ length: top }, (_, k) => [k, 'done' as Tone]))),
      opsLayer(ops.length),
      outLayer(),
    ],
    vars: { size: top, topValue: st[top - 1]!, popped: popped.join(', ') },
  })

  return {
    input: 'Capacity-6 stack with push, peek, and pop operations',
    pseudo: [
      'stack ← []; top ← 0',
      'push(x):',
      '  stack[top] ← x; top ← top + 1',
      'peek():',
      '  return stack[top − 1]',
      'pop():',
      '  val ← stack[top − 1]',
      '  top ← top − 1; return val',
      'done',
    ],
    frames,
  }
}
