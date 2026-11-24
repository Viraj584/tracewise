import { recorder, type ArrayLayer, type GraphEdge, type GraphNode, type Tone, type Tracer } from '../trace'

interface CacheNode {
  key: string
  val: number
  prev: CacheNode | null
  next: CacheNode | null
}

type Op =
  | { type: 'put'; key: string; val: number }
  | { type: 'get'; key: string }

export const trace: Tracer = () => {
  const { frames, rec } = recorder()
  const cap = 3
  const map = new Map<string, CacheNode>()
  let head: CacheNode | null = null // MRU
  let tail: CacheNode | null = null // LRU
  const allKeys = ['A', 'B', 'C', 'D', 'E']

  const ops: Op[] = [
    { type: 'put', key: 'A', val: 1 },
    { type: 'put', key: 'B', val: 2 },
    { type: 'put', key: 'C', val: 3 },
    { type: 'get', key: 'A' },
    { type: 'put', key: 'D', val: 4 },
    { type: 'get', key: 'B' },
    { type: 'put', key: 'A', val: 9 },
    { type: 'put', key: 'E', val: 5 },
  ]
  const opLabels = ops.map((o) => (o.type === 'put' ? `put(${o.key},${o.val})` : `get(${o.key})`))

  const order = (): CacheNode[] => {
    const out: CacheNode[] = []
    let cur = head
    while (cur) {
      out.push(cur)
      cur = cur.next
    }
    return out
  }

  const removeNode = (node: CacheNode) => {
    if (node.prev) node.prev.next = node.next
    else head = node.next
    if (node.next) node.next.prev = node.prev
    else tail = node.prev
    node.prev = null
    node.next = null
  }

  const insertFront = (node: CacheNode) => {
    node.prev = null
    node.next = head
    if (head) head.prev = node
    head = node
    if (!tail) tail = node
  }

  const buildGraph = (nodeTones: Record<string, Tone> = {}, edgeTones: Record<string, Tone> = {}) => {
    const list = order()
    if (list.length === 0) {
      return {
        label: 'recency list (MRU → LRU)',
        nodes: [{ id: 'empty', x: 50, y: 50, label: '∅' }],
        edges: [],
        nodeTones: { empty: 'muted' as Tone },
      }
    }
    const n = list.length
    const nodes: GraphNode[] = list.map((node, i) => ({
      id: node.key,
      x: n === 1 ? 50 : 18 + (i * 64) / (n - 1),
      y: 52,
      label: `${node.key}:${node.val}`,
    }))
    const edges: GraphEdge[] = []
    for (let i = 0; i < n - 1; i++) {
      edges.push({ from: list[i].key, to: list[i + 1].key, directed: true })
    }
    const badges: Record<string, string> = {}
    if (n === 1) {
      badges[list[0].key] = 'MRU/LRU'
    } else {
      badges[list[0].key] = 'MRU'
      badges[list[n - 1].key] = 'LRU'
    }
    return {
      label: 'recency list (MRU → LRU)',
      nodes,
      edges,
      nodeTones,
      edgeTones,
      badges,
    }
  }

  const mapLayer = (highlightKey?: string, tone: Tone = 'compare'): ArrayLayer => ({
    label: 'map',
    values: allKeys.map((k) => {
      const n = map.get(k)
      return n ? n.val : '—'
    }),
    indexLabels: allKeys,
    tones: Object.fromEntries(
      allKeys.map((k, i) => [
        i,
        (k === highlightKey ? tone : map.has(k) ? 'visited' : 'muted') as Tone,
      ]),
    ),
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
    note: `Start with an empty LRU cache of capacity ${cap}. A hash map gives O(1) lookup and a doubly linked list tracks recency from MRU to LRU.`,
    line: 0,
    graph: buildGraph(),
    arrays: [mapLayer(), opsLayer(0)],
    vars: { size: 0, cap },
  })

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i]
    if (op.type === 'get') {
      const node = map.get(op.key)
      if (!node) {
        rec({
          note: `get(${op.key}): key ${op.key} is not in the map (evicted or unseen) — cache miss, return −1.`,
          line: 2,
          graph: buildGraph(),
          arrays: [mapLayer(op.key, 'muted'), opsLayer(i)],
          vars: { op: opLabels[i], hit: false, result: -1 },
        })
      } else {
        rec({
          note: `get(${op.key}): cache hit in map (value ${node.val}). Move ${op.key} to the MRU front so it is not evicted soon.`,
          line: 3,
          graph: buildGraph({ [node.key]: 'compare' }),
          arrays: [mapLayer(node.key, 'found'), opsLayer(i)],
          vars: { op: opLabels[i], hit: true, result: node.val },
        })
        removeNode(node)
        insertFront(node)
        rec({
          note: `Promoted ${node.key}:${node.val} to MRU. Order is now ${order().map((x) => x.key).join(' → ')}.`,
          line: 4,
          graph: buildGraph({ [node.key]: 'found' }),
          arrays: [mapLayer(node.key, 'found'), opsLayer(i)],
          vars: { op: opLabels[i], mru: head!.key, lru: tail!.key, result: node.val },
        })
      }
    } else {
      const existing = map.get(op.key)
      if (existing) {
        const oldVal = existing.val
        existing.val = op.val
        rec({
          note: `put(${op.key}, ${op.val}): key ${op.key} is already cached (was ${oldVal}). Update its value to ${op.val} and move it to MRU.`,
          line: 6,
          graph: buildGraph({ [existing.key]: 'swap' }),
          arrays: [mapLayer(existing.key, 'swap'), opsLayer(i)],
          vars: { op: opLabels[i], updated: op.key, size: map.size },
        })
        removeNode(existing)
        insertFront(existing)
        rec({
          note: `${existing.key}:${existing.val} is now at MRU. Order: ${order().map((x) => x.key).join(' → ')}.`,
          line: 7,
          graph: buildGraph({ [existing.key]: 'active' }),
          arrays: [mapLayer(existing.key, 'active'), opsLayer(i)],
          vars: { op: opLabels[i], mru: head!.key, lru: tail!.key, size: map.size },
        })
      } else {
        if (map.size === cap) {
          const victim = tail!
          rec({
            note: `put(${op.key}, ${op.val}): cache is full (${map.size}/${cap}). Evict the LRU tail ${victim.key}:${victim.val} from list and map.`,
            line: 9,
            graph: buildGraph({ [victim.key]: 'swap' }),
            arrays: [mapLayer(victim.key, 'swap'), opsLayer(i)],
            vars: { op: opLabels[i], evict: victim.key, size: map.size },
          })
          removeNode(victim)
          map.delete(victim.key)
        }
        const fresh: CacheNode = { key: op.key, val: op.val, prev: null, next: null }
        insertFront(fresh)
        map.set(op.key, fresh)
        rec({
          note: `Insert ${op.key}:${op.val} at the MRU front and store its pointer in the map (size ${map.size}/${cap}).`,
          line: 10,
          graph: buildGraph({ [fresh.key]: 'active' }),
          arrays: [mapLayer(fresh.key, 'active'), opsLayer(i)],
          vars: { op: opLabels[i], mru: head!.key, lru: tail!.key, size: map.size },
        })
      }
    }
  }

  const finalList = order()
  rec({
    note: `All operations complete. Final cache (MRU → LRU) holds ${finalList.map((n) => `${n.key}:${n.val}`).join(' → ')}.`,
    line: 11,
    graph: buildGraph(
      Object.fromEntries(finalList.map((n) => [n.key, 'done' as Tone])),
      Object.fromEntries(finalList.slice(0, -1).map((n, idx) => [`${n.key}-${finalList[idx + 1].key}`, 'done' as Tone])),
    ),
    arrays: [mapLayer(), opsLayer(ops.length)],
    vars: { size: map.size, mru: head!.key, lru: tail!.key },
  })

  return {
    input: 'Capacity-3 LRU cache; puts, hits, miss, update, and evictions',
    pseudo: [
      'map ← {}; list ← empty doubly linked list (cap = 3)',
      'get(k):',
      '  if k not in map: return −1',
      '  move map[k] to MRU front',
      '  return map[k].val',
      'put(k, v):',
      '  if k in map: update val',
      '    move map[k] to MRU front; return',
      '  if size = cap:',
      '    evict LRU tail from list and map',
      '  insert Node(k, v) at MRU front; map[k] ← node',
      'done',
    ],
    frames,
  }
}
