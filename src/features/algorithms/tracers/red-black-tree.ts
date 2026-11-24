import { recorder, treeLayout, type ArrayLayer, type GraphEdge, type Tone, type Tracer } from '../trace'

interface RBNode {
  id: string
  val: number
  color: 'R' | 'B'
  left: RBNode | null
  right: RBNode | null
  parent: RBNode | null
}

export const trace: Tracer = () => {
  const keys = [10, 20, 30, 15, 12, 25]
  const { frames, rec } = recorder()
  let root: RBNode | null = null

  const buildGraph = (nodeTones: Record<string, Tone> = {}, edgeTones: Record<string, Tone> = {}) => {
    if (!root) {
      return { nodes: [{ id: 'empty', x: 50, y: 50, label: '∅' }], edges: [], nodeTones: { empty: 'muted' as Tone }, plain: true }
    }
    const children: Record<string, (string | null)[]> = {}
    const labels: Record<string, string> = {}
    const nodeKind: Record<string, 'red' | 'black'> = {}
    const edges: GraphEdge[] = []
    const walk = (n: RBNode) => {
      labels[n.id] = String(n.val)
      nodeKind[n.id] = n.color === 'R' ? 'red' : 'black'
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
      label: 'red-black tree',
      nodes: treeLayout(root.id, children, labels),
      edges,
      nodeTones,
      edgeTones,
      nodeKind,
      plain: true,
    }
  }

  const opsArray = (idx: number): ArrayLayer => ({
    label: 'insert',
    values: keys,
    tones: Object.fromEntries(
      keys.map((_, i) => [i, (i < idx ? 'visited' : i === idx ? 'active' : 'frontier') as Tone]),
    ),
    pointers: idx < keys.length ? { next: idx } : undefined,
  })

  const rotateLeft = (x: RBNode) => {
    const y = x.right!
    x.right = y.left
    if (y.left) y.left.parent = x
    y.parent = x.parent
    if (!x.parent) root = y
    else if (x === x.parent.left) x.parent.left = y
    else x.parent.right = y
    y.left = x
    x.parent = y
  }

  const rotateRight = (y: RBNode) => {
    const x = y.left!
    y.left = x.right
    if (x.right) x.right.parent = y
    x.parent = y.parent
    if (!y.parent) root = x
    else if (y === y.parent.left) y.parent.left = x
    else y.parent.right = x
    x.right = y
    y.parent = x
  }

  rec({
    note: 'Start with an empty red-black tree. Every new node is inserted red so we never break the black-height rule, then we fix any red-red violation.',
    line: 0,
    graph: buildGraph(),
    arrays: [opsArray(0)],
  })

  for (let i = 0; i < keys.length; i++) {
    const val = keys[i]
    const z: RBNode = { id: `n${val}`, val, color: 'R', left: null, right: null, parent: null }
    let y: RBNode | null = null
    let x = root
    while (x) {
      y = x
      const dir = val < x.val ? 'left' : 'right'
      rec({
        note: `Insert ${val}: compare with ${x.val}. Because ${val} ${val < x.val ? '<' : '≥'} ${x.val}, descend ${dir}.`,
        line: 1,
        graph: buildGraph({ [x.id]: 'compare' }),
        arrays: [opsArray(i)],
        vars: { key: val, at: x.val },
      })
      x = val < x.val ? x.left : x.right
    }
    z.parent = y
    if (!y) root = z
    else if (val < y.val) y.left = z
    else y.right = z

    rec({
      note: y
        ? `Attach ${val} as a red ${val < y.val ? 'left' : 'right'} child of ${y.val}.`
        : `Tree was empty, so ${val} becomes the root as a red node.`,
      line: 2,
      graph: buildGraph({ [z.id]: 'active' }, y ? { [`${y.id}-${z.id}`]: 'active' } : {}),
      arrays: [opsArray(i)],
      vars: { key: val, parent: y ? y.val : 'none' },
    })

    let cur = z
    while (cur.parent && cur.parent.color === 'R') {
      const p = cur.parent
      const gp = p.parent!
      if (p === gp.left) {
        const uncle = gp.right
        if (uncle && uncle.color === 'R') {
          rec({
            note: `Red-red violation at ${cur.val} and parent ${p.val}, and uncle ${uncle.val} is also red. Recolor parent, uncle, and grandparent ${gp.val}.`,
            line: 5,
            graph: buildGraph({ [cur.id]: 'active', [p.id]: 'swap', [uncle.id]: 'swap', [gp.id]: 'swap' }),
            arrays: [opsArray(i)],
            vars: { z: cur.val, parent: p.val, uncle: uncle.val, case: 'red uncle' },
          })
          p.color = 'B'
          uncle.color = 'B'
          gp.color = 'R'
          cur = gp
          rec({
            note: `Recolored ${p.val} and ${uncle.val} black and ${gp.val} red. Move focus up to ${cur.val} to check for violations higher up.`,
            line: 6,
            graph: buildGraph({ [cur.id]: 'active', [p.id]: 'visited', [uncle.id]: 'visited' }),
            arrays: [opsArray(i)],
            vars: { z: cur.val },
          })
        } else {
          if (cur === p.right) {
            rec({
              note: `Red-red at ${cur.val} with black uncle forms a bent left-right shape. Left-rotate at ${p.val} to straighten it into a line.`,
              line: 8,
              graph: buildGraph({ [cur.id]: 'active', [p.id]: 'swap', [gp.id]: 'compare' }),
              arrays: [opsArray(i)],
              vars: { z: cur.val, pivot: p.val, case: 'triangle' },
            })
            cur = p
            rotateLeft(cur)
          }
          const newP = cur.parent!
          const newGp = newP.parent!
          rec({
            note: `Straight left-left line with black uncle. Right-rotate at ${newGp.val} and recolor ${newP.val} black, ${newGp.val} red.`,
            line: 10,
            graph: buildGraph({ [cur.id]: 'active', [newP.id]: 'swap', [newGp.id]: 'swap' }),
            arrays: [opsArray(i)],
            vars: { z: cur.val, pivot: newGp.val, case: 'line' },
          })
          newP.color = 'B'
          newGp.color = 'R'
          rotateRight(newGp)
          rec({
            note: `Rotation complete: ${newP.val} is now black above ${cur.val} and ${newGp.val}, restoring both red-black invariants.`,
            line: 10,
            graph: buildGraph({ [newP.id]: 'done', [cur.id]: 'visited', [newGp.id]: 'visited' }),
            arrays: [opsArray(i)],
            vars: { subtreeRoot: newP.val },
          })
        }
      } else {
        const uncle = gp.left
        if (uncle && uncle.color === 'R') {
          rec({
            note: `Red-red violation at ${cur.val} and parent ${p.val}, and uncle ${uncle.val} is also red. Recolor parent, uncle, and grandparent ${gp.val}.`,
            line: 5,
            graph: buildGraph({ [cur.id]: 'active', [p.id]: 'swap', [uncle.id]: 'swap', [gp.id]: 'swap' }),
            arrays: [opsArray(i)],
            vars: { z: cur.val, parent: p.val, uncle: uncle.val, case: 'red uncle' },
          })
          p.color = 'B'
          uncle.color = 'B'
          gp.color = 'R'
          cur = gp
          rec({
            note: `Recolored ${p.val} and ${uncle.val} black and ${gp.val} red. Move focus up to ${cur.val} to check higher up.`,
            line: 6,
            graph: buildGraph({ [cur.id]: 'active', [p.id]: 'visited', [uncle.id]: 'visited' }),
            arrays: [opsArray(i)],
            vars: { z: cur.val },
          })
        } else {
          if (cur === p.left) {
            rec({
              note: `Red-red at ${cur.val} with black uncle forms a bent right-left shape. Right-rotate at ${p.val} to straighten it into a line.`,
              line: 8,
              graph: buildGraph({ [cur.id]: 'active', [p.id]: 'swap', [gp.id]: 'compare' }),
              arrays: [opsArray(i)],
              vars: { z: cur.val, pivot: p.val, case: 'triangle' },
            })
            cur = p
            rotateRight(cur)
          }
          const newP = cur.parent!
          const newGp = newP.parent!
          rec({
            note: `Straight right-right line with black uncle. Left-rotate at ${newGp.val} and recolor ${newP.val} black, ${newGp.val} red.`,
            line: 10,
            graph: buildGraph({ [cur.id]: 'active', [newP.id]: 'swap', [newGp.id]: 'swap' }),
            arrays: [opsArray(i)],
            vars: { z: cur.val, pivot: newGp.val, case: 'line' },
          })
          newP.color = 'B'
          newGp.color = 'R'
          rotateLeft(newGp)
          rec({
            note: `Rotation complete: ${newP.val} is now black above ${newGp.val} and ${cur.val}, restoring both red-black invariants.`,
            line: 10,
            graph: buildGraph({ [newP.id]: 'done', [cur.id]: 'visited', [newGp.id]: 'visited' }),
            arrays: [opsArray(i)],
            vars: { subtreeRoot: newP.val },
          })
        }
      }
    }

    if (root && root.color === 'R') {
      root.color = 'B'
      rec({
        note: `The root ${root.val} must always be black, so recolor ${root.val} black.`,
        line: 11,
        graph: buildGraph({ [root.id]: 'done' }),
        arrays: [opsArray(i)],
        vars: { root: root.val },
      })
    }
  }

  const allDone: Record<string, Tone> = {}
  for (const k of keys) allDone[`n${k}`] = 'done'
  rec({
    note: `All ${keys.length} keys are inserted and balanced. Every path from root ${root!.val} to a null leaf has the same black height of 2.`,
    line: 12,
    graph: buildGraph(allDone),
    arrays: [opsArray(keys.length)],
    vars: { root: root!.val, blackHeight: 2 },
  })

  return {
    input: `Insert ${keys.join(', ')} into an empty red-black tree`,
    pseudo: [
      'for key in keys:',
      '  walk BST to find parent y',
      '  attach new red node z under y',
      '  while z.parent is RED:',
      '    if uncle is RED:',
      '      recolor parent & uncle BLACK, gp RED',
      '      z ← grandparent',
      '    else:',
      '      if z is inner child: rotate at parent',
      '      recolor parent BLACK, gp RED',
      '      rotate at grandparent',
      '  root.color ← BLACK',
      'return root',
    ],
    frames,
  }
}
