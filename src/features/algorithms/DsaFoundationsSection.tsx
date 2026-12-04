import { useState } from 'react'
import { BookOpen, Compass, Cpu, Gauge, Layers } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TEXTBOOK_LIBRARY } from './textbook-notes'

type TabId = 'complexity' | 'structures' | 'paradigms' | 'blueprint'

const TABS: { id: TabId; label: string; sub: string; icon: typeof Gauge }[] = [
  { id: 'complexity', label: 'Big-O & Recurrences', sub: 'CLRS Ch. 3–4, 16 · Sedgewick §1.4', icon: Gauge },
  { id: 'structures', label: 'Data Structures Matrix', sub: 'Skiena Ch. 3 · Karumanchi Ch. 2–8', icon: Layers },
  { id: 'paradigms', label: '6 Design Paradigms', sub: 'Skiena Ch. 4–10 · Grokking AI Ch. 2–4', icon: Cpu },
  { id: 'blueprint', label: 'Problem-Solving Blueprint', sub: 'Skiena Checklist · 5-Book Shelf', icon: Compass },
]

const CONSTRAINT_TABLE = [
  { n: 'N ≤ 10–11', complexity: 'O(N!)', patterns: 'Permutations, brute-force TSP, exact backtracking' },
  { n: 'N ≤ 20–22', complexity: 'O(2^N · N)', patterns: 'Subsets, Bitmask DP (Held-Karp), meet-in-the-middle (N ≤ 40)' },
  { n: 'N ≤ 400–500', complexity: 'O(N³)', patterns: 'Floyd-Warshall, Interval DP (Matrix Chain), 3-nested DP' },
  { n: 'N ≤ 3,000–5,000', complexity: 'O(N²)', patterns: '2D DP (LCS, Edit Distance), all-pairs checks, dense Prim' },
  { n: 'N ≤ 10⁵–5×10⁵', complexity: 'O(N log N)', patterns: 'Sorting, Binary Search, Heaps, Segment/Fenwick Tree, Dijkstra, LIS' },
  { n: 'N ≤ 10⁶–10⁷', complexity: 'O(N)', patterns: 'Two Pointers, Sliding Window, Prefix Sums, Monotonic Stack, BFS/DFS, KMP' },
  { n: 'N ≤ 10¹⁸', complexity: 'O(log N) or O(√N)', patterns: 'Binary Search on Answer, Fast Power, GCD, Matrix Exponentiation, Digit DP' },
]

const MASTER_THEOREM = [
  {
    caseName: 'Case 1 · Leaf-heavy',
    condition: 'f(n) = O(n^(log_b a − ε))',
    result: 'T(n) = Θ(n^(log_b a))',
    example: 'Tree traversal T(n) = 2T(n/2) + O(1) ⇒ Θ(n); Strassen T(n) = 7T(n/2) + Θ(n²) ⇒ Θ(n^2.81).',
  },
  {
    caseName: 'Case 2 · Balanced',
    condition: 'f(n) = Θ(n^(log_b a) · log^k n)',
    result: 'T(n) = Θ(n^(log_b a) · log^(k+1) n)',
    example: 'Binary Search T(n) = T(n/2) + Θ(1) ⇒ Θ(log n); Merge Sort T(n) = 2T(n/2) + Θ(n) ⇒ Θ(n log n).',
  },
  {
    caseName: 'Case 3 · Root-heavy',
    condition: 'f(n) = Ω(n^(log_b a + ε)) (+ regularity)',
    result: 'T(n) = Θ(f(n))',
    example: 'Quickselect expected T(n) = T(n/2) + Θ(n) ⇒ Θ(n) (work halves every level).',
  },
]

