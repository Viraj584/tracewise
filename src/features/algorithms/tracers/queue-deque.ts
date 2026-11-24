import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

type Op =
  | { type: 'pushBack'; val: number }
  | { type: 'pushFront'; val: number }
  | { type: 'popFront' }
  | { type: 'popBack' }

export const trace: Tracer = () => {
  const { frames, rec } = recorder()
  const cap = 6
  const ring: (number | null)[] = Array(cap).fill(null)
  let head = 0
  let tail = 0
  let size = 0

  const ops: Op[] = [
    { type: 'pushBack', val: 10 },
    { type: 'pushBack', val: 20 },
    { type: 'pushFront', val: 5 },
    { type: 'popFront' },
    { type: 'pushBack', val: 30 },
    { type: 'pushBack', val: 40 },
    { type: 'popFront' },
    { type: 'pushBack', val: 50 },
    { type: 'pushBack', val: 60 },
    { type: 'pushBack', val: 70 },
    { type: 'popBack' },
    { type: 'popBack' },
  ]
  const opLabels = ops.map((o) => ('val' in o ? `${o.type}(${o.val})` : `${o.type}()`))

  const logicalOrder = (): number[] => {
    const out: number[] = []
    for (let k = 0; k < size; k++) out.push(ring[(head + k) % cap]!)
    return out
  }

  const ringLayer = (tones: Record<number, Tone> = {}): ArrayLayer => {
    const merged: Record<number, Tone> = {}
    for (let i = 0; i < cap; i++) merged[i] = ring[i] === null ? 'muted' : 'frontier'
    Object.assign(merged, tones)
    return {
      label: 'ring',
      values: [...ring],
      tones: merged,
      pointers: { head, tail },
    }
  }

  const logicalLayer = (): ArrayLayer => {
    const items = logicalOrder()
    return {
      label: 'deque',
      values: items.length ? items : ['—'],
      tones: items.length
        ? Object.fromEntries(items.map((_, i) => [i, 'visited' as Tone]))
        : { 0: 'muted' },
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

  rec({
    note: `Start with an empty circular deque of capacity ${cap} (head = 0, tail = 0). Modulo arithmetic lets both ends wrap around in O(1).`,
    line: 0,
    arrays: [ringLayer(), logicalLayer(), opsLayer(0)],
    vars: { head, tail, size, cap },
  })

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i]
    if (op.type === 'pushBack') {
      const slot = tail
      ring[slot] = op.val
      const wrapped = slot === cap - 1
      tail = (tail + 1) % cap
      size++
      rec({
        note: wrapped
          ? `pushBack(${op.val}): write ${op.val} at tail = ${slot}; advancing tail wraps around modulo ${cap} to index 0.`
          : `pushBack(${op.val}): write ${op.val} at tail = ${slot} and advance tail to ${tail}.`,
        line: 2,
        arrays: [ringLayer({ [slot]: 'active' }), logicalLayer(), opsLayer(i)],
        vars: { op: opLabels[i], head, tail, size },
      })
    } else if (op.type === 'pushFront') {
      const prevHead = head
      head = (head - 1 + cap) % cap
      ring[head] = op.val
      size++
      const wrapped = prevHead === 0
      rec({
        note: wrapped
          ? `pushFront(${op.val}): stepping head back from 0 wraps around modulo ${cap} to index ${head}, then write ${op.val}.`
          : `pushFront(${op.val}): step head back to ${head} and write ${op.val} at the front.`,
        line: 4,
        arrays: [ringLayer({ [head]: 'active' }), logicalLayer(), opsLayer(i)],
        vars: { op: opLabels[i], head, tail, size },
      })
    } else if (op.type === 'popFront') {
      const slot = head
      const val = ring[slot]!
      ring[slot] = null
      const wrapped = slot === cap - 1
      head = (head + 1) % cap
      size--
      rec({
        note: wrapped
          ? `popFront(): remove ${val} at head = ${slot} (oldest front item) and wrap head around to 0.`
          : `popFront(): remove ${val} at head = ${slot} and advance head to ${head}, freeing slot ${slot}.`,
        line: 6,
        arrays: [ringLayer({ [slot]: 'swap' }), logicalLayer(), opsLayer(i)],
        vars: { op: 'popFront()', popped: val, head, tail, size },
      })
    } else {
      const prevTail = tail
      tail = (tail - 1 + cap) % cap
      const val = ring[tail]!
      ring[tail] = null
      size--
      const wrapped = prevTail === 0
      rec({
        note: wrapped
          ? `popBack(): step tail back from 0, wrapping around to ${tail}, and remove ${val}.`
          : `popBack(): step tail back to ${tail} and remove ${val} from the back.`,
        line: 8,
        arrays: [ringLayer({ [tail]: 'swap' }), logicalLayer(), opsLayer(i)],
        vars: { op: 'popBack()', popped: val, head, tail, size },
      })
    }
  }

  const finalItems = logicalOrder()
  rec({
    note: `All operations complete. Logical deque front-to-back is [${finalItems.join(', ')}] stored across indices ${head}..${(tail - 1 + cap) % cap} without ever shifting elements.`,
    line: 9,
    arrays: [
      ringLayer(
        Object.fromEntries(
          Array.from({ length: size }, (_, k) => [(head + k) % cap, 'done' as Tone]),
        ),
      ),
      {
        label: 'deque',
        values: finalItems,
        tones: Object.fromEntries(finalItems.map((_, k) => [k, 'done' as Tone])),
      },
      opsLayer(ops.length),
    ],
    vars: { head, tail, size },
  })

  return {
    input: 'Capacity-6 circular ring buffer with push/pop at both ends',
    pseudo: [
      'ring ← [null × cap]; head ← 0; tail ← 0; size ← 0',
      'pushBack(x):',
      '  ring[tail] ← x; tail ← (tail + 1) mod cap; size += 1',
      'pushFront(x):',
      '  head ← (head − 1 + cap) mod cap; ring[head] ← x; size += 1',
      'popFront():',
      '  v ← ring[head]; head ← (head + 1) mod cap; size -= 1; return v',
      'popBack():',
      '  tail ← (tail − 1 + cap) mod cap; v ← ring[tail]; size -= 1; return v',
      'done',
    ],
    frames,
  }
}
