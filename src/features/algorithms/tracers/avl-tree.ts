import { recorder, treeLayout, type ArrayLayer, type GraphEdge, type GraphLayer, type Tone, type Tracer } from '../trace'

interface AvlNode {
  id: string
  val: number
  h: number
  left: AvlNode | null
  right: AvlNode | null
  parent: AvlNode | null
}

export const trace: Tracer = () => {
  const keys = [10, 20, 30, 5, 2, 15]
  const { frames, rec } = recorder()
  let root: AvlNode | null = null

  const ht = (n: AvlNode | null): number => (n ? n.h : 0)
  const updateH = (n: AvlNode) => {
    n.h = 1 + Math.max(ht(n.left), ht(n.right))
  }
  const bf = (n: AvlNode): number => ht(n.left) - ht(n.right)
  const fmtBf = (v: number): string => (v > 0 ? `+${v}` : String(v))

  const buildGraph = (
    nodeTones: Record<string, Tone> = {},
    edgeTones: Record<string, Tone> = {},
  ): GraphLayer => {
    if (!root) {
      return {
        label: 'AVL tree (badge = balance factor)',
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
    const walk = (n: AvlNode) => {
      labels[n.id] = String(n.val)
      badges[n.id] = fmtBf(bf(n))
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
      label: 'AVL tree (badge = balance factor)',
      nodes: treeLayout(root.id, children, labels),
      edges,
      nodeTones,
      edgeTones,
      badges,
      plain: true,
    }
  }

  const opsLayer = (idx: number): ArrayLayer => ({
    label: 'insert',
    values: keys,
    tones: Object.fromEntries(
      keys.map((_, i) => [i, (i < idx ? 'visited' : i === idx ? 'active' : 'frontier') as Tone]),
    ),
    pointers: idx < keys.length ? { next: idx } : undefined,
  })

  const rotateLeft = (x: AvlNode): AvlNode => {
    const y = x.right!
    x.right = y.left
    if (y.left) y.left.parent = x
    y.parent = x.parent
    if (!x.parent) root = y
    else if (x === x.parent.left) x.parent.left = y
    else x.parent.right = y
    y.left = x
    x.parent = y
    updateH(x)
    updateH(y)
    return y
  }

  const rotateRight = (y: AvlNode): AvlNode => {
    const x = y.left!
    y.left = x.right
    if (x.right) x.right.parent = y
    x.parent = y.parent
    if (!y.parent) root = x
    else if (y === y.parent.left) y.parent.left = x
    else y.parent.right = x
    x.right = y
    y.parent = x
    updateH(y)
    updateH(x)
    return x
  }

  rec({
    note: 'Start with an empty AVL tree. Every node keeps balance factor bf = height(left) − height(right) within {−1, 0, +1}.',
    line: 0,
    graph: buildGraph(),
    arrays: [opsLayer(0)],
    vars: { height: 0 },
  })

  for (let i = 0; i < keys.length; i++) {
    const val = keys[i]
    const fresh: AvlNode = { id: `n${val}`, val, h: 1, left: null, right: null, parent: null }

    let y: AvlNode | null = null
    let x: AvlNode | null = root
    while (x) {
      y = x
      const goLeft: boolean = val < x.val
      rec({
        note: `Insert ${val}: compare with ${x.val}; since ${val} ${goLeft ? '<' : '>'} ${x.val}, descend ${goLeft ? 'left' : 'right'}.`,
        line: 1,
        graph: buildGraph({ [x.id]: 'compare' }),
        arrays: [opsLayer(i)],
        vars: { key: val, at: x.val },
      })
      const next: AvlNode | null = goLeft ? x.left : x.right
      x = next
    }

    fresh.parent = y
    if (!y) root = fresh
    else if (val < y.val) y.left = fresh
    else y.right = fresh

    rec({
      note: y
        ? `Attach ${val} as the ${val < y.val ? 'left' : 'right'} child of ${y.val}, then walk back up updating heights and balance factors.`
        : `Tree was empty, so ${val} becomes the root with balance factor 0.`,
      line: 2,
      graph: buildGraph({ [fresh.id]: 'active' }, y ? { [`${y.id}-${fresh.id}`]: 'active' } : {}),
      arrays: [opsLayer(i)],
      vars: { key: val, parent: y ? y.val : 'none' },
    })

    let cur: AvlNode | null = y
    while (cur) {
      updateH(cur)
      const balance = bf(cur)

      if (balance > 1) {
        const leftChild = cur.left!
        if (bf(leftChild) < 0) {
          // Left-Right double rotation
          rec({
            note: `Unbalanced at ${cur.val} (bf = ${fmtBf(balance)}) with left child ${leftChild.val} leaning right (bf = ${fmtBf(bf(leftChild))}): LR case. First left-rotate at ${leftChild.val}.`,
            line: 7,
            graph: buildGraph({ [cur.id]: 'compare', [leftChild.id]: 'swap', [leftChild.right!.id]: 'active' }),
            arrays: [opsLayer(i)],
            vars: { node: cur.val, bf: fmtBf(balance), case: 'LR (step 1)' },
          })
          const mid = rotateLeft(leftChild)
          rec({
            note: `Left-rotated ${leftChild.val} into a straight LL line under ${cur.val}. Now right-rotate at ${cur.val}.`,
            line: 8,
            graph: buildGraph({ [cur.id]: 'swap', [mid.id]: 'active', [leftChild.id]: 'visited' }),
            arrays: [opsLayer(i)],
            vars: { node: cur.val, pivot: cur.val, case: 'LR (step 2)' },
          })
          const top = rotateRight(cur)
          rec({
            note: `Right rotation complete: ${top.val} rises above ${top.left!.val} and ${top.right!.val}, restoring all balance factors to {−1, 0, +1}.`,
            line: 8,
            graph: buildGraph({ [top.id]: 'done', [top.left!.id]: 'visited', [top.right!.id]: 'visited' }),
            arrays: [opsLayer(i)],
            vars: { subtreeRoot: top.val, bf: fmtBf(bf(top)) },
          })
          cur = top.parent
        } else {
          // Left-Left single right rotation
          rec({
            note: `Unbalanced at ${cur.val} (bf = ${fmtBf(balance)}) with left child ${leftChild.val} leaning left: LL case. Right-rotate at ${cur.val}.`,
            line: 6,
            graph: buildGraph({ [cur.id]: 'swap', [leftChild.id]: 'active' }),
            arrays: [opsLayer(i)],
            vars: { node: cur.val, bf: fmtBf(balance), case: 'LL' },
          })
          const top = rotateRight(cur)
          rec({
            note: `Right rotation complete: ${top.val} replaces ${cur.val} with balance factor ${fmtBf(bf(top))}.`,
            line: 6,
            graph: buildGraph({ [top.id]: 'done', [cur.id]: 'visited' }),
            arrays: [opsLayer(i)],
            vars: { subtreeRoot: top.val, bf: fmtBf(bf(top)) },
          })
          cur = top.parent
        }
      } else if (balance < -1) {
        const rightChild = cur.right!
        if (bf(rightChild) > 0) {
          // Right-Left double rotation
          rec({
            note: `Unbalanced at ${cur.val} (bf = ${fmtBf(balance)}) with right child ${rightChild.val} leaning left: RL case. First right-rotate at ${rightChild.val}.`,
            line: 10,
            graph: buildGraph({ [cur.id]: 'compare', [rightChild.id]: 'swap', [rightChild.left!.id]: 'active' }),
            arrays: [opsLayer(i)],
            vars: { node: cur.val, bf: fmtBf(balance), case: 'RL (step 1)' },
          })
          const mid = rotateRight(rightChild)
          rec({
            note: `Right-rotated ${rightChild.val} into a straight RR line under ${cur.val}. Now left-rotate at ${cur.val}.`,
            line: 11,
            graph: buildGraph({ [cur.id]: 'swap', [mid.id]: 'active', [rightChild.id]: 'visited' }),
            arrays: [opsLayer(i)],
            vars: { node: cur.val, pivot: cur.val, case: 'RL (step 2)' },
          })
          const top = rotateLeft(cur)
          rec({
            note: `Left rotation complete: ${top.val} rises above ${top.left!.val} and ${top.right!.val}, restoring AVL balance.`,
            line: 11,
            graph: buildGraph({ [top.id]: 'done', [top.left!.id]: 'visited', [top.right!.id]: 'visited' }),
            arrays: [opsLayer(i)],
            vars: { subtreeRoot: top.val, bf: fmtBf(bf(top)) },
          })
          cur = top.parent
        } else {
          // Right-Right single left rotation
          rec({
            note: `Unbalanced at ${cur.val} (bf = ${fmtBf(balance)}) with right child ${rightChild.val} leaning right: RR case. Left-rotate at ${cur.val}.`,
            line: 9,
            graph: buildGraph({ [cur.id]: 'swap', [rightChild.id]: 'active' }),
            arrays: [opsLayer(i)],
            vars: { node: cur.val, bf: fmtBf(balance), case: 'RR' },
          })
          const top = rotateLeft(cur)
          rec({
            note: `Left rotation complete: ${top.val} replaces ${cur.val} with balance factor ${fmtBf(bf(top))}.`,
            line: 9,
            graph: buildGraph({ [top.id]: 'done', [cur.id]: 'visited' }),
            arrays: [opsLayer(i)],
            vars: { subtreeRoot: top.val, bf: fmtBf(bf(top)) },
          })
          cur = top.parent
        }
      } else {
        rec({
          note: `Check ancestor ${cur.val}: height is ${cur.h} and balance factor is ${fmtBf(balance)} (within ±1), so no rotation needed here.`,
          line: 4,
          graph: buildGraph({ [cur.id]: 'visited' }),
          arrays: [opsLayer(i)],
          vars: { node: cur.val, height: cur.h, bf: fmtBf(balance) },
        })
        cur = cur.parent
      }
    }
  }

  const allDone: Record<string, Tone> = {}
  for (const k of keys) allDone[`n${k}`] = 'done'
  rec({
    note: `All ${keys.length} keys inserted and strictly balanced at height ${root!.h} (root ${root!.val}, every |bf| ≤ 1).`,
    line: 12,
    graph: buildGraph(allDone),
    arrays: [opsLayer(keys.length)],
    vars: { root: root!.val, height: root!.h },
  })

  return {
    input: `Insert ${keys.join(', ')} into an empty AVL tree (triggers RR, LL, and LR rotations)`,
    pseudo: [
      'for key in keys:',
      '  walk BST to find parent y',
      '  attach Node(key) under y',
      '  for u ← y up to root:',
      '    update u.height; b ← height(u.left) − height(u.right)',
      '    if b > 1:',
      '      if bf(u.left) ≥ 0: rotateRight(u)         // LL',
      '      else: rotateLeft(u.left)                  // LR',
      '            rotateRight(u)',
      '    if b < −1:',
      '      if bf(u.right) ≤ 0: rotateLeft(u)         // RR',
      '      else: rotateRight(u.right); rotateLeft(u) // RL',
      'return root',
    ],
    frames,
  }
}