const DS_MATRIX = [
  { name: 'Dynamic Array', access: 'O(1)', search: 'O(n) / O(log n)*', mutate: 'End O(1)* · Mid O(n)', ordered: 'If sorted', cache: 'Excellent', useWhen: 'Default container; sequential scans, two pointers, prefix sums, binary search.' },
  { name: 'Doubly Linked List', access: 'O(n)', search: 'O(n)', mutate: 'O(1) with node ref', ordered: 'Insertion', cache: 'Poor (pointers)', useWhen: 'O(1) middle splice/evict when paired with a hash map (LRU/LFU caches).' },
  { name: 'Stack / Deque', access: 'Ends O(1)', search: 'O(n)', mutate: 'Ends O(1)*', ordered: 'LIFO / FIFO', cache: 'Very Good', useWhen: 'BFS, 0-1 BFS, iterative DFS, bracket parsing, monotonic stack/window max.' },
  { name: 'Hash Table', access: '—', search: 'O(1) exp.', mutate: 'O(1) exp.', ordered: 'No', cache: 'Good (open addr)', useWhen: 'Frequency maps, O(1) membership, Two-Sum, prefix-sum counts, memoization.' },
  { name: 'Binary Heap', access: 'Min/Max O(1)', search: 'O(n)', mutate: 'O(log n)', ordered: 'Partial', cache: 'Good (array)', useWhen: 'Dijkstra, Prim, Huffman, Top-K streams, two-heap running median, scheduling.' },
  { name: 'Balanced BST (AVL/RB)', access: 'O(log n)', search: 'O(log n)', mutate: 'O(log n)', ordered: 'Yes (sorted)', cache: 'Moderate', useWhen: 'Dynamic ordered set: floor/ceiling, predecessor/successor, range scan, rank.' },
  { name: 'Trie (Prefix Tree)', access: '—', search: 'O(L)', mutate: 'O(L)', ordered: 'Lexicographic', cache: 'Moderate', useWhen: 'Autocomplete, prefix matching, Word Search pruning, bitwise Max-XOR.' },
  { name: 'Union-Find (DSU)', access: '—', search: 'O(α(n))', mutate: 'O(α(n))', ordered: 'Equivalence', cache: 'Excellent', useWhen: 'Kruskal MST, dynamic connectivity, cycle check in undirected graphs.' },
  { name: 'Fenwick Tree (BIT)', access: 'Prefix O(log n)', search: 'O(log n)', mutate: 'Point O(log n)', ordered: 'Index range', cache: 'Excellent', useWhen: 'Dynamic prefix sums, inversion counts, k-th order statistic in ~10 lines.' },
  { name: 'Segment Tree', access: 'Range O(log n)', search: 'O(log n)', mutate: 'Range O(log n)', ordered: 'Index range', cache: 'Good', useWhen: 'Dynamic range min/max/gcd/sum with lazy range updates or tree-walking.' },
]

const PARADIGMS = [
  {
    name: '1. Divide & Conquer',
    source: 'CLRS Ch. 4 · Sedgewick §2.2',
    recipe: 'Split input into disjoint smaller subproblems, solve recursively, and combine results cleanly.',
    proof: 'Induction on subproblem size + Master Theorem to verify combine work does not blow up.',
    examples: 'Merge Sort, Quicksort, Binary Search, Closest Pair of Points, Inversion Counting.',
  },
  {
    name: '2. Greedy Algorithms',
    source: 'CLRS Ch. 15 · Skiena Ch. 1.2',
    recipe: 'Sort or heapify by a local priority key and lock in each choice permanently without backtracking.',
    proof: 'MUST prove safe via Exchange Argument or Stays-Ahead — always try to build a 3-item counterexample first!',
    examples: 'Interval Scheduling, Huffman Coding, Kruskal/Prim MST, Dijkstra (non-negative weights).',
  },
  {
    name: '3. Dynamic Programming (5-Step Recipe)',
    source: 'CLRS Ch. 14 · Skiena Ch. 10',
    recipe: '① Define minimal state ② Write recurrence from smaller states ③ Set base cases ④ Order evaluation (topological DAG) ⑤ Optimize space (rolling array).',
    proof: 'Optimal substructure + overlapping subproblems (no cycles in state dependency graph).',
    examples: 'Kadane, Coin Change, 0/1 Knapsack, LIS, LCS, Edit Distance, Interval/Tree/Bitmask/Digit DP.',
  },
  {
    name: '4. Backtracking & Pruning (CSP)',
    source: 'Skiena Ch. 9 · Grokking AI Ch. 4',
    recipe: 'Build partial solutions step-by-step, mutate in-place, undo on return, and prune dead branches early.',
    proof: 'Completeness of search tree + soundness of pruning predicates (MRV heuristic, symmetry breaking, bitmasks).',
    examples: 'Subsets, Permutations, Combination Sum, N-Queens, Sudoku Solver, Word Search.',
  },
  {
    name: '5. Graph Modeling & State-Space Search',
    source: 'Skiena Ch. 7–8 · Grokking AI Ch. 2',
    recipe: 'Encode problem states as vertices (e.g., (node, fuelLeft) or (cell, keysMask)) and legal transitions as edges.',
    proof: 'BFS optimality for uniform cost; Dijkstra for ≥ 0 weights; Bellman-Ford for negative weights; Toposort for DAG DP.',
    examples: 'Word Ladder, Course Schedule, Shortest Path with Keys, Arbitrage, Network Max Flow.',
  },
  {
    name: '6. Informed Heuristic Search (A*)',
    source: 'Grokking AI Ch. 3 · Skiena Ch. 9.6',
    recipe: 'Prioritize frontier states by f(n) = g(n) + h(n), guiding expansion straight toward the goal.',
    proof: 'Admissible h(n) ≤ h*(n) guarantees optimal path; consistent h(u) ≤ w(u,v) + h(v) ensures single expansion per node.',
    examples: 'Grid pathfinding (Manhattan/Octile), 15-Puzzle (IDA*), robot motion planning, game AI.',
  },
]

