import { recorder, treeLayout, type ArrayLayer, type GraphEdge, type GraphLayer, type Tone, type Tracer } from '../trace'

interface HeapItem {
  id: string
  val: number
}

type Op = { type: 'push'; val: number } | { type: 'popMin' }

export const trace: Tracer = () => {
  const { frames, rec } = recorder()
  const heap: HeapItem[] = []
  const extracted: number[] = []
  let seq = 0

  const ops: Op[] = [
    { type: 'push', val: 25 },
    { type: 'push', val: 14 },
    { type: 'push', val: 30 },
    { type: 'push', val: 7 },
    { type: 'push', val: 18 },
    { type: 'push', val: 5 },
    { type: 'popMin' },
    { type: 'popMin' },
  ]
  const opLabels = ops.map((o) => (o.type === 'push' ? `push ${o.val}` : 'popMin'))

  const buildGraph = (
    idxTones: Record<number, Tone> = {},
    highlightEdges: [number, number, Tone][] = [],
  ): GraphLayer => {
    if (heap.length === 0) {
      return {
        label: 'min-heap (tree view)',
        nodes: [{ id: 'empty', x: 50, y: 50, label: '∅' }],
        edges: [],
        nodeTones: { empty: 'muted' },
        plain: true,
      }
    }
    const children: Record<string, (string | null)[]> = {}
    const labels: Record<string, string> = {}
    const badges: Record<string, string> = {}
    const edges: GraphEdge[] = []
    const nodeTones: Record<string, Tone> = {}

    for (let i = 0; i < heap.length; i++) {
      const item = heap[i]
      labels[item.id] = String(item.val)
      badges[item.id] = `[${i}]`
      if (idxTones[i]) nodeTones[item.id] = idxTones[i]
      const l = 2 * i + 1
      const r = 2 * i + 2
      children[item.id] = [l < heap.length ? heap[l].id : null, r < heap.length ? heap[r].id : null]
      if (l < heap.length) edges.push({ from: item.id, to: heap[l].id })
      if (r < heap.length) edges.push({ from: item.id, to: heap[r].id })
    }

    const edgeTones: Record<string, Tone> = {}
    for (const [p, c, tone] of highlightEdges) {
      if (p < heap.length && c < heap.length) {
        edgeTones[`${heap[p].id}-${heap[c].id}`] = tone
      }
    }

    return {
      label: 'min-heap (tree view)',
      nodes: treeLayout(heap[0].id, children, labels),
      edges,
      nodeTones,
      edgeTones,
      badges,
      plain: true,
    }
  }

  const heapArray = (
    tones: Record<number, Tone> = {},
    pointers?: Record<string, number>,
  ): ArrayLayer => ({
    label: 'heap',
    values: heap.length ? heap.map((x) => x.val) : ['∅'],
    ids: heap.length ? heap.map((x) => x.id) : ['empty'],
    tones: heap.length ? tones : { 0: 'muted' },
    pointers: heap.length ? pointers : undefined,
  })

  const opsLayer = (idx: number): ArrayLayer => ({
    label: 'ops',
    values: opLabels,
    tones: Object.fromEntries(
      ops.map((_, i) => [i, (i < idx ? 'visited' : i === idx ? 'active' : 'frontier') as Tone]),
    ),
    pointers: idx < ops.length ? { op: idx } : undefined,
  })

  rec({
    note: 'Start with an empty binary min-heap. Every parent at index p is ≤ its children at 2p+1 and 2p+2.',
    line: 0,
    graph: buildGraph(),
    arrays: [heapArray(), opsLayer(0)],
    vars: { size: 0 },
  })

  for (let opIdx = 0; opIdx < ops.length; opIdx++) {
    const op = ops[opIdx]
    if (op.type === 'push') {
      const item: HeapItem = { id: `h${seq++}_${op.val}`, val: op.val }
      heap.push(item)
      let i = heap.length - 1
      rec({
        note: `push(${op.val}): append ${op.val} at leaf index ${i} to keep the tree complete.`,
        line: 2,
        graph: buildGraph({ [i]: 'active' }),
        arrays: [heapArray({ [i]: 'active' }, { i }), opsLayer(opIdx)],
        vars: { op: opLabels[opIdx], i, size: heap.length },
      })

      while (i > 0) {
        const p = Math.floor((i - 1) / 2)
        if (heap[i].val < heap[p].val) {
          rec({
            note: `Compare child ${heap[i].val} (index ${i}) with parent ${heap[p].val} (index ${p}): ${heap[i].val} < ${heap[p].val}, so sift up.`,
            line: 4,
            graph: buildGraph({ [i]: 'active', [p]: 'compare' }, [[p, i, 'compare']]),
            arrays: [heapArray({ [i]: 'active', [p]: 'compare' }, { p, i }), opsLayer(opIdx)],
            vars: { op: opLabels[opIdx], i, parent: p },
          })
          ;[heap[i], heap[p]] = [heap[p], heap[i]]
          rec({
            note: `Swapped ${heap[p].val} up into index ${p} and moved ${heap[i].val} down to index ${i}.`,
            line: 5,
            graph: buildGraph({ [p]: 'swap', [i]: 'visited' }, [[p, i, 'swap']]),
            arrays: [heapArray({ [p]: 'swap', [i]: 'visited' }, { i: p }), opsLayer(opIdx)],
            vars: { op: opLabels[opIdx], i: p },
          })
          i = p
        } else {
          rec({
            note: `Compare ${heap[i].val} with parent ${heap[p].val}: ${heap[i].val} ≥ ${heap[p].val}, so the min-heap invariant holds.`,
            line: 4,
            graph: buildGraph({ [i]: 'visited', [p]: 'compare' }, [[p, i, 'visited']]),
            arrays: [heapArray({ [i]: 'visited', [p]: 'compare' }, { p, i }), opsLayer(opIdx)],
            vars: { op: opLabels[opIdx], i, parent: p },
          })
          break
        }
      }
    } else {
      const minItem = heap[0]
      extracted.push(minItem.val)
      const lastIdx = heap.length - 1
      rec({
        note: `popMin(): minimum is always at the root (${minItem.val}). Move last leaf ${heap[lastIdx].val} (index ${lastIdx}) to the root to preserve completeness.`,
        line: 7,
        graph: buildGraph({ 0: 'found', [lastIdx]: 'swap' }),
        arrays: [heapArray({ 0: 'found', [lastIdx]: 'swap' }, { min: 0, last: lastIdx }), opsLayer(opIdx)],
        vars: { op: 'popMin', extracted: minItem.val, size: heap.length },
      })

      const moved = heap.pop()!
      if (heap.length > 0) {
        heap[0] = moved
        let i = 0
        rec({
          note: `${moved.val} sits at the root; sift it down by repeatedly swapping with its smaller child.`,
          line: 8,
          graph: buildGraph({ 0: 'active' }),
          arrays: [heapArray({ 0: 'active' }, { i: 0 }), opsLayer(opIdx)],
          vars: { op: 'popMin', extracted: minItem.val, i: 0, size: heap.length },
        })

        while (true) {
          const l = 2 * i + 1
          const r = 2 * i + 2
          if (l >= heap.length) break
          const small = r < heap.length && heap[r].val < heap[l].val ? r : l
          if (heap[small].val < heap[i].val) {
            rec({
              note: `Smaller child of ${heap[i].val} is ${heap[small].val} (index ${small}). Since ${heap[small].val} < ${heap[i].val}, swap them.`,
              line: 10,
              graph: buildGraph(
                { [i]: 'active', [small]: 'compare', ...(r < heap.length && r !== small ? { [r]: 'frontier' } : {}), ...(l !== small ? { [l]: 'frontier' } : {}) },
                [[i, small, 'compare']],
              ),
              arrays: [heapArray({ [i]: 'active', [small]: 'compare' }, { i, child: small }), opsLayer(opIdx)],
              vars: { op: 'popMin', i, smallerChild: heap[small].val },
            })
            ;[heap[i], heap[small]] = [heap[small], heap[i]]
            rec({
              note: `Swapped ${heap[i].val} up to index ${i} and ${heap[small].val} down to index ${small}.`,
              line: 11,
              graph: buildGraph({ [i]: 'visited', [small]: 'swap' }, [[i, small, 'swap']]),
              arrays: [heapArray({ [i]: 'visited', [small]: 'swap' }, { i: small }), opsLayer(opIdx)],
              vars: { op: 'popMin', i: small },
            })
            i = small
          } else {
            rec({
              note: `${heap[i].val} ≤ smaller child ${heap[small].val}, so sift-down stops at index ${i}.`,
              line: 10,
              graph: buildGraph({ [i]: 'visited', [small]: 'compare' }, [[i, small, 'visited']]),
              arrays: [heapArray({ [i]: 'visited', [small]: 'compare' }, { i }), opsLayer(opIdx)],
              vars: { op: 'popMin', i },
            })
            break
          }
        }
      }
    }
  }

  rec({
    note: `All operations complete. Extracted minimums in sorted order [${extracted.join(', ')}]; remaining heap root is ${heap[0].val}.`,
    line: 12,
    graph: buildGraph(Object.fromEntries(heap.map((_, i) => [i, 'done' as Tone]))),
    arrays: [
      heapArray(Object.fromEntries(heap.map((_, i) => [i, 'done' as Tone]))),
      { label: 'popped', values: extracted, tones: Object.fromEntries(extracted.map((_, i) => [i, 'found' as Tone])) },
    ],
    vars: { root: heap[0].val, size: heap.length, extracted: extracted.join(', ') },
  })

  return {
    input: 'Empty min-heap; push 25, 14, 30, 7, 18, 5, then popMin twice',
    pseudo: [
      'heap ← []',
      'push(x):',
      '  heap.append(x); i ← len − 1',
      '  while i > 0:',
      '    p ← (i − 1) / 2; if heap[i] ≥ heap[p]: break',
      '    swap(heap[i], heap[p]); i ← p',
      'popMin():',
      '  min ← heap[0]; heap[0] ← heap.pop()',
      '  i ← 0',
      '  while 2i + 1 < len:',
      '    c ← smaller child of i; if heap[i] ≤ heap[c]: break',
      '    swap(heap[i], heap[c]); i ← c',
      'done',
    ],
    frames,
  }
}
