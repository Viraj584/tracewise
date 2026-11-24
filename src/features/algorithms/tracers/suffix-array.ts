import { recorder, type ArrayLayer, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const s = 'banana$'
  const n = s.length
  const { frames, rec } = recorder()

  let sa = Array.from({ length: n }, (_, i) => i)
  let rank = Array.from({ length: n }, (_, i) => s.charCodeAt(i))
  // Compress initial single-char ranks to 0..k-1
  const uniqueChars = [...new Set([...s])].sort()
  rank = [...s].map((ch) => uniqueChars.indexOf(ch))
  const lcp: (number | null)[] = Array(n).fill(null)

  const layers = (opts: {
    sTones?: Record<number, Tone>
    sPtrs?: Record<string, number>
    saTones?: Record<number, Tone>
    saPtrs?: Record<string, number>
    rankTones?: Record<number, Tone>
    keys?: string[]
    keysTones?: Record<number, Tone>
    lcpTones?: Record<number, Tone>
    lcpPtrs?: Record<string, number>
    showLcp?: boolean
  } = {}): ArrayLayer[] => {
    const out: ArrayLayer[] = [
      { label: 's', values: [...s], tones: opts.sTones, pointers: opts.sPtrs },
      { label: 'sa', values: [...sa], ids: [...sa], tones: opts.saTones, pointers: opts.saPtrs },
    ]
    if (opts.keys) {
      out.push({ label: 'key', values: opts.keys, tones: opts.keysTones })
    } else {
      out.push({ label: 'rank', values: [...rank], tones: opts.rankTones })
    }
    if (opts.showLcp) {
      const settled: Record<number, Tone> = {}
      for (let i = 0; i < n; i++) if (lcp[i] !== null) settled[i] = 'visited'
      out.push({ label: 'lcp', values: [...lcp], tones: { ...settled, ...opts.lcpTones }, pointers: opts.lcpPtrs })
    }
    return out
  }

  rec({
    note: `Build the suffix array of "${s}" (sentinel '$' < all letters). Start with each suffix ranked by its first character: $=0, a=1, b=2, n=3.`,
    line: 0,
    arrays: layers({ rankTones: Object.fromEntries(rank.map((_, i) => [i, 'frontier' as Tone])) }),
    vars: { phase: 'init', k: 1 },
  })

  // Initial sort by 1-character rank
  sa = [...sa].sort((a, b) => rank[a] - rank[b] || a - b)
  rec({
    note: `Sort suffixes by their first character → sa = [${sa.join(', ')}]. Ties remain among the 'a' suffixes (1, 3, 5) and 'n' suffixes (2, 4).`,
    line: 1,
    arrays: layers({ saTones: { 0: 'done', 1: 'compare', 2: 'compare', 3: 'compare', 4: 'done', 5: 'compare', 6: 'compare' } }),
    vars: { phase: 'sort 1-char', sa: `[${sa.join(',')}]` },
  })

  // Prefix doubling
  for (let k = 1; k < n; k *= 2) {
    const pairOf = (idx: number): [number, number] => [rank[idx], idx + k < n ? rank[idx + k] : -1]
    const beforeKeys = sa.map((idx) => {
      const [a, b] = pairOf(idx)
      return `${a},${b}`
    })
    rec({
      note: `Doubling step k = ${k}: pair each suffix's rank[i] with rank[i + ${k}] (−1 past the end) so sorting compares prefixes of length ${2 * k}.`,
      line: 3,
      arrays: layers({
        saTones: Object.fromEntries(sa.map((_, i) => [i, 'active' as Tone])),
        keys: beforeKeys,
        keysTones: Object.fromEntries(sa.map((_, i) => [i, 'compare' as Tone])),
      }),
      vars: { phase: 'doubling', k, prefixLen: 2 * k },
    })

    sa = [...sa].sort((a, b) => {
      const [a1, a2] = pairOf(a)
      const [b1, b2] = pairOf(b)
      return a1 - b1 || a2 - b2
    })
    const sortedKeys = sa.map((idx) => {
      const [a, b] = pairOf(idx)
      return `${a},${b}`
    })

    rec({
      note: `Sorted by length-${2 * k} rank pairs → sa = [${sa.join(', ')}]. Suffixes slide into their refined lexicographic order.`,
      line: 4,
      arrays: layers({
        saTones: Object.fromEntries(sa.map((_, i) => [i, 'swap' as Tone])),
        keys: sortedKeys,
        keysTones: Object.fromEntries(sa.map((_, i) => [i, 'visited' as Tone])),
      }),
      vars: { phase: 'doubling', k, sa: `[${sa.join(',')}]` },
    })

    const nextRank = Array<number>(n).fill(0)
    nextRank[sa[0]] = 0
    for (let i = 1; i < n; i++) {
      const [p1, p2] = pairOf(sa[i - 1])
      const [c1, c2] = pairOf(sa[i])
      nextRank[sa[i]] = nextRank[sa[i - 1]] + (p1 === c1 && p2 === c2 ? 0 : 1)
    }
    rank = nextRank
    const distinct = rank[sa[n - 1]] + 1

    rec({
      note: distinct === n
        ? `Re-ranked: all ${n} suffixes now have distinct ranks 0..${n - 1}, so prefix doubling finishes early with the exact suffix array.`
        : `Re-ranked into ${distinct} groups: equal pairs keep the same rank, so double k to ${2 * k} to break the remaining ties.`,
      line: distinct === n ? 6 : 5,
      arrays: layers({
        saTones: Object.fromEntries(sa.map((_, i) => [i, (distinct === n ? 'done' : 'visited') as Tone])),
        rankTones: Object.fromEntries(rank.map((_, i) => [i, (distinct === n ? 'done' : 'swap') as Tone])),
      }),
      vars: { phase: 'doubling', k, distinctRanks: distinct },
    })

    if (distinct === n) break
  }

  // Phase 2: Kasai's O(n) LCP algorithm
  const inv = Array<number>(n).fill(0)
  for (let r = 0; r < n; r++) inv[sa[r]] = r
  rank = inv
  lcp[0] = 0

  rec({
    note: `Phase 2 (Kasai's algorithm): compute lcp[r] = longest common prefix of sa[r] and sa[r − 1]. Walk suffixes in text order i = 0..${n - 1} so matched length h drops by at most 1.`,
    line: 8,
    arrays: layers({
      saTones: Object.fromEntries(sa.map((_, i) => [i, 'visited' as Tone])),
      lcpTones: { 0: 'done' },
      showLcp: true,
    }),
    vars: { phase: 'Kasai LCP', h: 0 },
  })

  let h = 0
  for (let i = 0; i < n; i++) {
    const pos = inv[i]
    if (pos === 0) {
      lcp[0] = 0
      h = 0
      continue
    }
    const prev = sa[pos - 1]
    const reused = h
    while (i + h < n && prev + h < n && s[i + h] === s[prev + h]) h++
    lcp[pos] = h

    const sTones: Record<number, Tone> = {}
    for (let k = 0; k < h; k++) {
      sTones[i + k] = k < reused ? 'visited' : 'compare'
      sTones[prev + k] = k < reused ? 'visited' : 'compare'
    }
    if (i + h < n) sTones[i + h] = 'active'
    if (prev + h < n) sTones[prev + h] = 'active'

    const suffixI = s.slice(i)
    const suffixPrev = s.slice(prev)
    const reuseNote = reused > 0 ? ` Start from h = ${reused} (reusing ${reused} already-matched char${reused > 1 ? 's' : ''}).` : ''
    rec({
      note: `i = ${i} ("${suffixI}", sa[${pos}]) vs neighbor sa[${pos - 1}] = ${prev} ("${suffixPrev}").${reuseNote} Common prefix length is ${h} → lcp[${pos}] = ${h}.`,
      line: 11,
      arrays: layers({
        sTones,
        sPtrs: { i, prev },
        saTones: { [pos]: 'active', [pos - 1]: 'compare' },
        saPtrs: { pos },
        lcpTones: { [pos]: 'swap' },
        lcpPtrs: { pos },
        showLcp: true,
      }),
      vars: { phase: 'Kasai LCP', i, pos, prev, startH: reused, 'lcp[pos]': h, nextH: Math.max(0, h - 1) },
    })

    if (h > 0) h--
  }

  rec({
    note: `Done: sa = [${sa.join(', ')}] lists all suffixes in sorted order, and lcp = [${lcp.join(', ')}] records adjacent shared prefix lengths (max LCP = 3 for "ana$" and "anana$").`,
    line: 12,
    arrays: layers({
      sTones: Object.fromEntries([...s].map((_, i) => [i, 'visited' as Tone])),
      saTones: Object.fromEntries(sa.map((_, i) => [i, 'done' as Tone])),
      lcpTones: { ...Object.fromEntries(lcp.map((_, i) => [i, 'done' as Tone])), 3: 'found' },
      showLcp: true,
    }),
    vars: { sa: `[${sa.join(', ')}]`, lcp: `[${lcp.join(', ')}]` },
  })

  return {
    input: `s = "${s}" (length ${n}, sentinel '$' smallest)`,
    pseudo: [
      'rank[i] ← charRank(s[i]) for i = 0..n−1',
      'sort sa by rank',
      'for k ← 1, 2, 4, … < n:',
      '  key(i) ← (rank[i], rank[i + k] or −1)',
      '  sort sa by key',
      '  assign compressed ranks from sorted keys',
      '  if all ranks distinct: break',
      '',
      'h ← 0; inv[sa[r]] ← r',
      'for i ← 0 to n − 1:',
      '  prev ← sa[inv[i] − 1]',
      '  while s[i + h] = s[prev + h]: h ← h + 1; lcp[inv[i]] ← h',
      '  h ← max(0, h − 1); return (sa, lcp)',
    ],
    frames,
  }
}
