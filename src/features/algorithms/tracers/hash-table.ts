import { recorder, type ArrayLayer, type GridLayer, type Tone, type Tracer } from '../trace'

type Op =
  | { type: 'insert'; key: number }
  | { type: 'get'; key: number }
  | { type: 'delete'; key: number }

export const trace: Tracer = () => {
  const { frames, rec } = recorder()
  const M = 5
  const COLS = 4
  const buckets: number[][] = Array.from({ length: M }, () => [])
  const hash = (k: number) => ((k % M) + M) % M

  const ops: Op[] = [
    { type: 'insert', key: 12 },
    { type: 'insert', key: 7 },
    { type: 'insert', key: 19 },
    { type: 'insert', key: 22 },
    { type: 'insert', key: 10 },
    { type: 'insert', key: 14 },
    { type: 'get', key: 22 },
    { type: 'get', key: 17 },
    { type: 'delete', key: 7 },
  ]
  const opLabels = ops.map((o) => `${o.type} ${o.key}`)

  const totalItems = () => buckets.reduce((acc, b) => acc + b.length, 0)

  const gridLayer = (tones: Record<string, Tone> = {}): GridLayer => {
    const cells: (number | null)[][] = buckets.map((b) =>
      Array.from({ length: COLS }, (_, c) => (c < b.length ? b[c] : null)),
    )
    return {
      label: 'buckets (separate chaining, h(k) = k mod 5)',
      cells,
      rowLabels: Array.from({ length: M }, (_, r) => `b${r}`),
      colLabels: Array.from({ length: COLS }, (_, c) => `c${c}`),
      tones,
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
    note: `Start with ${M} empty buckets and hash function h(k) = k mod ${M}. Colliding keys share a bucket chain.`,
    line: 0,
    grid: gridLayer(),
    arrays: [opsLayer(0)],
    vars: { buckets: M, count: 0, load: '0.00' },
  })

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i]
    const b = hash(op.key)
    const chain = buckets[b]

    if (op.type === 'insert') {
      const hadCollision = chain.length > 0
      if (hadCollision) {
        const tones: Record<string, Tone> = {}
        for (let c = 0; c < chain.length; c++) tones[`${b},${c}`] = 'compare'
        rec({
          note: `insert(${op.key}): h(${op.key}) = ${op.key} mod ${M} = ${b}, which already holds [${chain.join(', ')}] — collision.`,
          line: 2,
          grid: gridLayer(tones),
          arrays: [opsLayer(i)],
          vars: { op: opLabels[i], bucket: b, collision: true },
        })
      }
      chain.push(op.key)
      const col = chain.length - 1
      const tones: Record<string, Tone> = {}
      for (let c = 0; c < col; c++) tones[`${b},${c}`] = 'visited'
      tones[`${b},${col}`] = hadCollision ? 'swap' : 'active'
      rec({
        note: hadCollision
          ? `Append ${op.key} to the chain in bucket ${b} at slot ${col}.`
          : `insert(${op.key}): h(${op.key}) = ${b} is empty, so place ${op.key} at bucket ${b}, slot 0.`,
        line: 3,
        grid: gridLayer(tones),
        arrays: [opsLayer(i)],
        vars: { op: opLabels[i], bucket: b, count: totalItems(), load: (totalItems() / M).toFixed(2) },
      })
    } else if (op.type === 'get') {
      let foundAt = -1
      for (let c = 0; c < chain.length; c++) {
        if (chain[c] === op.key) {
          foundAt = c
          rec({
            note: `get(${op.key}): in bucket ${b}, slot ${c} holds ${chain[c]} = ${op.key} — found after ${c + 1} check${c === 0 ? '' : 's'}.`,
            line: 7,
            grid: gridLayer({ [`${b},${c}`]: 'found' }),
            arrays: [opsLayer(i)],
            vars: { op: opLabels[i], bucket: b, probes: c + 1, found: true },
          })
          break
        }
        rec({
          note: `get(${op.key}): h(${op.key}) = ${b}; compare slot ${c} (${chain[c]}) ≠ ${op.key}, continue along the chain.`,
          line: 6,
          grid: gridLayer({ [`${b},${c}`]: 'compare' }),
          arrays: [opsLayer(i)],
          vars: { op: opLabels[i], bucket: b, probes: c + 1 },
        })
      }
      if (foundAt === -1) {
        const tones: Record<string, Tone> = {}
        for (let c = 0; c < chain.length; c++) tones[`${b},${c}`] = 'muted'
        rec({
          note: `get(${op.key}): reached the end of bucket ${b}'s chain without finding ${op.key} — return not found.`,
          line: 8,
          grid: gridLayer(tones),
          arrays: [opsLayer(i)],
          vars: { op: opLabels[i], bucket: b, probes: chain.length, found: false },
        })
      }
    } else {
      let idx = -1
      for (let c = 0; c < chain.length; c++) {
        if (chain[c] === op.key) {
          idx = c
          rec({
            note: `delete(${op.key}): h(${op.key}) = ${b}; found ${op.key} at slot ${c} — remove it from the chain.`,
            line: 10,
            grid: gridLayer({ [`${b},${c}`]: 'swap' }),
            arrays: [opsLayer(i)],
            vars: { op: opLabels[i], bucket: b, slot: c },
          })
          break
        }
        rec({
          note: `delete(${op.key}): h(${op.key}) = ${b}; slot ${c} is ${chain[c]} ≠ ${op.key}, keep scanning.`,
          line: 10,
          grid: gridLayer({ [`${b},${c}`]: 'compare' }),
          arrays: [opsLayer(i)],
          vars: { op: opLabels[i], bucket: b, slot: c },
        })
      }
      if (idx !== -1) {
        chain.splice(idx, 1)
        const tones: Record<string, Tone> = {}
        for (let c = 0; c < chain.length; c++) tones[`${b},${c}`] = 'visited'
        rec({
          note: `Removed ${op.key}; bucket ${b} now holds [${chain.join(', ')}] and total count drops to ${totalItems()}.`,
          line: 11,
          grid: gridLayer(tones),
          arrays: [opsLayer(i)],
          vars: { op: opLabels[i], bucket: b, count: totalItems(), load: (totalItems() / M).toFixed(2) },
        })
      }
    }
  }

  const finalTones: Record<string, Tone> = {}
  buckets.forEach((b, r) => b.forEach((_, c) => { finalTones[`${r},${c}`] = 'done' }))
  rec({
    note: `All operations complete. ${totalItems()} keys remain distributed across ${M} buckets (load factor ${(totalItems() / M).toFixed(2)}).`,
    line: 12,
    grid: gridLayer(finalTones),
    arrays: [opsLayer(ops.length)],
    vars: { count: totalItems(), load: (totalItems() / M).toFixed(2) },
  })

  return {
    input: '5-bucket hash table with h(k) = k mod 5; inserts, collisions, lookup, miss, delete',
    pseudo: [
      'buckets ← [[] for 0..m − 1]',
      'insert(k):',
      '  b ← k mod m',
      '  if k not in buckets[b]: append k to buckets[b]',
      'get(k):',
      '  b ← k mod m',
      '  for x in buckets[b]:',
      '    if x = k: return found',
      '  return not found',
      'delete(k):',
      '  b ← k mod m; scan buckets[b] for k',
      '  unlink k from buckets[b]',
      'done',
    ],
    frames,
  }
}
