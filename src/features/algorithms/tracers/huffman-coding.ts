import { recorder, type ArrayLayer, type GraphEdge, type GraphNode, type Tone, type Tracer } from '../trace'

interface HNode {
  id: string
  label: string
  freq: number
  char?: string
  left: HNode | null
  right: HNode | null
}

export const trace: Tracer = () => {
  const inputFreqs: [string, number][] = [
    ['A', 20],
    ['B', 8],
    ['C', 6],
    ['D', 5],
    ['E', 3],
    ['F', 2],
  ]
  const chars = inputFreqs.map(([c]) => c)
  const totalFreq = inputFreqs.reduce((s, [, f]) => s + f, 0)

  const heap: HNode[] = inputFreqs.map(([c, f]) => ({
    id: `L_${c}`,
    label: c,
    freq: f,
    char: c,
    left: null,
    right: null,
  }))
  const sortHeap = () => heap.sort((a, b) => a.freq - b.freq || a.id.localeCompare(b.id))
  sortHeap()

  const codes: Record<string, string> = {}
  const { frames, rec } = recorder()

  const buildForest = (
    nodeTones: Record<string, Tone> = {},
    edgeTones: Record<string, Tone> = {},
    showBits = false,
  ) => {
    const order: { node: HNode; depth: number }[] = []
    const edges: GraphEdge[] = []
    let maxD = 0

    const walk = (n: HNode, d: number) => {
      maxD = Math.max(maxD, d)
      if (n.left) {
        edges.push({ from: n.id, to: n.left.id, w: showBits ? '0' : undefined })
        walk(n.left, d + 1)
      }
      order.push({ node: n, depth: d })
      if (n.right) {
        edges.push({ from: n.id, to: n.right.id, w: showBits ? '1' : undefined })
        walk(n.right, d + 1)
      }
    }
    for (const root of heap) walk(root, 0)

    const count = order.length
    const nodes: GraphNode[] = order.map(({ node, depth }, i) => ({
      id: node.id,
      x: count === 1 ? 50 : 6 + (i * 88) / (count - 1),
      y: maxD === 0 ? 50 : 12 + (depth * 76) / maxD,
      label: node.char ? node.char : String(node.freq),
    }))
    const badges: Record<string, string> = {}
    for (const { node } of order) {
      if (node.char) badges[node.id] = codes[node.char] ?? String(node.freq)
      else badges[node.id] = String(node.freq)
    }

    return {
      label: showBits ? 'Huffman tree (0 = left, 1 = right)' : 'Huffman forest (min-heap trees)',
      nodes,
      edges,
      nodeTones,
      edgeTones,
      badges,
      plain: true,
    }
  }

  const heapArray = (hiCount = 0, newId?: string): ArrayLayer => ({
    label: 'heap',
    values: heap.map((n) => `${n.label}:${n.freq}`),
    tones: Object.fromEntries(
      heap.map((n, i) => [
        i,
        (n.id === newId ? 'swap' : i < hiCount ? 'compare' : 'frontier') as Tone,
      ]),
    ),
  })

  const codeArray = (activeChar?: string, allFound = false): ArrayLayer => ({
    label: 'code',
    values: chars.map((c) => codes[c] ?? '—'),
    indexLabels: chars,
    tones: Object.fromEntries(
      chars.map((c, i) => [
        i,
        (allFound ? 'found' : c === activeChar ? 'found' : c in codes ? 'done' : 'muted') as Tone,
      ]),
    ),
  })

  rec({
    note: `Push all ${chars.length} symbols into a min-heap ordered by frequency. Repeatedly merge the two lightest trees so rare symbols end up deepest.`,
    line: 0,
    graph: buildForest(),
    arrays: [heapArray()],
    vars: { trees: heap.length, totalFreq },
  })

  let step = 0
  while (heap.length > 1) {
    step++
    const left = heap[0]
    const right = heap[1]
    rec({
      note: `Merge ${step}: the two lightest roots in the heap are ${left.label} (${left.freq}) and ${right.label} (${right.freq}). Pop both.`,
      line: 2,
      graph: buildForest({ [left.id]: 'compare', [right.id]: 'compare' }),
      arrays: [heapArray(2)],
      vars: { merge: step, left: `${left.label}:${left.freq}`, right: `${right.label}:${right.freq}` },
    })

    heap.splice(0, 2)
    const parent: HNode = {
      id: `M${step}`,
      label: `M${step}`,
      freq: left.freq + right.freq,
      left,
      right,
    }
    heap.push(parent)
    sortHeap()

    rec({
      note: `Combine ${left.label} (${left.freq}) and ${right.label} (${right.freq}) under internal node ${parent.freq}, then push it back into the min-heap.`,
      line: 4,
      graph: buildForest(
        { [parent.id]: 'swap', [left.id]: 'visited', [right.id]: 'visited' },
        { [`${parent.id}-${left.id}`]: 'swap', [`${parent.id}-${right.id}`]: 'swap' },
      ),
      arrays: [heapArray(0, parent.id)],
      vars: { merge: step, newFreq: parent.freq, treesLeft: heap.length },
    })
  }

  // walk tree to assign prefix-free binary codes
  const root = heap[0]
  const pathNodes: string[] = []
  const pathEdges: string[] = []
  const assign = (n: HNode, prefix: string) => {
    pathNodes.push(n.id)
    if (n.char) {
      codes[n.char] = prefix
      const nt: Record<string, Tone> = Object.fromEntries(pathNodes.map((id) => [id, 'active' as Tone]))
      nt[n.id] = 'found'
      const et: Record<string, Tone> = Object.fromEntries(pathEdges.map((k) => [k, 'found' as Tone]))
      rec({
        note: `Root-to-leaf path for ${n.char} (freq ${n.freq}) spells code ${prefix} (${prefix.length} bit${prefix.length === 1 ? '' : 's'}).`,
        line: 7,
        graph: buildForest(nt, et, true),
        arrays: [codeArray(n.char)],
        vars: { symbol: n.char, freq: n.freq, code: prefix },
      })
    } else {
      if (n.left) {
        pathEdges.push(`${n.id}-${n.left.id}`)
        assign(n.left, `${prefix}0`)
        pathEdges.pop()
      }
      if (n.right) {
        pathEdges.push(`${n.id}-${n.right.id}`)
        assign(n.right, `${prefix}1`)
        pathEdges.pop()
      }
    }
    pathNodes.pop()
  }
  assign(root, '')

  const huffmanBits = inputFreqs.reduce((sum, [c, f]) => sum + f * codes[c].length, 0)
  const fixedBits = totalFreq * 3
  const leafFound = Object.fromEntries(chars.map((c) => [`L_${c}`, 'found' as Tone]))
  rec({
    note: `Done: prefix-free codes use ${huffmanBits} total bits vs ${fixedBits} bits for fixed 3-bit codes. Frequent A gets 1 bit (0), while rare E and F get 4 bits.`,
    line: 9,
    graph: buildForest(leafFound, {}, true),
    arrays: [codeArray(undefined, true)],
    vars: { huffmanBits, fixedBits, savedBits: fixedBits - huffmanBits },
  })

  return {
    input: '6 symbols with frequencies A:20, B:8, C:6, D:5, E:3, F:2',
    pseudo: [
      'push leaf(char, freq) for each symbol into min-heap',
      'while heap.size > 1:',
      '  left ← popMin(heap); right ← popMin(heap)',
      '  node ← Node(freq = left.freq + right.freq, left, right)',
      '  push(heap, node)',
      'root ← heap[0]',
      'traverse(root, prefix):',
      '  if leaf: code[char] ← prefix',
      '  else: traverse(left, prefix+"0"); traverse(right, prefix+"1")',
      'return code',
    ],
    frames,
  }
}
