import { recorder, treeLayout, type ArrayLayer, type GraphEdge, type Tone, type Tracer } from '../trace'

interface TNode {
  id: string
  val: number
  left: TNode | null
  right: TNode | null
}

export const trace: Tracer = () => {
  const { frames, rec } = recorder()

  const mk = (val: number, left: TNode | null = null, right: TNode | null = null): TNode => ({
    id: `n${val}`,
    val,
    left,
    right,
  })
  const root = mk(4, mk(2, mk(1), mk(3)), mk(6, mk(5), mk(7)))

  const children: Record<string, (string | null)[]> = {}
  const labels: Record<string, string> = {}
  const edges: GraphEdge[] = []
  const buildMeta = (n: TNode) => {
    labels[n.id] = String(n.val)
    children[n.id] = [n.left ? n.left.id : null, n.right ? n.right.id : null]
    if (n.left) {
      edges.push({ from: n.id, to: n.left.id })
      buildMeta(n.left)
    }
    if (n.right) {
      edges.push({ from: n.id, to: n.right.id })
      buildMeta(n.right)
    }
  }
  buildMeta(root)
  const nodes = treeLayout(root.id, children, labels)

  const preOut: number[] = []
  const inOut: number[] = []
  const postOut: number[] = []

  const buildGraph = (
    emitted: Set<string>,
    stack: string[],
    active?: string,
    activeEdge?: string,
    doneAll = false,
  ) => {
    const nodeTones: Record<string, Tone> = {}
    if (doneAll) {
      for (const n of nodes) nodeTones[n.id] = 'done'
    } else {
      for (const id of stack) nodeTones[id] = 'frontier'
      for (const id of emitted) nodeTones[id] = 'visited'
      if (active) nodeTones[active] = 'active'
    }
    const edgeTones: Record<string, Tone> = {}
    if (activeEdge) edgeTones[activeEdge] = 'active'
    const badges: Record<string, string> = {}
    let rank = 1
    for (const id of emitted) badges[id] = `#${rank++}`
    return {
      label: 'binary tree',
      nodes,
      edges,
      nodeTones,
      edgeTones,
      badges,
      plain: true,
    }
  }

  const outLayer = (label: string, arr: number[], activePass: boolean, allDone = false): ArrayLayer => ({
    label,
    values: arr.length ? [...arr] : ['—'],
    tones: arr.length
      ? Object.fromEntries(
          arr.map((_, i) => [
            i,
            (allDone ? 'done' : activePass && i === arr.length - 1 ? 'found' : 'visited') as Tone,
          ]),
        )
      : { 0: 'muted' },
  })

  const layers = (pass: 'pre' | 'in' | 'post' | 'done'): ArrayLayer[] => [
    outLayer('pre', preOut, pass === 'pre', pass === 'done'),
    outLayer('in', inOut, pass === 'in', pass === 'done'),
    outLayer('post', postOut, pass === 'post', pass === 'done'),
  ]

  rec({
    note: 'Every DFS tree traversal walks the exact same edges; only the moment we emit a node (before, between, or after its children) changes the order.',
    line: 0,
    graph: buildGraph(new Set(), []),
    arrays: layers('pre'),
    vars: { mode: 'overview' },
  })

  // 1. Preorder: Node → Left → Right
  const preSeen = new Set<string>()
  const preStack: string[] = []
  const runPre = (n: TNode | null, parentId?: string) => {
    if (!n) return
    preStack.push(n.id)
    preOut.push(n.val)
    preSeen.add(n.id)
    rec({
      note: `Preorder: emit ${n.val} as soon as we arrive (before visiting its children).`,
      line: 2,
      graph: buildGraph(preSeen, preStack, n.id, parentId ? `${parentId}-${n.id}` : undefined),
      arrays: layers('pre'),
      vars: { pass: 'preorder', node: n.val, emitted: preOut.length },
    })
    runPre(n.left, n.id)
    runPre(n.right, n.id)
    preStack.pop()
  }
  runPre(root)

  // 2. Inorder: Left → Node → Right
  const inSeen = new Set<string>()
  const inStack: string[] = []
  const runIn = (n: TNode | null, parentId?: string) => {
    if (!n) return
    inStack.push(n.id)
    runIn(n.left, n.id)
    inOut.push(n.val)
    inSeen.add(n.id)
    rec({
      note: `Inorder: left subtree of ${n.val} is done, so emit ${n.val} before descending right.`,
      line: 6,
      graph: buildGraph(inSeen, inStack, n.id, parentId ? `${parentId}-${n.id}` : undefined),
      arrays: layers('in'),
      vars: { pass: 'inorder', node: n.val, emitted: inOut.length },
    })
    runIn(n.right, n.id)
    inStack.pop()
  }
  rec({
    note: 'Now run inorder (Left, Node, Right). On a BST, emitting between subtrees yields sorted order.',
    line: 5,
    graph: buildGraph(new Set(), []),
    arrays: layers('in'),
    vars: { pass: 'inorder' },
  })
  runIn(root)

  // 3. Postorder: Left → Right → Node
  const postSeen = new Set<string>()
  const postStack: string[] = []
  const runPost = (n: TNode | null, parentId?: string) => {
    if (!n) return
    postStack.push(n.id)
    runPost(n.left, n.id)
    runPost(n.right, n.id)
    postOut.push(n.val)
    postSeen.add(n.id)
    rec({
      note: `Postorder: both children of ${n.val} have finished, so emit ${n.val} on the way back up.`,
      line: 10,
      graph: buildGraph(postSeen, postStack, n.id, parentId ? `${parentId}-${n.id}` : undefined),
      arrays: layers('post'),
      vars: { pass: 'postorder', node: n.val, emitted: postOut.length },
    })
    postStack.pop()
  }
  rec({
    note: 'Now run postorder (Left, Right, Node). Every child finishes before its parent — ideal for bottom-up cleanup or evaluation.',
    line: 8,
    graph: buildGraph(new Set(), []),
    arrays: layers('post'),
    vars: { pass: 'postorder' },
  })
  runPost(root)

  rec({
    note: `All three traversals complete: pre [${preOut.join(', ')}], in [${inOut.join(', ')}] (sorted), post [${postOut.join(', ')}].`,
    line: 11,
    graph: buildGraph(new Set(), [], undefined, undefined, true),
    arrays: layers('done'),
    vars: { nodes: nodes.length, passes: 3 },
  })

  return {
    input: '7-node binary tree; preorder, inorder, and postorder DFS traversals',
    pseudo: [
      'preorder(u):  if u = null: return',
      '  // emit before children',
      '  emit(u); preorder(u.left); preorder(u.right)',
      'inorder(u):   if u = null: return',
      '  inorder(u.left)',
      '  // emit between children',
      '  emit(u); inorder(u.right)',
      'postorder(u): if u = null: return',
      '  postorder(u.left); postorder(u.right)',
      '  // emit after children',
      '  emit(u)',
      'done',
    ],
    frames,
  }
}
