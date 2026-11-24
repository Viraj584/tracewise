import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const { frames, rec } = recorder()
  let cap = 2
  let size = 0
  let buf: (number | null)[] = Array(cap).fill(null)
  let totalCopies = 0

  const ops = ['push 10', 'push 20', 'push 30', 'push 40', 'push 50', 'get[2]', 'pop']

  const bufLayer = (
    arr: (number | null)[],
    used: number,
    tones: Record<number, Tone> = {},
    pointers?: Record<string, number>,
    label = 'buf',
  ): ArrayLayer => {
    const merged: Record<number, Tone> = {}
    for (let i = used; i < arr.length; i++) merged[i] = 'muted'
    Object.assign(merged, tones)
    return {
      label,
      values: [...arr],
      tones: merged,
      pointers,
      ranges: used > 0 ? [{ from: 0, to: used - 1, tone: 'visited', label: `len=${used}` }] : undefined,
    }
  }

  const opsLayer = (idx: number): ArrayLayer => ({
    label: 'ops',
    values: ops,
    tones: Object.fromEntries(
      ops.map((_, i) => [i, (i < idx ? 'visited' : i === idx ? 'active' : 'frontier') as Tone]),
    ),
    pointers: idx < ops.length ? { op: idx } : undefined,
  })

  rec({
    note: 'Start with an empty dynamic array backed by a contiguous buffer of capacity 2.',
    line: 0,
    arrays: [bufLayer(buf, size, {}, { size }), opsLayer(0)],
    vars: { size, cap, copies: totalCopies },
  })

  const pushValues = [10, 20, 30, 40, 50]
  for (let opIdx = 0; opIdx < pushValues.length; opIdx++) {
    const val = pushValues[opIdx]
    if (size === cap) {
      const newCap = cap * 2
      const next: (number | null)[] = Array(newCap).fill(null)
      rec({
        note: `push(${val}): size ${size} equals capacity ${cap}, so allocate a new buffer of double capacity ${newCap}.`,
        line: 2,
        arrays: [
          bufLayer(buf, size, Object.fromEntries(Array.from({ length: size }, (_, i) => [i, 'compare' as Tone])), { size }),
          bufLayer(next, 0, {}, undefined, 'next'),
          opsLayer(opIdx),
        ],
        vars: { op: `push(${val})`, size, cap, newCap, copies: totalCopies },
      })

      for (let i = 0; i < size; i++) {
        next[i] = buf[i]
        totalCopies++
        rec({
          note: `Copy ${buf[i]} from old index ${i} into the new buffer at index ${i}.`,
          line: 4,
          arrays: [
            bufLayer(buf, size, { [i]: 'compare' }, { i }),
            bufLayer(next, i + 1, { [i]: 'swap' }, { i }, 'next'),
            opsLayer(opIdx),
          ],
          vars: { op: `push(${val})`, i, copied: buf[i]!, copies: totalCopies },
        })
      }

      buf = next
      cap = newCap
      rec({
        note: `Swap to the new buffer of capacity ${cap}; the old buffer is freed and room is open at index ${size}.`,
        line: 5,
        arrays: [bufLayer(buf, size, {}, { size }), opsLayer(opIdx)],
        vars: { size, cap, copies: totalCopies },
      })
    }

    buf[size] = val
    const written = size
    size++
    rec({
      note: `Write ${val} at index ${written} in O(1) time and increment size to ${size} (capacity ${cap}).`,
      line: 6,
      arrays: [bufLayer(buf, size, { [written]: 'active' }, { size }), opsLayer(opIdx)],
      vars: { op: `push(${val})`, size, cap, copies: totalCopies },
    })
  }

  // get[2]
  const queryIdx = 2
  rec({
    note: `get(${queryIdx}): jump straight to base + ${queryIdx} in O(1) and read ${buf[queryIdx]}.`,
    line: 8,
    arrays: [bufLayer(buf, size, { [queryIdx]: 'found' }, { i: queryIdx }), opsLayer(5)],
    vars: { op: 'get(2)', value: buf[queryIdx]!, size, cap },
  })

  // pop()
  const poppedIdx = size - 1
  const popped = buf[poppedIdx]!
  rec({
    note: `pop(): read the last element ${popped} at index ${poppedIdx} before shrinking size.`,
    line: 9,
    arrays: [bufLayer(buf, size, { [poppedIdx]: 'compare' }, { last: poppedIdx }), opsLayer(6)],
    vars: { op: 'pop()', popped, size, cap },
  })
  buf[poppedIdx] = null
  size--
  rec({
    note: `Decrement size to ${size} and clear slot ${poppedIdx}; capacity stays ${cap} so future pushes avoid immediate reallocation.`,
    line: 10,
    arrays: [bufLayer(buf, size, { [poppedIdx]: 'muted' }, { size }), opsLayer(6)],
    vars: { popped, size, cap, copies: totalCopies },
  })

  rec({
    note: `All operations complete: 5 pushes needed only ${totalCopies} resize copies total, keeping push amortized O(1) and leaving [${buf.slice(0, size).join(', ')}] in capacity ${cap}.`,
    line: 11,
    arrays: [
      bufLayer(
        buf,
        size,
        Object.fromEntries(Array.from({ length: size }, (_, i) => [i, 'done' as Tone])),
        { size },
      ),
      opsLayer(ops.length),
    ],
    vars: { size, cap, totalCopies },
  })

  return {
    input: 'Start with cap = 2; run push 10..50, get[2], pop',
    pseudo: [
      'buf ← alloc(cap = 2); size ← 0',
      'push(x):',
      '  if size = cap:  next ← alloc(2 · cap)',
      '    for i ← 0 to size − 1:',
      '      next[i] ← buf[i]',
      '    buf ← next; cap ← 2 · cap',
      '  buf[size] ← x; size ← size + 1',
      'get(i):',
      '  return buf[i]',
      'pop():',
      '  size ← size − 1; return buf[size]',
      'done',
    ],
    frames,
  }
}
