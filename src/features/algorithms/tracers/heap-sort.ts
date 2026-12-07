import { recorder, treeLayout, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = (input) => {
  const vals = input?.array?.length ? [...input.array] : [4, 7, 2, 9, 1, 6, 5]
  let items = vals.map((v, id) => ({ v, id }))
  const n = items.length
  const { frames, rec } = recorder()

  const buildGraph = (heapSize: number, tones: Record<number, Tone>) => {
    const children: Record<string, (string | null)[]> = {}
    const labels: Record<string, number> = {}
    const badges: Record<string, string> = {}
    const edges: GraphEdge[] = []
    const nodeTones: Record<string, Tone> = {}
    for (let i = 0; i < heapSize; i++) {
      const id = `n${i}`
      labels[id] = items[i].v
      badges[id] = `[${i}]`
      if (tones[i]) nodeTones[id] = tones[i]
      const l = 2 * i + 1
      const r = 2 * i + 2
      const kids: (string | null)[] = []
      if (l < heapSize) {
        kids.push(`n${l}`)
        edges.push({ from: id, to: `n${l}` })
      }
      if (r < heapSize) {
        kids.push(`n${r}`)
        edges.push({ from: id, to: `n${r}` })
      }
      if (kids.length) children[id] = kids
    }
    return {
      label: `max-heap (size ${heapSize})`,
      nodes: treeLayout('n0', children, labels),
      edges,
      nodeTones,
      badges,
      plain: true,
    }
  }

  const arrLayer = (heapSize: number, tones: Record<number, Tone>, pointers: Record<string, number> = {}) => {
    const t: Record<number, Tone> = {}
    for (let k = heapSize; k < n; k++) t[k] = 'done'
    return {
      label: 'a',
      values: items.map((x) => x.v),
      ids: items.map((x) => x.id),
      bars: true,
      tones: { ...t, ...tones },
      pointers,
      ranges: heapSize > 0 ? [{ from: 0, to: heapSize - 1, tone: 'frontier' as Tone, label: 'heap' }] : [],
    }
  }

  rec({
    note: 'Heapsort treats the array as a complete binary tree: node i has children 2i+1 and 2i+2. First build a max-heap bottom up.',
    line: 0,
    graph: buildGraph(n, {}),
    arrays: [arrLayer(n, {})],
    vars: { phase: 'build', heapSize: n },
  })

  const siftDown = (start: number, heapSize: number, phase: string) => {
    let i = start
    while (true) {
      const l = 2 * i + 1
      const r = 2 * i + 2
      let largest = i
      if (l < heapSize && items[l].v > items[largest].v) largest = l
      if (r < heapSize && items[r].v > items[largest].v) largest = r

      if (largest === i) {
        const cmpTones: Record<number, Tone> = { [i]: 'visited' }
        if (l < heapSize) cmpTones[l] = 'compare'
        if (r < heapSize) cmpTones[r] = 'compare'
        rec({
          note: `Node [${i}] = ${items[i].v} is already ≥ its children, so sift-down stops here.`,
          line: 9,
          graph: buildGraph(heapSize, cmpTones),
          arrays: [arrLayer(heapSize, cmpTones, { i })],
          vars: { phase, heapSize, i },
        })
        break
      }

      const cmpTones: Record<number, Tone> = { [i]: 'active', [largest]: 'compare' }
      rec({
        note: `Child [${largest}] = ${items[largest].v} > parent [${i}] = ${items[i].v}: swap them to restore the max-heap rule.`,
        line: 8,
        graph: buildGraph(heapSize, cmpTones),
        arrays: [arrLayer(heapSize, cmpTones, { i, child: largest })],
        vars: { phase, heapSize, i, largest },
      })

      ;[items[i], items[largest]] = [items[largest], items[i]]
      items = [...items]
      const swpTones: Record<number, Tone> = { [i]: 'swap', [largest]: 'swap' }
      rec({
        note: `Swapped ${items[i].v} up to [${i}] and ${items[largest].v} down to [${largest}]. Continue sifting from [${largest}].`,
        line: 8,
        graph: buildGraph(heapSize, swpTones),
        arrays: [arrLayer(heapSize, swpTones, { i: largest })],
        vars: { phase, heapSize, i: largest },
      })
      i = largest
    }
  }

  // Phase 1: build max-heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    rec({
      note: `Build heap: sift down internal node [${i}] = ${items[i].v}.`,
      line: 1,
      graph: buildGraph(n, { [i]: 'active' }),
      arrays: [arrLayer(n, { [i]: 'active' }, { i })],
      vars: { phase: 'build', heapSize: n, i },
    })
    siftDown(i, n, 'build')
  }

  rec({
    note: `Max-heap built: the largest value ${items[0].v} sits at root [0]. Now repeatedly swap the root to the end and shrink the heap.`,
    line: 2,
    graph: buildGraph(n, { 0: 'found' }),
    arrays: [arrLayer(n, { 0: 'found' }, { max: 0 })],
    vars: { phase: 'extract', heapSize: n, max: items[0].v },
  })

  // Phase 2: extract max one by one
  for (let end = n - 1; end > 0; end--) {
    const maxVal = items[0].v
    const lastVal = items[end].v
    ;[items[0], items[end]] = [items[end], items[0]]
    items = [...items]
    rec({
      note: `Swap max ${maxVal} to its final slot [${end}] and move ${lastVal} to root [0]. Shrink heap size to ${end}.`,
      line: 3,
      graph: buildGraph(end, { 0: 'swap' }),
      arrays: [arrLayer(end, { 0: 'swap', [end]: 'done' }, { root: 0, end })],
      vars: { phase: 'extract', heapSize: end, locked: maxVal },
    })
    if (end > 1) {
      siftDown(0, end, 'extract')
    }
  }

  rec({
    note: `Heapsort complete: every maximum was extracted in order, leaving [${items.map((x) => x.v).join(', ')}] sorted in-place.`,
    line: 5,
    arrays: [arrLayer(0, Object.fromEntries(items.map((_, k) => [k, 'done' as Tone])))],
    vars: { sorted: true },
  })

  return {
    input: `Array of ${n} numbers: [${vals.join(', ')}]`,
    pseudo: [
      'for i ← ⌊n/2⌋ − 1 down to 0:',
      '  siftDown(i, n)',
      'for end ← n − 1 down to 1:',
      '  swap(a[0], a[end])',
      '  siftDown(0, end)',
      'return a',
      '',
      'function siftDown(i, size):',
      '  swap a[i] with larger child while child > a[i]',
      '  stop when a[i] ≥ both children',
    ],
    frames,
  }
}