const SOLVE_STEPS = [
  {
    step: '1. Decode constraints before thinking',
    detail: 'Read N and limits first. N ≤ 20 screams Bitmask DP/Backtracking; N ≤ 2000 hints O(N²) DP; N ≤ 2×10⁵ demands O(N log N) or O(N). Check negative numbers, duplicates, and disconnected graphs.',
  },
  {
    step: '2. Write the dumb brute-force mental model',
    detail: 'Always know the O(N²) or exponential baseline in 30 seconds. You cannot optimize what you cannot clearly state.',
  },
  {
    step: '3. Diagnose the exact bottleneck (BUD)',
    detail: 'Spot Bottlenecks (repeated inner scans → hash map, binary search, heap, monotonic stack), Unnecessary work (sorting first!), and Duplicated work (overlapping subproblems → DP memoization).',
  },
  {
    step: '4. Try to break your idea with a tiny counterexample',
    detail: 'Especially for Greedy! Test a 3-element edge case (all negatives, ties, disconnected components, empty/single item) before writing a single line of code.',
  },
  {
    step: '5. State your loop invariant or DP meaning in one sentence',
    detail: 'Write one crisp comment: e.g., "dp[i][w] = max value from first i items with weight ≤ w" or "window [l..r] has ≤ k zeros". Off-by-one bugs vanish when the invariant is explicit.',
  },
  {
    step: '6. Dry-run by hand, then code & post-mortem',
    detail: 'Trace 1 normal case + 2 edge cases on paper. After solving (or reading an editorial), record the core pattern and re-solve from scratch 5 days later via Spaced Repetition.',
  },
]

