import { recorder, treeLayout, type ArrayLayer, type GraphEdge, type GraphLayer, type Tone, type Tracer } from '../trace'

interface ACNode {
  id: string
  label: string
  children: Map<string, ACNode>
  fail: ACNode | null
  out: string[]
}

export const trace: Tracer = () => {
  const patterns = ['he', 'she', 'his', 'hers']
  const text = 'ushers'
  const { frames, rec } = recorder()

  const root: ACNode = { id: 'root', label: '∅', children: new Map(), fail: null, out: [] }
  const allNodes: ACNode[] = [root]

  const buildGraph = (
    nodeTones: Record<string, Tone> = {},
    edgeTones: Record<string, Tone> = {},
    showFailLinks = true,
  ): GraphLayer => {
    const children: Record<string, (string | null)[]> = {}
    const labels: Record<string, string> = {}
    const badges: Record<string, string> = {}
    const edges: GraphEdge[] = []
    const defaultEdgeTones: Record<string, Tone> = {}

    const walk = (u: ACNode) => {
      labels[u.id] = u.label
      if (u.out.length) badges[u.id] = u.out.join(',')
      const kids = [...u.children.values()]
      children[u.id] = kids.map((k) => k.id)
      for (const [ch, v] of u.children) {
        edges.push({ from: u.id, to: v.id, w: ch })
        walk(v)
      }
    }
    walk(root)

    if (showFailLinks) {
      for (const u of allNodes) {
        if (u.fail && u.fail !== root) {
          const k = `${u.id}-${u.fail.id}`
          edges.push({ from: u.id, to: u.fail.id, directed: true })
          defaultEdgeTones[k] = 'frontier'
        }
      }
    }

    return {
      label: 'Aho-Corasick automaton (dashed arrows = non-root failure links)',
      nodes: treeLayout(root.id, children, labels),
      edges,
      nodeTones,
      edgeTones: { ...defaultEdgeTones, ...edgeTones },
      badges,
    }
  }

  // Phase 1: insert patterns into trie
  rec({
    note: `Phase 1: insert the dictionary [${patterns.map((p) => `"${p}"`).join(', ')}] into a trie so shared prefixes share states.`,
    line: 0,
    graph: buildGraph({ root: 'active' }, {}, false),
    arrays: [{ label: 'patterns', values: patterns }],
  })

  for (let pi = 0; pi < patterns.length; pi++) {
    const pat = patterns[pi]
    let cur = root
    const pathNodes: Record<string, Tone> = { root: 'visited' }
    const pathEdges: Record<string, Tone> = {}
    let prefix = ''
    for (const ch of pat) {
      prefix += ch
      let nxt = cur.children.get(ch)
      if (!nxt) {
        nxt = { id: prefix, label: prefix, children: new Map(), fail: null, out: [] }
        cur.children.set(ch, nxt)
        allNodes.push(nxt)
      }
      pathEdges[`${cur.id}-${nxt.id}`] = 'swap'
      cur = nxt
      pathNodes[cur.id] = 'active'
    }
    cur.out.push(pat)
    rec({
      note: `Inserted "${pat}" along path ${pat.split('').join(' → ')} and marked state "${cur.id}" with output "${pat}".`,
      line: 1,
      graph: buildGraph({ ...pathNodes, [cur.id]: 'done' }, pathEdges, false),
      arrays: [
        {
          label: 'patterns',
          values: patterns,
          tones: Object.fromEntries(patterns.map((_, k) => [k, (k < pi ? 'visited' : k === pi ? 'active' : 'frontier') as Tone])),
        },
      ],
      vars: { phase: 'build trie', inserted: pat },
    })
  }

  // Phase 2: BFS failure links
  const queue: ACNode[] = []
  for (const child of root.children.values()) {
    child.fail = root
    queue.push(child)
  }

  const queueLayer = (): ArrayLayer => ({
    label: 'bfs queue',
    values: queue.length ? queue.map((q) => q.label) : ['∅'],
    tones: queue.length ? Object.fromEntries(queue.map((_, k) => [k, 'frontier' as Tone])) : { 0: 'muted' },
  })

  rec({
    note: `Phase 2: run BFS to wire failure links (longest proper suffix that is also a trie prefix). Depth-1 states "h" and "s" fail to root ∅.`,
    line: 3,
    graph: buildGraph({ root: 'visited', h: 'frontier', s: 'frontier' }),
    arrays: [queueLayer()],
    vars: { phase: 'failure links' },
  })

  while (queue.length) {
    const u = queue.shift()!
    for (const [ch, v] of u.children) {
      let f = u.fail
      while (f && !f.children.has(ch)) f = f.fail
      v.fail = f ? f.children.get(ch)! : root
      const inherited = [...v.fail.out]
      if (inherited.length) v.out.push(...inherited)
      queue.push(v)

      const edgeTones: Record<string, Tone> = { [`${u.id}-${v.id}`]: 'visited' }
      if (v.fail !== root) edgeTones[`${v.id}-${v.fail.id}`] = 'swap'
      const inheritMsg = inherited.length
        ? ` State "${v.id}" also inherits output "${inherited.join(', ')}" from "${v.fail.id}".`
        : ''
      rec({
        note: `From "${u.id}" on '${ch}' → "${v.id}": follow fail("${u.id}") = "${u.fail!.label}" to find '${ch}', setting fail("${v.id}") = "${v.fail.label}".${inheritMsg}`,
        line: inherited.length ? 7 : 6,
        graph: buildGraph({ [u.id]: 'visited', [v.id]: 'active', [v.fail.id]: 'compare' }, edgeTones),
        arrays: [queueLayer()],
        vars: { phase: 'failure links', state: v.id, char: ch, fail: v.fail.label, outputs: v.out.join(',') || 'none' },
      })
    }
  }

  // Phase 3: scan text
  const found: string[] = []
  const textLayer = (idx: number, tone: Tone): ArrayLayer => ({
    label: 'text',
    values: [...text],
    tones: Object.fromEntries([...text].map((_, k) => [k, (k < idx ? 'visited' : k === idx ? tone : 'frontier') as Tone])),
    pointers: idx >= 0 && idx < text.length ? { i: idx } : undefined,
  })
  const matchesLayer = (): ArrayLayer => ({
    label: 'matches',
    values: found.length ? [...found] : ['—'],
    tones: found.length ? Object.fromEntries(found.map((_, k) => [k, 'found' as Tone])) : { 0: 'muted' },
  })

  let state = root
  rec({
    note: `Phase 3: scan text = "${text}" in one linear pass, starting at root ∅.`,
    line: 8,
    graph: buildGraph({ root: 'active' }),
    arrays: [textLayer(0, 'active'), matchesLayer()],
    vars: { phase: 'scan', state: '∅' },
  })

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    while (state !== root && !state.children.has(ch)) {
      const prev = state
      state = state.fail!
      const edgeTones: Record<string, Tone> = {}
      if (state !== root) edgeTones[`${prev.id}-${state.id}`] = 'swap'
      rec({
        note: `At "${prev.id}", there is no '${ch}' edge, so follow the failure link to "${state.label}" without advancing i.`,
        line: 10,
        graph: buildGraph({ [prev.id]: 'muted', [state.id]: 'active' }, edgeTones),
        arrays: [textLayer(i, 'compare'), matchesLayer()],
        vars: { phase: 'scan', i, char: ch, from: prev.id, to: state.label },
      })
    }

    const prev = state
    if (state.children.has(ch)) {
      state = state.children.get(ch)!
      const isMatch = state.out.length > 0
      if (isMatch) {
        for (const w of state.out) found.push(`${w}@${i - w.length + 1}`)
      }
      rec({
        note: isMatch
          ? `Read '${ch}' from "${prev.label}" → "${state.id}". Match! Emit ${state.out.map((w) => `"${w}"`).join(' and ')} ending at index ${i}.`
          : `Read '${ch}' from "${prev.label}" → "${state.id}". No pattern ends here yet.`,
        line: isMatch ? 12 : 11,
        graph: buildGraph(
          { [prev.id]: 'visited', [state.id]: isMatch ? 'found' : 'active' },
          { [`${prev.id}-${state.id}`]: isMatch ? 'found' : 'active' },
        ),
        arrays: [textLayer(i, isMatch ? 'found' : 'active'), matchesLayer()],
        vars: { phase: 'scan', i, char: ch, state: state.id, emit: state.out.join(', ') || 'none' },
      })
    } else {
      rec({
        note: `Read '${ch}' at root ∅: no '${ch}' transition exists, so remain at root.`,
        line: 11,
        graph: buildGraph({ root: 'muted' }),
        arrays: [textLayer(i, 'muted'), matchesLayer()],
        vars: { phase: 'scan', i, char: ch, state: '∅' },
      })
    }
  }

  rec({
    note: `Scan complete: found all ${found.length} occurrences (${found.join(', ')}) in a single pass over "${text}".`,
    line: 12,
    graph: buildGraph({ she: 'found', he: 'found', hers: 'found' }),
    arrays: [
      { label: 'text', values: [...text], tones: Object.fromEntries([...text].map((_, k) => [k, 'done' as Tone])) },
      matchesLayer(),
    ],
    vars: { totalMatches: found.length, matches: found.join(', ') },
  })

  return {
    input: `patterns = [${patterns.map((p) => `"${p}"`).join(', ')}], text = "${text}"`,
    pseudo: [
      'root ← empty trie node',
      'insert each pattern into trie; mark out[node]',
      'queue ← children of root (fail ← root)',
      'while queue not empty:',
      '  u ← dequeue()',
      '  for (ch, v) in u.children:',
      '    v.fail ← follow u.fail until ch exists (or root)',
      '    v.out ← v.out ∪ v.fail.out; enqueue(v)',
      'state ← root',
      'for ch in text:',
      '  while state ≠ root and ch ∉ state: state ← state.fail',
      '  if ch ∈ state: state ← state[ch]',
      '  if state.out not empty: report all matches in state.out',
    ],
    frames,
  }
}
