import { recorder, treeLayout, type ArrayLayer, type GraphEdge, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const items = ['A', 'B', 'C']
  const n = items.length
  const path: string[] = []
  const output: string[] = []

  const children: Record<string, (string | null)[]> = {}
  const labels: Record<string, string> = {}
  const edges: GraphEdge[] = []
  const nodeState: Record<string, 'open' | 'visited' | 'found'> = {}
  let nextId = 0

  const { frames, rec } = recorder()

  const subsetStr = (p: string[]) => (p.length ? p.join('') : '∅')

  const buildGraph = (curId?: string, activeEdge?: string, edgeTone: Tone = 'active', finished = false) => {
    const nodes = treeLayout('n0', children, labels)
    const nodeTones: Record<string, Tone> = {}
    for (const nd of nodes) {
      const st = nodeState[nd.id]
      if (st === 'found') nodeTones[nd.id] = 'found'
      else if (st === 'visited') nodeTones[nd.id] = finished ? 'done' : 'visited'
      else nodeTones[nd.id] = 'frontier'
    }
    if (curId && !finished) nodeTones[curId] = 'active'

    const edgeTones: Record<string, Tone> = {}
    if (activeEdge) edgeTones[activeEdge] = edgeTone

    return {
      label: 'backtracking decision tree (+ take, − skip)',
      nodes,
      edges: [...edges],
      nodeTones,
      edgeTones,
      plain: true,
    }
  }

  const buildArrays = (idx?: number, finished = false): ArrayLayer[] => {
    const pathSet = new Set(path)
    return [
      {
        label: 'items',
        values: items,
        tones: Object.fromEntries(
          items.map((ch, i) => [
            i,
            (finished
              ? 'done'
              : i === idx
                ? 'compare'
                : pathSet.has(ch)
                  ? 'active'
                  : idx !== undefined && i < idx
                    ? 'muted'
                    : 'frontier') as Tone,
          ]),
        ),
        pointers: idx !== undefined && idx < n ? { i: idx } : undefined,
      },
      {
        label: 'path',
        values: path.length ? [...path] : ['∅'],
        tones: path.length
          ? Object.fromEntries(path.map((_, i) => [i, (i === path.length - 1 ? 'swap' : 'active') as Tone]))
          : { 0: 'muted' as Tone },
      },
      {
        label: 'out',
        values: output.length ? [...output] : ['—'],
        tones: output.length
          ? Object.fromEntries(output.map((_, i) => [i, (finished || i === output.length - 1 ? 'found' : 'done') as Tone]))
          : { 0: 'muted' as Tone },
      },
    ]
  }

  // Seed root node
  const rootId = `n${nextId++}`
  labels[rootId] = '∅'
  children[rootId] = []
  nodeState[rootId] = 'open'

  rec({
    note: 'Generate all 2³ = 8 subsets of [A, B, C] by backtracking. At each index i, branch twice: include items[i], then undo and skip it.',
    line: 0,
    graph: buildGraph(rootId),
    arrays: buildArrays(0),
    vars: { i: 0, path: '∅', found: 0 },
  })

  const backtrack = (i: number, nodeId: string) => {
    if (i === n) {
      const s = subsetStr(path)
      output.push(s)
      nodeState[nodeId] = 'found'
      rec({
        note: `Reached i = ${n} (all items decided): record subset "${s}" (${output.length} of ${1 << n}).`,
        line: 2,
        graph: buildGraph(nodeId),
        arrays: buildArrays(i),
        vars: { i, path: s, found: output.length },
      })
      return
    }

    const ch = items[i]

    // Branch 1: include items[i]
    path.push(ch)
    const takeId = `n${nextId++}`
    labels[takeId] = subsetStr(path)
    children[takeId] = []
    nodeState[takeId] = 'open'
    children[nodeId].push(takeId)
    edges.push({ from: nodeId, to: takeId, w: `+${ch}` })
    rec({
      note: `Choose to include ${ch}: path becomes "${subsetStr(path)}". Recurse to index ${i + 1}.`,
      line: 4,
      graph: buildGraph(takeId, `${nodeId}-${takeId}`, 'swap'),
      arrays: buildArrays(i),
      vars: { i, choice: `+${ch}`, path: subsetStr(path), found: output.length },
    })
    backtrack(i + 1, takeId)

    // Undo (backtrack)
    path.pop()
    rec({
      note: `Backtrack from +${ch}: pop ${ch} so path returns to "${subsetStr(path)}", ready to explore skipping ${ch}.`,
      line: 6,
      graph: buildGraph(nodeId),
      arrays: buildArrays(i),
      vars: { i, undo: ch, path: subsetStr(path), found: output.length },
    })

    // Branch 2: skip items[i]
    const skipId = `n${nextId++}`
    labels[skipId] = subsetStr(path)
    children[skipId] = []
    nodeState[skipId] = 'open'
    children[nodeId].push(skipId)
    edges.push({ from: nodeId, to: skipId, w: `−${ch}` })
    rec({
      note: `Skip ${ch}: path stays "${subsetStr(path)}". Recurse to index ${i + 1}.`,
      line: 7,
      graph: buildGraph(skipId, `${nodeId}-${skipId}`, 'compare'),
      arrays: buildArrays(i),
      vars: { i, choice: `−${ch}`, path: subsetStr(path), found: output.length },
    })
    backtrack(i + 1, skipId)

    nodeState[nodeId] = 'visited'
  }

  backtrack(0, rootId)

  rec({
    note: `Done: found all ${output.length} subsets (${output.join(', ')}). Every leaf is one complete choice sequence; permutations use the same choose-recurse-undo pattern over unused items.`,
    line: 9,
    graph: buildGraph(undefined, undefined, 'done', true),
    arrays: buildArrays(undefined, true),
    vars: { totalSubsets: output.length },
  })

  return {
    input: 'Set of 3 elements [A, B, C] (all 2³ = 8 subsets)',
    pseudo: [
      'backtrack(i, path):',
      '  if i = n:',
      '    output.push(copy(path)); return',
      '  // branch 1: include items[i]',
      '  path.push(items[i])',
      '  backtrack(i + 1, path)',
      '  path.pop()  // undo',
      '  // branch 2: exclude items[i]',
      '  backtrack(i + 1, path)',
      'return output',
    ],
    frames,
  }
}