export function DsaFoundationsSection() {
  const [tab, setTab] = useState<TabId>('complexity')

  return (
    <section aria-labelledby="dsa-foundations-h" className="mb-12 rounded-[8px] border border-line bg-mask-raised/35 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
            <BookOpen className="size-3.5" aria-hidden /> Synthesized from 5 canonical DSA textbooks
          </p>
          <h2 id="dsa-foundations-h" className="mt-1 font-display text-[28px] font-[740] tracking-[-0.015em] [font-stretch:82%] text-silk">
            Complete DSA Textbook Foundations
          </h2>
          <p className="mt-1 max-w-[72ch] text-[14.5px] text-silk-dim">
            Master the core theory before drilling code: asymptotic bounds, constraint-to-complexity mapping, Master Theorem, data-structure trade-offs, and algorithm design paradigms. Open any algorithm below for its exact loop invariant, proof sketch, and book chapters.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TEXTBOOK_LIBRARY.map((b) => (
            <span
              key={b.code}
              title={`${b.title} — ${b.authors}`}
              className="rounded-[3px] border border-copper/40 bg-copper/10 px-2 py-0.5 font-mono text-[11px] text-copper-bright"
            >
              {b.short}
            </span>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="DSA Textbook Foundations" className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {TABS.map((t) => {
          const Icon = t.icon
          const active = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                'flex items-start gap-2.5 rounded-[6px] border px-3.5 py-2.5 text-left transition-colors',
                active
                  ? 'border-copper bg-copper/15 text-silk'
                  : 'border-line bg-mask-sunken/50 text-silk-dim hover:border-copper/50 hover:text-silk',
              )}
            >
              <Icon className={cn('mt-0.5 size-4 shrink-0', active ? 'text-copper-bright' : 'text-silk-dim')} aria-hidden />
              <span className="min-w-0">
                <span className="block font-display text-[15px] font-[720] leading-tight [font-stretch:88%]">{t.label}</span>
                <span className="mt-0.5 block truncate font-mono text-[10.5px] text-silk-dim">{t.sub}</span>
              </span>
            </button>
          )
        })}
      </div>

      {/* Tab Panel 1: Complexity, Constraints & Recurrences */}
      {tab === 'complexity' && (
        <div role="tabpanel" className="mt-5 space-y-5">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-[6px] border border-line bg-mask/75 p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-copper">Big-O · O(g(n))</p>
              <p className="mt-1 text-[14px] text-silk-dim">
                <strong className="text-silk">Asymptotic upper bound</strong> (at most c·g(n) for large n). Used to guarantee worst-case runtime will never blow past the time limit.
              </p>
            </div>
            <div className="rounded-[6px] border border-line bg-mask/75 p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-copper">Big-Theta · Θ(g(n))</p>
              <p className="mt-1 text-[14px] text-silk-dim">
                <strong className="text-silk">Tight bound</strong> (both O and Ω). Merge Sort is Θ(n log n) because every input takes proportional to n log n work.
              </p>
            </div>
            <div className="rounded-[6px] border border-line bg-mask/75 p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-copper">Big-Omega · Ω(g(n))</p>
              <p className="mt-1 text-[14px] text-silk-dim">
                <strong className="text-silk">Asymptotic lower bound</strong> (at least c·g(n)). Decision trees prove every comparison sort requires Ω(n log n) worst-case comparisons.
              </p>
            </div>
          </div>

          {/* Input Constraint Table */}
          <div className="overflow-hidden rounded-[6px] border border-line bg-mask/80">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-mask-sunken/70 px-4 py-2.5">
              <span className="font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper">
                LeetCode &amp; Codeforces Rule of Thumb (~10⁸ ops / second)
              </span>
              <span className="font-mono text-[11px] text-silk-dim">Read N first → narrow down the algorithm family immediately</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-line font-mono text-[11px] uppercase tracking-[0.06em] text-silk-dim">
                    <th className="px-4 py-2">Input Size N</th>
                    <th className="px-4 py-2">Max Safe Complexity</th>
                    <th className="px-4 py-2">Typical Algorithms &amp; Patterns</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {CONSTRAINT_TABLE.map((row) => (
                    <tr key={row.n} className="hover:bg-mask-raised/40">
                      <td className="whitespace-nowrap px-4 py-2 font-mono font-semibold text-copper-bright">{row.n}</td>
                      <td className="whitespace-nowrap px-4 py-2 font-mono text-silk">{row.complexity}</td>
                      <td className="px-4 py-2 text-silk-dim">{row.patterns}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Master Theorem + Amortized Analysis */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[6px] border border-line bg-mask/80 p-4">
              <h3 className="font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper">
                Master Theorem · T(n) = a·T(n/b) + f(n) (CLRS Ch. 4.5)
              </h3>
              <p className="mt-1 text-[13.5px] text-silk-dim">
                Compare leaf work <code className="font-mono text-silk">n^(log_b a)</code> against combine work <code className="font-mono text-silk">f(n)</code>:
              </p>
              <ul className="mt-3 space-y-2.5 text-[13.5px]">
                {MASTER_THEOREM.map((m) => (
                  <li key={m.caseName} className="rounded-[4px] border border-line bg-mask-sunken/50 p-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold text-silk">{m.caseName}</span>
                      <span className="font-mono text-[12px] text-copper-bright">{m.result}</span>
                    </div>
                    <p className="mt-0.5 font-mono text-[11.5px] text-silk-dim">If {m.condition}</p>
                    <p className="mt-1 text-[13px] text-silk-dim">{m.example}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[6px] border border-line bg-mask/80 p-4">
              <h3 className="font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper">
                Amortized Analysis · Why Rare Spikes Still Average O(1) (CLRS Ch. 16)
              </h3>
              <p className="mt-1 text-[13.5px] text-silk-dim">
                Worst-case single-op bounds can be misleading when expensive steps cannot happen back-to-back. Three textbook tools prove tight sequence bounds:
              </p>
              <ul className="mt-3 space-y-2.5 text-[13.5px]">
                <li className="rounded-[4px] border border-line bg-mask-sunken/50 p-2.5">
                  <strong className="text-silk">1. Aggregate Method:</strong> Bound total work of <em>m</em> operations, then divide by <em>m</em>. Example: Monotonic Stack pushes each element once and pops at most once ⇒ ≤ 2n ops ⇒ O(1) amortized per element.
                </li>
                <li className="rounded-[4px] border border-line bg-mask-sunken/50 p-2.5">
                  <strong className="text-silk">2. Accounting (Banker’s) Method:</strong> Pre-pay extra "credits" on cheap ops to pay for rare expensive ops. Example: Charge 3 credits per dynamic-array push (1 to insert, 2 saved to later copy itself and an older item on doubling).
                </li>
                <li className="rounded-[4px] border border-line bg-mask-sunken/50 p-2.5">
                  <strong className="text-silk">3. Potential Method (Φ):</strong> Define stored energy Φ(D) ≥ Φ(D₀). Amortized cost = actual + ΔΦ. Proves KMP (Φ = j), Dynamic Tables (Φ = 2·size − cap), Splay Trees, and Union-Find.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tab Panel 2: Data Structures Matrix */}
      {tab === 'structures' && (
        <div role="tabpanel" className="mt-5 overflow-hidden rounded-[6px] border border-line bg-mask/80">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-mask-sunken/70 px-4 py-2.5">
            <span className="font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper">
              Skiena’s Data Structure Trade-Off Matrix (* = amortized / sorted)
            </span>
            <span className="font-mono text-[11px] text-silk-dim">Pick the structure first — the algorithm often falls out naturally</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-line font-mono text-[10.5px] uppercase tracking-[0.06em] text-silk-dim">
                  <th className="px-3.5 py-2">Structure</th>
                  <th className="px-3.5 py-2">Access</th>
                  <th className="px-3.5 py-2">Search</th>
                  <th className="px-3.5 py-2">Insert / Delete</th>
                  <th className="px-3.5 py-2">Ordered?</th>
                  <th className="px-3.5 py-2">Cache</th>
                  <th className="px-3.5 py-2">Reach for it when…</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {DS_MATRIX.map((d) => (
                  <tr key={d.name} className="hover:bg-mask-raised/40">
                    <td className="whitespace-nowrap px-3.5 py-2 font-semibold text-silk">{d.name}</td>
                    <td className="whitespace-nowrap px-3.5 py-2 font-mono text-[12px] text-silk-dim">{d.access}</td>
                    <td className="whitespace-nowrap px-3.5 py-2 font-mono text-[12px] text-copper-bright">{d.search}</td>
                    <td className="whitespace-nowrap px-3.5 py-2 font-mono text-[12px] text-silk">{d.mutate}</td>
                    <td className="whitespace-nowrap px-3.5 py-2 text-silk-dim">{d.ordered}</td>
                    <td className="whitespace-nowrap px-3.5 py-2 font-mono text-[11.5px] text-silk-dim">{d.cache}</td>
                    <td className="min-w-[260px] px-3.5 py-2 text-silk-dim">{d.useWhen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Panel 3: 6 Algorithm Design Paradigms */}
      {tab === 'paradigms' && (
        <div role="tabpanel" className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {PARADIGMS.map((p) => (
            <div key={p.name} className="flex flex-col rounded-[6px] border border-line bg-mask/80 p-4">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-copper">{p.source}</p>
              <h3 className="mt-1 font-display text-[19px] font-[730] [font-stretch:86%] text-silk">{p.name}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-silk-dim">
                <strong className="text-silk">Core recipe:</strong> {p.recipe}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-silk-dim">
                <strong className="text-silk">Correctness check:</strong> {p.proof}
              </p>
              <p className="mt-auto border-t border-line pt-2.5 font-mono text-[11.5px] text-copper-bright">
                {p.examples}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tab Panel 4: Problem-Solving Blueprint & 5-Book Shelf */}
      {tab === 'blueprint' && (
        <div role="tabpanel" className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="rounded-[6px] border border-line bg-mask/80 p-4">
            <h3 className="font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper">
              6-Step Textbook Blueprint for Unseen Problems
            </h3>
            <ol className="mt-3 space-y-2.5">
              {SOLVE_STEPS.map((s) => (
                <li key={s.step} className="rounded-[4px] border border-line bg-mask-sunken/50 p-3">
                  <p className="font-semibold text-silk">{s.step}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-silk-dim">{s.detail}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[6px] border border-line bg-mask/80 p-4">
            <h3 className="font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper">
              How the 5 Textbooks Fit Together
            </h3>
            <p className="mt-1 text-[13.5px] text-silk-dim">
              Every algorithm page below synthesizes exact chapter references, proofs, trade-offs, and twists across these five references:
            </p>
            <ul className="mt-3 space-y-2.5">
              {TEXTBOOK_LIBRARY.map((b) => (
                <li key={b.code} className="rounded-[4px] border border-line bg-mask-sunken/50 p-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-silk">{b.title}</span>
                    <span className="rounded-[3px] border border-copper/40 bg-copper/10 px-1.5 py-0.5 font-mono text-[10.5px] text-copper-bright">
                      {b.short}
                    </span>
                  </div>
                  <p className="font-mono text-[11.5px] text-silk-dim">{b.authors}</p>
                  <p className="mt-1 text-[13px] text-silk-dim">{b.strength}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  )
}
