import { recorder, treeLayout, type ArrayLayer, type GraphEdge, type GraphLayer, type Tone, type Tracer } from '../trace'

interface BstNode {
  id: string
  val: number
  left: BstNode | null
  right: BstNode | null
}

export const trace: Tracer = () => {
  const { frames, rec } = recorder()
  let root: BstNode | null = null
  const inserts = [20, 10, 30, 5, 15, 12, 25]
  const ops = [...inserts.map((k) => `ins ${k}`), 'find 15', 'find 18', 'del 10']

  const buildGraph = (
    nodeTones: Record<string, Tone> = {},
    edgeTones: Record<string, Tone> = {},
    badges: Record<string, string> = {},
  ): GraphLayer => {
    if (!root) {
      return {
        label: 'binary search tree',
        nodes: [{ id: 'empty', x: 50, y: 50, label: '∅' }],
        edges: [],
        nodeTones: { empty: 'muted' },
        plain: true,
      }
    }
    const children: Record<string, (string | null)[]> = {}
    const labels: Record<string, string> = {}
    const edges: GraphEdge[] = []
    const walk = (n: BstNode) => {
      labels[n.id] = String(n.val)
      children[n.id] = [n.left ? n.left.id : null, n.right ? n.right.id : null]
      if (n.left) {
        edges.push({ from: n.id, to: n.left.id })
        walk(n.left)
      }
      if (n.right) {
        edges.push({ from: n.id, to: n.right.id })
        walk(n.right)
      }
    }
    walk(root)
    return {
      label: 'binary search tree',
      nodes: treeLayout(root.id, children, labels),
      edges,
      nodeTones,
      edgeTones,
      badges,
      plain: true,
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
    note: 'Start with an empty BST. Every left subtree holds smaller keys and every right subtree holds larger keys.',
    line: 0,
    graph: buildGraph(),
    arrays: [opsLayer(0)],
    vars: { nodes: 0 },
  })

  // Insert keys
  for (let i = 0; i < inserts.length; i++) {
    const val = inserts[i]
    const fresh: BstNode = { id: `n${val}`, val, left: null, right: null }
    if (!root) {
      root = fresh
      rec({
        note: `insert(${val}): the tree is empty, so ${val} becomes the root.`,
        line: 2,
        graph: buildGraph({ [fresh.id]: 'active' }),
        arrays: [opsLayer(i)],
        vars: { op: `insert(${val})`, root: val },
      })
      continue
    }
    let cur: BstNode | null = root
    let parent: BstNode | null = null
    const pathNodes: Record<string, Tone> = {}
    const pathEdges: Record<string, Tone> = {}
    while (cur) {
      parent = cur
      const goLeft: boolean = val < cur.val
      pathNodes[cur.id] = 'compare'
      rec({
        note: `insert(${val}): compare with ${cur.val}; since ${val} ${goLeft ? '<' : '>'} ${cur.val}, go ${goLeft ? 'left' : 'right'}.`,
        line: 3,
        graph: buildGraph({ ...pathNodes }, { ...pathEdges }),
        arrays: [opsLayer(i)],
        vars: { op: `insert(${val})`, at: cur.val },
      })
      pathNodes[cur.id] = 'visited'
      const next: BstNode | null = goLeft ? cur.left : cur.right
      if (next) pathEdges[`${cur.id}-${next.id}`] = 'visited'
      cur = next
    }
    if (val < parent!.val) parent!.left = fresh
    else parent!.right = fresh
    pathEdges[`${parent!.id}-${fresh.id}`] = 'active'
    rec({
      note: `Reached an empty ${val < parent!.val ? 'left' : 'right'} slot under ${parent!.val}; attach ${val} there.`,
      line: 4,
      graph: buildGraph({ ...pathNodes, [fresh.id]: 'active' }, pathEdges),
      arrays: [opsLayer(i)],
      vars: { op: `insert(${val})`, parent: parent!.val },
    })
  }

  // Search helper
  const traceSearch = (target: number, opIdx: number) => {
    let cur: BstNode | null = root
    const pathNodes: Record<string, Tone> = {}
    const pathEdges: Record<string, Tone> = {}
    while (cur) {
      if (cur.val === target) {
        rec({
          note: `find(${target}): reached ${cur.val} = ${target} — found in O(height) comparisons.`,
          line: 7,
          graph: buildGraph({ ...pathNodes, [cur.id]: 'found' }, pathEdges, { [cur.id]: 'found' }),
          arrays: [opsLayer(opIdx)],
          vars: { op: `find(${target})`, at: cur.val, found: true },
        })
        return
      }
      const goLeft: boolean = target < cur.val
      rec({
        note: `find(${target}): ${target} ${goLeft ? '<' : '>'} ${cur.val}, so discard the ${goLeft ? 'right' : 'left'} subtree and move ${goLeft ? 'left' : 'right'}.`,
        line: 8,
        graph: buildGraph({ ...pathNodes, [cur.id]: 'compare' }, pathEdges),
        arrays: [opsLayer(opIdx)],
        vars: { op: `find(${target})`, at: cur.val },
      })
      pathNodes[cur.id] = 'visited'
      const next: BstNode | null = goLeft ? cur.left : cur.right
      if (next) pathEdges[`${cur.id}-${next.id}`] = 'visited'
      cur = next
    }
    rec({
      note: `find(${target}): hit a null branch without seeing ${target}, so ${target} is not in the tree.`,
      line: 9,
      graph: buildGraph(pathNodes, pathEdges),
      arrays: [opsLayer(opIdx)],
      vars: { op: `find(${target})`, found: false },
    })
  }

  traceSearch(15, inserts.length)
  traceSearch(18, inserts.length + 1)

  // Delete 10 (two-child case using inorder successor 12)
  const delOpIdx = inserts.length + 2
  const delKey = 10
  let cur: BstNode | null = root
  while (cur && cur.val !== delKey) {
    const goLeft = delKey < cur.val
    rec({
      note: `delete(${delKey}): ${delKey} ${goLeft ? '<' : '>'} ${cur.val}, walk ${goLeft ? 'left' : 'right'} to locate ${delKey}.`,
      line: 10,
      graph: buildGraph({ [cur.id]: 'compare' }),
      arrays: [opsLayer(delOpIdx)],
      vars: { op: `delete(${delKey})`, at: cur.val },
    })
    cur = goLeft ? cur.left : cur.right
  }

  const targetNode = cur!
  rec({
    note: `Found ${targetNode.val}, which has two children (${targetNode.left!.val} and ${targetNode.right!.val}). Find its inorder successor: the smallest key in its right subtree.`,
    line: 11,
    graph: buildGraph(
      { [targetNode.id]: 'active', [targetNode.right!.id]: 'frontier' },
      { [`${targetNode.id}-${targetNode.right!.id}`]: 'frontier' },
      { [targetNode.id]: 'del' },
    ),
    arrays: [opsLayer(delOpIdx)],
    vars: { op: `delete(${delKey})`, target: targetNode.val },
  })

  let succParent = targetNode
  let succ = targetNode.right!
  while (succ.left) {
    rec({
      note: `Walk left from ${succ.val} to ${succ.left.val} to find the minimum key in ${targetNode.val}'s right subtree.`,
      line: 11,
      graph: buildGraph(
        { [targetNode.id]: 'active', [succ.id]: 'compare', [succ.left.id]: 'frontier' },
        { [`${succ.id}-${succ.left.id}`]: 'compare' },
        { [targetNode.id]: 'del' },
      ),
      arrays: [opsLayer(delOpIdx)],
      vars: { op: `delete(${delKey})`, at: succ.val },
    })
    succParent = succ
    succ = succ.left
  }

  rec({
    note: `Inorder successor is ${succ.val} (no left child). Copy ${succ.val} into ${targetNode.val}'s slot and unlink the duplicate leaf.`,
    line: 12,
    graph: buildGraph(
      { [targetNode.id]: 'swap', [succ.id]: 'swap' },
      { [`${succParent.id}-${succ.id}`]: 'swap' },
      { [targetNode.id]: 'replace', [succ.id]: 'succ' },
    ),
    arrays: [opsLayer(delOpIdx)],
    vars: { op: `delete(${delKey})`, target: targetNode.val, successor: succ.val },
  })

  targetNode.val = succ.val
  if (succParent.left === succ) succParent.left = succ.right
  else succParent.right = succ.right

  rec({
    note: `Replaced 10 with successor ${targetNode.val} and removed the old leaf; the BST ordering invariant still holds everywhere.`,
    line: 12,
    graph: buildGraph({ [targetNode.id]: 'done' }, {}, { [targetNode.id]: 'new' }),
    arrays: [opsLayer(delOpIdx)],
    vars: { op: `delete(${delKey})`, replacedWith: targetNode.val },
  })

  const inorder: number[] = []
  const allDone: Record<string, Tone> = {}
  const collectIn = (n: BstNode | null) => {
    if (!n) return
    collectIn(n.left)
    inorder.push(n.val)
    allDone[n.id] = 'done'
    collectIn(n.right)
  }
  collectIn(root)

  rec({
    note: `All operations complete. Final BST inorder sequence is [${inorder.join(', ')}] — strictly sorted.`,
    line: 13,
    graph: buildGraph(allDone),
    arrays: [{ label: 'inorder', values: inorder, tones: Object.fromEntries(inorder.map((_, i) => [i, 'done' as Tone])) }],
    vars: { nodes: inorder.length, root: root!.val },
  })

  return {
    input: 'Insert 20, 10, 30, 5, 15, 12, 25; find 15, find 18; delete 10',
    pseudo: [
      'root ← null',
      'insert(k):',
      '  if root = null: root ← Node(k); return',
      '  walk left if k < cur.val else right until null',
      '  attach Node(k) at the empty child link',
      'find(k):',
      '  while cur ≠ null:',
      '    if cur.val = k: return cur',
      '    cur ← cur.left if k < cur.val else cur.right',
      '  return null',
      'delete(k): locate node u with u.val = k',
      '  if u has 2 children: s ← leftmost in u.right',
      '  u.val ← s.val; unlink s',
      'done',
    ],
    frames,
  }
}
