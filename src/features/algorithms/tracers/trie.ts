import { recorder, treeLayout, type ArrayLayer, type GraphEdge, type Tone, type Tracer } from '../trace'

interface TrieNode {
  id: string
  char: string
  end: boolean
  children: Map<string, TrieNode>
}

export const trace: Tracer = () => {
  const inserts = ['cat', 'car', 'cart', 'dog']
  const queries = ['car', 'ca', 'cab']
  const { frames, rec } = recorder()

  let nextId = 1
  const root: TrieNode = { id: 'root', char: '∅', end: false, children: new Map() }

  const buildGraph = (nodeTones: Record<string, Tone> = {}, edgeTones: Record<string, Tone> = {}) => {
    const children: Record<string, (string | null)[]> = {}
    const labels: Record<string, string> = {}
    const badges: Record<string, string> = {}
    const edges: GraphEdge[] = []

    const walk = (n: TrieNode) => {
      labels[n.id] = n.char
      if (n.end) badges[n.id] = 'end'
      const kids = [...n.children.values()]
      children[n.id] = kids.map((k) => k.id)
      for (const k of kids) {
        edges.push({ from: n.id, to: k.id })
        walk(k)
      }
    }
    walk(root)
    return {
      label: 'Trie (end = completes a stored word)',
      nodes: treeLayout(root.id, children, labels),
      edges,
      nodeTones,
      edgeTones,
      badges,
      plain: true,
    }
  }

  const wordLayer = (label: string, word: string, idx: number, tone: Tone = 'active'): ArrayLayer => ({
    label,
    values: [...word],
    tones: Object.fromEntries(
      [...word].map((_, i) => [i, (i < idx ? 'visited' : i === idx ? tone : 'frontier') as Tone]),
    ),
    pointers: idx >= 0 && idx < word.length ? { i: idx } : undefined,
  })

  rec({
    note: 'Start with an empty root node. Each edge adds one letter so words that share a prefix reuse the same path from the root.',
    line: 0,
    graph: buildGraph({ root: 'active' }),
    arrays: [{ label: 'words', values: inserts }],
  })

  for (const word of inserts) {
    let cur = root
    const pathNodes: Record<string, Tone> = { root: 'visited' }
    const pathEdges: Record<string, Tone> = {}
    rec({
      note: `Insert "${word}": start at the root and walk letter by letter.`,
      line: 1,
      graph: buildGraph({ root: 'active' }),
      arrays: [wordLayer('insert', word, 0)],
      vars: { op: 'insert', word },
    })
    for (let i = 0; i < word.length; i++) {
      const ch = word[i]
      const existing = cur.children.get(ch)
      if (existing) {
        pathEdges[`${cur.id}-${existing.id}`] = 'visited'
        cur = existing
        pathNodes[cur.id] = 'compare'
        rec({
          note: `Letter '${ch}' already exists along this prefix, so reuse node '${ch}'.`,
          line: 3,
          graph: buildGraph({ ...pathNodes, [cur.id]: 'compare' }, { ...pathEdges }),
          arrays: [wordLayer('insert', word, i, 'compare')],
          vars: { op: 'insert', word, i, char: ch, reused: true },
        })
        pathNodes[cur.id] = 'visited'
      } else {
        const node: TrieNode = { id: `n${nextId++}`, char: ch, end: false, children: new Map() }
        cur.children.set(ch, node)
        pathEdges[`${cur.id}-${node.id}`] = 'swap'
        cur = node
        rec({
          note: `No '${ch}' child here, so create a new node for '${ch}'.`,
          line: 4,
          graph: buildGraph({ ...pathNodes, [cur.id]: 'swap' }, { ...pathEdges }),
          arrays: [wordLayer('insert', word, i, 'swap')],
          vars: { op: 'insert', word, i, char: ch, reused: false },
        })
        pathNodes[cur.id] = 'visited'
        pathEdges[Object.keys(pathEdges).at(-1)!] = 'visited'
      }
    }
    cur.end = true
    rec({
      note: `Reached the end of "${word}"; mark this '${cur.char}' node as a word ending.`,
      line: 5,
      graph: buildGraph({ ...pathNodes, [cur.id]: 'done' }, { ...pathEdges }),
      arrays: [wordLayer('insert', word, word.length)],
      vars: { op: 'insert', word, markedEnd: true },
    })
  }

  const results: string[] = []
  for (const query of queries) {
    let cur: TrieNode = root
    const pathNodes: Record<string, Tone> = { root: 'visited' }
    const pathEdges: Record<string, Tone> = {}
    let failed = false
    for (let i = 0; i < query.length; i++) {
      const ch = query[i]
      const next = cur.children.get(ch)
      if (!next) {
        rec({
          note: `Search "${query}": node '${cur.char}' has no '${ch}' child, so "${query}" is not in the trie.`,
          line: 9,
          graph: buildGraph({ ...pathNodes, [cur.id]: 'muted' }, { ...pathEdges }),
          arrays: [wordLayer('search', query, i, 'muted')],
          vars: { op: 'search', query, i, char: ch, found: false },
        })
        failed = true
        results.push(`${query}:no`)
        break
      }
      pathEdges[`${cur.id}-${next.id}`] = 'compare'
      cur = next
      pathNodes[cur.id] = 'compare'
      rec({
        note: `Search "${query}": matched '${ch}' at depth ${i + 1}, continue down the branch.`,
        line: 10,
        graph: buildGraph({ ...pathNodes }, { ...pathEdges }),
        arrays: [wordLayer('search', query, i, 'compare')],
        vars: { op: 'search', query, i, char: ch },
      })
      pathNodes[cur.id] = 'visited'
      pathEdges[Object.keys(pathEdges).at(-1)!] = 'visited'
    }
    if (!failed) {
      const ok = cur.end
      results.push(`${query}:${ok ? 'yes' : 'no'}`)
      rec({
        note: ok
          ? `Search "${query}": ended at '${cur.char}' which has the end marker, so "${query}" is found.`
          : `Search "${query}": the path exists as a prefix, but '${cur.char}' has no end marker, so "${query}" is not a stored word.`,
        line: 11,
        graph: buildGraph({ ...pathNodes, [cur.id]: ok ? 'found' : 'muted' }, { ...pathEdges }),
        arrays: [wordLayer('search', query, query.length)],
        vars: { op: 'search', query, isEnd: ok, found: ok },
      })
    }
  }

  rec({
    note: `All insertions and lookups are complete: "car" was found, while "ca" (prefix only) and "cab" (missing branch) returned false.`,
    line: 11,
    graph: buildGraph(),
    arrays: [{ label: 'results', values: results, tones: { 0: 'found', 1: 'muted', 2: 'muted' } }],
  })

  return {
    input: `Insert ${inserts.join(', ')}; search ${queries.join(', ')}`,
    pseudo: [
      'root ← empty node',
      'function insert(word):',
      '  cur ← root',
      '  for ch in word:',
      '    if ch not in cur.children: create node',
      '  cur.isEnd ← true',
      '',
      'function search(word):',
      '  cur ← root',
      '  for ch in word: if missing return false',
      '    cur ← cur.children[ch]',
      '  return cur.isEnd',
    ],
    frames,
  }
}
