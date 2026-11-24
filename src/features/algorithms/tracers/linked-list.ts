import { recorder, type ArrayLayer, type GraphEdge, type GraphNode, type Tone, type Tracer } from '../trace'

interface ListNode {
  id: string
  val: number
  next: ListNode | null
}

export const trace: Tracer = () => {
  const { frames, rec } = recorder()
  let head: ListNode | null = null
  const ops = ['pushFront(20)', 'pushFront(10)', 'pushBack(40)', 'insertAfter(20,30)', 'find(30)', 'delete(20)']

  const listNodes = (): ListNode[] => {
    const out: ListNode[] = []
    let cur = head
    while (cur) {
      out.push(cur)
      cur = cur.next
    }
    return out
  }

  const buildGraph = (
    nodeTones: Record<string, Tone> = {},
    edgeTones: Record<string, Tone> = {},
    badges: Record<string, string> = {},
    extra?: { node: ListNode; x: number; y: number; tone?: Tone; extraEdge?: { from: string; to: string; tone?: Tone } },
  ) => {
    const chain = listNodes()
    const total = chain.length + 1 // +1 for null sentinel
    const nodes: GraphNode[] = chain.map((n, i) => ({
      id: n.id,
      x: total === 1 ? 50 : 10 + (i * 80) / (total - 1),
      y: 55,
      label: String(n.val),
    }))
    nodes.push({
      id: 'null',
      x: total === 1 ? 50 : 90,
      y: 55,
      label: '∅',
    })

    const edges: GraphEdge[] = []
    for (const n of chain) {
      edges.push({ from: n.id, to: n.next ? n.next.id : 'null', directed: true })
    }

    const mergedTones: Record<string, Tone> = { null: 'muted', ...nodeTones }
    const mergedEdges: Record<string, Tone> = { ...edgeTones }
    const mergedBadges: Record<string, string> = { ...badges }
    if (head && !mergedBadges[head.id]) mergedBadges[head.id] = 'head'

    if (extra) {
      nodes.push({ id: extra.node.id, x: extra.x, y: extra.y, label: String(extra.node.val) })
      if (extra.tone) mergedTones[extra.node.id] = extra.tone
      if (extra.extraEdge) {
        edges.push({ from: extra.extraEdge.from, to: extra.extraEdge.to, directed: true })
        if (extra.extraEdge.tone) mergedEdges[`${extra.extraEdge.from}-${extra.extraEdge.to}`] = extra.extraEdge.tone
      }
    }

    return {
      label: 'singly linked list',
      nodes,
      edges,
      nodeTones: mergedTones,
      edgeTones: mergedEdges,
      badges: mergedBadges,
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
    note: 'Start with an empty singly linked list where head points directly to null (∅).',
    line: 0,
    graph: buildGraph(),
    arrays: [opsLayer(0)],
    vars: { head: 'null', length: 0 },
  })

  // Op 0: pushFront(20)
  const n20: ListNode = { id: 'n20', val: 20, next: head }
  head = n20
  rec({
    note: 'pushFront(20): point new node 20 at old head (∅) and update head to 20 in O(1).',
    line: 2,
    graph: buildGraph({ n20: 'active' }, { 'n20-null': 'active' }),
    arrays: [opsLayer(0)],
    vars: { op: 'pushFront(20)', head: 20, length: 1 },
  })

  // Op 1: pushFront(10)
  const n10: ListNode = { id: 'n10', val: 10, next: head }
  rec({
    note: 'pushFront(10): link new node 10 to current head 20 before moving head.',
    line: 2,
    graph: buildGraph({ n20: 'compare' }, {}, { n20: 'head' }, {
      node: n10,
      x: 18,
      y: 22,
      tone: 'swap',
      extraEdge: { from: 'n10', to: 'n20', tone: 'swap' },
    }),
    arrays: [opsLayer(1)],
    vars: { op: 'pushFront(10)', head: 20, newNode: 10 },
  })
  head = n10
  rec({
    note: 'Update head to 10. Prepending never shifts existing nodes.',
    line: 3,
    graph: buildGraph({ n10: 'active', n20: 'visited' }, { 'n10-n20': 'active' }),
    arrays: [opsLayer(1)],
    vars: { op: 'pushFront(10)', head: 10, length: 2 },
  })

  // Op 2: pushBack(40)
  let cur: ListNode | null = head
  while (cur && cur.next) {
    rec({
      note: `pushBack(40): cur is at ${cur.val}, which still has a next node (${cur.next.val}), so advance cur.`,
      line: 5,
      graph: buildGraph({ [cur.id]: 'compare' }, { [`${cur.id}-${cur.next.id}`]: 'compare' }, { [cur.id]: cur === head ? 'head,cur' : 'cur' }),
      arrays: [opsLayer(2)],
      vars: { op: 'pushBack(40)', cur: cur.val },
    })
    cur = cur.next
  }
  const n40: ListNode = { id: 'n40', val: 40, next: null }
  cur!.next = n40
  rec({
    note: `Reached the tail ${cur!.val} (next is ∅). Link ${cur!.val}.next to new node 40.`,
    line: 6,
    graph: buildGraph({ [cur!.id]: 'visited', n40: 'active' }, { [`${cur!.id}-n40`]: 'swap', 'n40-null': 'active' }, { n40: 'tail' }),
    arrays: [opsLayer(2)],
    vars: { op: 'pushBack(40)', tail: 40, length: 3 },
  })

  // Op 3: insertAfter(20, 30)
  cur = head
  while (cur && cur.val !== 20) {
    rec({
      note: `insertAfter(20, 30): check ${cur.val} ≠ 20, follow next pointer to ${cur.next!.val}.`,
      line: 8,
      graph: buildGraph({ [cur.id]: 'compare' }, {}, { [cur.id]: cur === head ? 'head,cur' : 'cur' }),
      arrays: [opsLayer(3)],
      vars: { op: 'insertAfter(20,30)', cur: cur.val },
    })
    cur = cur.next
  }
  const n30: ListNode = { id: 'n30', val: 30, next: cur!.next }
  rec({
    note: 'Found 20. Point new node 30 at 20.next (40) first so the rest of the list is not lost.',
    line: 9,
    graph: buildGraph({ [cur!.id]: 'active', n40: 'compare' }, { 'n20-n40': 'muted' }, { n20: 'cur' }, {
      node: n30,
      x: 52,
      y: 22,
      tone: 'swap',
      extraEdge: { from: 'n30', to: 'n40', tone: 'swap' },
    }),
    arrays: [opsLayer(3)],
    vars: { op: 'insertAfter(20,30)', cur: 20, newNode: 30 },
  })
  cur!.next = n30
  rec({
    note: 'Rewire 20.next to 30. Node 30 is now spliced into the chain in O(1) pointer writes.',
    line: 10,
    graph: buildGraph({ n20: 'visited', n30: 'active', n40: 'visited' }, { 'n20-n30': 'swap', 'n30-n40': 'swap' }),
    arrays: [opsLayer(3)],
    vars: { op: 'insertAfter(20,30)', length: 4 },
  })

  // Op 4: find(30)
  cur = head
  let steps = 0
  while (cur) {
    steps++
    if (cur.val === 30) {
      rec({
        note: `find(30): cur reached ${cur.val} = 30 after ${steps} steps — found.`,
        line: 12,
        graph: buildGraph({ [cur.id]: 'found' }, {}, { [cur.id]: 'found' }),
        arrays: [opsLayer(4)],
        vars: { op: 'find(30)', cur: cur.val, steps },
      })
      break
    }
    rec({
      note: `find(30): inspect ${cur.val} ≠ 30; there is no random access, so step to next.`,
      line: 11,
      graph: buildGraph({ [cur.id]: 'compare' }, { [`${cur.id}-${cur.next!.id}`]: 'compare' }, { [cur.id]: cur === head ? 'head,cur' : 'cur' }),
      arrays: [opsLayer(4)],
      vars: { op: 'find(30)', cur: cur.val, steps },
    })
    cur = cur.next
  }

  // Op 5: delete(20)
  let prev: ListNode | null = null
  cur = head
  while (cur && cur.val !== 20) {
    rec({
      note: `delete(20): ${cur.val} ≠ 20, remember prev = ${cur.val} and advance cur to ${cur.next!.val}.`,
      line: 13,
      graph: buildGraph({ [cur.id]: 'compare' }, {}, { [cur.id]: cur === head ? 'head,cur' : 'cur' }),
      arrays: [opsLayer(5)],
      vars: { op: 'delete(20)', prev: prev ? prev.val : 'null', cur: cur.val },
    })
    prev = cur
    cur = cur.next
  }
  rec({
    note: `Found 20 with prev = ${prev!.val}. Bypass 20 by redirecting ${prev!.val}.next straight to ${cur!.next!.val}.`,
    line: 14,
    graph: buildGraph(
      { [prev!.id]: 'active', [cur!.id]: 'swap', [cur!.next!.id]: 'compare' },
      { [`${prev!.id}-${cur!.id}`]: 'muted', [`${cur!.id}-${cur!.next!.id}`]: 'muted' },
      { [prev!.id]: 'head,prev', [cur!.id]: 'del' },
    ),
    arrays: [opsLayer(5)],
    vars: { op: 'delete(20)', prev: prev!.val, del: cur!.val },
  })
  prev!.next = cur!.next
  rec({
    note: `Node 20 is unlinked; ${prev!.val}.next now points directly to ${prev!.next!.val}.`,
    line: 14,
    graph: buildGraph({ [prev!.id]: 'visited', [prev!.next!.id]: 'active' }, { [`${prev!.id}-${prev!.next!.id}`]: 'swap' }),
    arrays: [opsLayer(5)],
    vars: { op: 'delete(20)', length: 3 },
  })

  const finalNodes = listNodes()
  rec({
    note: `All operations complete. Final list is ${finalNodes.map((n) => n.val).join(' → ')} → ∅.`,
    line: 15,
    graph: buildGraph(
      Object.fromEntries(finalNodes.map((n) => [n.id, 'done' as Tone])),
      Object.fromEntries(finalNodes.map((n) => [`${n.id}-${n.next ? n.next.id : 'null'}`, 'done' as Tone])),
    ),
    arrays: [opsLayer(ops.length)],
    vars: { length: finalNodes.length, head: head!.val },
  })

  return {
    input: 'Empty list; pushFront 20, 10; pushBack 40; insertAfter 20→30; find 30; delete 20',
    pseudo: [
      'head ← null',
      'pushFront(v):',
      '  node ← Node(v, next=head)',
      '  head ← node',
      'pushBack(v):',
      '  walk cur until cur.next = null',
      '  cur.next ← Node(v, null)',
      'insertAfter(k, v):',
      '  walk cur until cur.val = k',
      '  node ← Node(v, next=cur.next)',
      '  cur.next ← node',
      'find(k): walk cur until cur.val = k',
      '  return cur',
      'delete(k): walk prev, cur to k',
      '  prev.next ← cur.next',
      'done',
    ],
    frames,
  }
}
