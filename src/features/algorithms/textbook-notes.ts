import type { AlgoCategory } from '@/content/schema'
import type { RecallCard } from '../study/StudyTools'

export type TextbookCode = 'CLRS' | 'Sedgewick' | 'Skiena' | 'Karumanchi' | 'GrokkingAI'

export interface TextbookMeta {
  code: TextbookCode
  short: string
  title: string
  authors: string
  strength: string
}

export const TEXTBOOK_LIBRARY: TextbookMeta[] = [
  {
    code: 'CLRS',
    short: 'CLRS 4e',
    title: 'Introduction to Algorithms, 4th Edition',
    authors: 'Cormen, Leiserson, Rivest & Stein',
    strength: 'Formal loop invariants, recurrence proofs, Master Theorem, amortized analysis, and rigorous correctness arguments.',
  },
  {
    code: 'Sedgewick',
    short: 'Sedgewick 4e',
    title: 'Algorithms, 4th Edition',
    authors: 'Robert Sedgewick & Kevin Wayne',
    strength: 'Clean production implementations, empirical cost models, sorting, symbol tables, balanced trees, graphs, and strings.',
  },
  {
    code: 'Skiena',
    short: 'Skiena ADM',
    title: 'The Algorithm Design Manual',
    authors: 'Steven S. Skiena',
    strength: 'Modeling real problems, design trade-offs, choosing the right structure, and spotting when an algorithm fails in practice.',
  },
  {
    code: 'Karumanchi',
    short: 'Karumanchi',
    title: 'Data Structures and Algorithms Made Easy',
    authors: 'Narasimha Karumanchi',
    strength: 'Interview-ready problem patterns, classic twists, pointer/edge-case drills, and step-by-step solution progression.',
  },
  {
    code: 'GrokkingAI',
    short: 'Grokking AI 2e',
    title: 'Grokking AI Algorithms, 2nd Edition',
    authors: 'Rishal Hurbans',
    strength: 'State-space search modeling, uninformed vs informed heuristic search (A*), admissibility, and constraint satisfaction.',
  },
]

export interface ChapterRef {
  book: TextbookCode
  chapter: string
  focus: string
}

export interface CategoryPrimer {
  mentalModel: string
  coreProofTool: string
  memoryAndHardware: string
  chapters: ChapterRef[]
}

export interface AlgoDeepDive {
  invariant: string
  proofSketch: string
  complexityDerivation: string
  tradeoffs: string
  variations: string[]
  chapters: ChapterRef[]
  recall: RecallCard[]
}

export const CATEGORY_PRIMERS: Record<AlgoCategory, CategoryPrimer> = {
  searching: {
    mentalModel:
      'Every fast search eliminates a large region of the search space without inspecting it. Binary search exploits monotonicity; two pointers and sliding windows exploit monotonic boundary movement so each index advances at most once.',
    coreProofTool:
      'Loop invariants on interval bounds [lo, hi] (or [l, r]): prove the answer stays inside the active window before iteration 0, after every shrink/expand step, and at termination.',
    memoryAndHardware:
      'Linear scans, prefix sums, and sliding windows stream sequentially through contiguous memory, triggering hardware prefetchers and L1 cache hits. Binary search jumps across cache lines, so for tiny arrays (n < 32) a linear scan often wins.',
    chapters: [
      { book: 'Sedgewick', chapter: '§1.1 & §1.4', focus: 'Binary search, order-of-growth experiments, and 2-sum/3-sum speedups.' },
      { book: 'Skiena', chapter: 'Ch. 2 & Ch. 4.9', focus: 'Algorithm analysis, binary search applications, and one-sided/parametric search.' },
      { book: 'Karumanchi', chapter: 'Ch. 11', focus: 'Searching patterns, rotated arrays, two-pointer pair sums, and sliding-window templates.' },
    ],
  },
  sorting: {
    mentalModel:
      'Comparison sorts gather at most 1 bit of information per comparison, forcing an Ω(n log n) lower bound (log₂(n!) decisions). Breaking that bound requires exploiting key structure (small integer range or fixed digits) via Counting or Radix sort.',
    coreProofTool:
      'Decision-tree lower bound for comparison sorting; loop invariants showing either a sorted prefix (Insertion/Selection), a partitioned pivot (Quicksort), or a merged sorted run (Mergesort).',
    memoryAndHardware:
      'Cache locality and branch prediction dominate real-world speed. Quicksort beats Heapsort by 2–4× on arrays despite worse worst-case O(n²) because sequential scans fit CPU cache lines while heap sifts jump across powers of two.',
    chapters: [
      { book: 'CLRS', chapter: 'Ch. 6–8', focus: 'Heapsort, Quicksort expected analysis, decision-tree Ω(n log n) bound, and linear-time sorts.' },
      { book: 'Sedgewick', chapter: 'Ch. 2 (§2.1–2.5)', focus: 'Elementary sorts, Mergesort, 3-way Quicksort, Heapsort, stability, and system sort engineering.' },
      { book: 'Skiena', chapter: 'Ch. 4', focus: 'Sorting as a preprocessing primitive that turns O(n²) problems into O(n log n).' },
    ],
  },
  linear: {
    mentalModel:
      'Linear containers trade off three axes: random-access indexing, O(1) structural mutation, and key lookup. Contiguous buffers win on cache speed; linked nodes win on pointer splicing; hash tables and heaps add O(1)/O(log n) associative or extremum queries.',
    coreProofTool:
      'Amortized analysis (aggregate, accounting, and potential methods) for resizing arrays and monotonic stacks, plus simple-uniform-hashing expectation bounds for hash tables.',
    memoryAndHardware:
      'Pointer-chasing structures (linked lists, separate-chaining buckets) pay allocator overhead and cache misses per hop. Modern standard libraries favor open-addressed or chunked contiguous blocks (std::deque, SwissTable) whenever possible.',
    chapters: [
      { book: 'CLRS', chapter: 'Ch. 10–11 & Ch. 16', focus: 'Elementary structures, open/chained hashing, universal hashing, and amortized dynamic tables.' },
      { book: 'Sedgewick', chapter: 'Ch. 1.3, §2.4 & §3.4', focus: 'Resizing arrays, linked lists, priority queues, and hash table implementations.' },
      { book: 'Karumanchi', chapter: 'Ch. 3–5, 7 & 14', focus: 'Linked list pointers, stack/queue/deque tricks, heaps, and hash-table interview problems.' },
    ],
  },
  trees: {
    mentalModel:
      'Trees encode hierarchy and divide-and-conquer partitions in memory. Balanced BSTs keep height O(log n) to support ordered dictionary operations; Tries branch on characters; Fenwick and Segment trees cache interval aggregates along binary decompositions.',
    coreProofTool:
      'Structural induction on subtrees and height-balance invariants (AVL balance factor ∈ {-1, 0, 1}, Red-Black black-height equality, or heap/segment aggregate consistency).',
    memoryAndHardware:
      'Binary trees with heap-allocated nodes suffer cache misses per level. Implicit array layouts (binary heaps, Fenwick trees, segment trees, Euler-tour flattened trees) pack nodes tightly and double throughput.',
    chapters: [
      { book: 'CLRS', chapter: 'Ch. 12–13 & Ch. 19', focus: 'BSTs, Red-Black trees, augmenting data structures, and disjoint-set forests.' },
      { book: 'Sedgewick', chapter: 'Ch. 3.2–3.3 & §5.2', focus: 'BSTs, Left-Leaning Red-Black trees, and multiway/ternary Tries.' },
      { book: 'Skiena', chapter: 'Ch. 3 & Ch. 15', focus: 'Dictionary trade-offs, range-query trees, and Union-Find engineering.' },
    ],
  },
  graphs: {
    mentalModel:
      'Graphs model arbitrary binary relations: networks, dependencies, grids, and state spaces. Most graph problems reduce to choosing the right state representation (vertices + edges) and running BFS/DFS, shortest paths, MST, components, or flow.',
    coreProofTool:
      'Cut property (for MSTs), triangle inequality & optimal substructure (for shortest paths), DFS parenthesis/white-path theorem (for cycles, toposort, SCCs, bridges), and Max-Flow Min-Cut duality.',
    memoryAndHardware:
      'Adjacency lists use O(V + E) memory and suit sparse real-world graphs; CSR (compressed sparse row) flat arrays eliminate pointer chasing. Adjacency matrices use O(V²) space and shine only on dense graphs or bitset-accelerated operations.',
    chapters: [
      { book: 'CLRS', chapter: 'Ch. 20–24', focus: 'BFS/DFS, topological sort, SCC, MSTs, Dijkstra, Bellman-Ford, Floyd-Warshall, and Max Flow.' },
      { book: 'Sedgewick', chapter: 'Ch. 4 (§4.1–4.4)', focus: 'Undirected/directed graphs, MSTs, shortest paths, and practical graph API design.' },
      { book: 'Skiena', chapter: 'Ch. 7–8', focus: 'Graph traversal applications, weighted graphs, and modeling domain problems as graphs.' },
      { book: 'GrokkingAI', chapter: 'Ch. 2–3', focus: 'Uninformed state-space search (BFS/DFS) and informed heuristic search (A*).' },
    ],
  },
  dp: {
    mentalModel:
      'Dynamic programming is careful brute force over a DAG of overlapping subproblems. Define the minimal state that makes future decisions independent of the past (Markov property), write the recurrence, fix base cases, and evaluate in topological order.',
    coreProofTool:
      'Optimal substructure (an optimal solution contains optimal solutions to subproblems) + induction along the topological order of states.',
    memoryAndHardware:
      'Bottom-up tabulation iterates linearly through flat 1D/2D arrays with zero recursion overhead and allows rolling-array space reduction (e.g., O(n·W) → O(W) in 0/1 Knapsack). Top-down memoization shines when only a sparse subset of states is reachable.',
    chapters: [
      { book: 'CLRS', chapter: 'Ch. 14', focus: 'Rod cutting, matrix-chain multiplication, LCS, optimal BST, and optimal substructure proofs.' },
      { book: 'Skiena', chapter: 'Ch. 10', focus: 'Edit distance, partition, knapsack, DAG shortest paths, and the practical DP design checklist.' },
      { book: 'Karumanchi', chapter: 'Ch. 19', focus: 'DP problem families: Kadane, coin change, knapsack, LIS, LCS, interval DP, and tree DP.' },
    ],
  },
  greedy: {
    mentalModel:
      'Greedy commits permanently to a locally optimal choice without backtracking — fast, but fragile unless proven safe. When no local choice is provably safe, Backtracking systematically explores the decision tree while pruning infeasible branches early.',
    coreProofTool:
      'Greedy: Exchange Argument (swap an optimal solution’s first differing choice for the greedy choice without worsening cost) or Stays-Ahead induction. Backtracking: state-space completeness + pruning soundness.',
    memoryAndHardware:
      'Greedy typically sorts first in O(n log n) or uses a heap, then makes a single linear pass. Backtracking uses only O(depth) stack memory by mutating and undoing state in place, and speeds up drastically via bitmasks and MRV (minimum remaining values) heuristics.',
    chapters: [
      { book: 'CLRS', chapter: 'Ch. 15', focus: 'Activity selection, greedy-choice property, Huffman coding, and matroid foundations.' },
      { book: 'Skiena', chapter: 'Ch. 9', focus: 'Combinatorial search, backtracking templates, pruning, and heuristic branch-and-bound.' },
      { book: 'GrokkingAI', chapter: 'Ch. 2 & Ch. 4', focus: 'Constraint satisfaction problems (N-Queens, Sudoku), pruning, and optimization search.' },
    ],
  },
  strings: {
    mentalModel:
      'Naive string matching re-reads characters after every mismatch, costing O(nm). Linear-time string algorithms remember self-similarity inside the pattern (prefix function, Z-array, palindrome radius, failure links) or hash rolling windows so the text pointer never moves backward.',
    coreProofTool:
      'Amortized potential on the right-most matched boundary (r in Z/Manacher, prefix length j in KMP) showing each text character advances the cursor O(1) times overall.',
    memoryAndHardware:
      'ASCII/UTF-8 bytes pack densely into cache lines; small alphabets (|Σ| = 26) allow flat transition arrays, whereas large Unicode alphabets require hash maps or sorted edge lists on Trie/Aho-Corasick nodes.',
    chapters: [
      { book: 'CLRS', chapter: 'Ch. 32', focus: 'Rabin-Karp rolling hash, finite-automaton matcher, and Knuth-Morris-Pratt prefix function.' },
      { book: 'Sedgewick', chapter: 'Ch. 5 (§5.1–5.4)', focus: 'LSD/MSD string sorts, Tries, KMP DFA, Boyer-Moore, Rabin-Karp, and suffix arrays.' },
      { book: 'Karumanchi', chapter: 'Ch. 15', focus: 'String matching algorithms, tries, suffix structures, and interview string problems.' },
    ],
  },
  math: {
    mentalModel:
      'Algorithmic number theory replaces repeated addition/multiplication with binary decomposition and modular invariants. Doubling steps shrink linear O(n) arithmetic to logarithmic O(log n) bit operations.',
    coreProofTool:
      'Euclidean division invariants, Bézout’s identity, Fermat’s Little Theorem / Euler’s theorem, and strong induction on bit length.',
    memoryAndHardware:
      'Watch 64-bit integer overflow when multiplying modulo m ≈ 10⁹+7 (use 64-bit intermediates in C++/Java or 128-bit `__int128` for 64-bit moduli). Segmented sieves keep working sets inside L1/L2 cache.',
    chapters: [
      { book: 'CLRS', chapter: 'Ch. 31', focus: 'Euclid & Extended Euclid, modular arithmetic, repeated squaring, and primality.' },
      { book: 'Skiena', chapter: 'Ch. 16', focus: 'Number-theoretic primitives, modular inverses, and matrix power tricks.' },
    ],
  },
  advanced: {
    mentalModel:
      'When standard O(log n) dynamic structures are either overkill or too slow for specialized queries, advanced techniques precompute overlapping power-of-two blocks (Sparse Table), balance update vs query work at √n blocks (Sqrt/Mo’s), or sort by geometry predicates (Convex Hull).',
    coreProofTool:
      'Idempotence for O(1) overlapping queries (min/max/gcd), block-balancing calculus (minimize n/B + B ⇒ B = √n), and cross-product orientation invariants for convex polygons.',
    memoryAndHardware:
      'Static flat tables (Sparse Table) and offline block-sorted queries (Mo’s) have tiny constant factors and zero dynamic allocations; orienting the Sparse Table as st[k][i] keeps row lookups contiguous in cache.',
    chapters: [
      { book: 'CLRS', chapter: 'Ch. 33', focus: 'Computational geometry primitives, cross products, Graham scan, and Jarvis march.' },
      { book: 'Skiena', chapter: 'Ch. 15 & Ch. 21', focus: 'Range-query structures and computational geometry pitfalls.' },
    ],
  },
}

const C = (book: TextbookCode, chapter: string, focus: string): ChapterRef => ({ book, chapter, focus })
const Q = (question: string, answer: string): RecallCard => ({ question, answer })

export const ALGO_DEEP_DIVES: Record<string, AlgoDeepDive> = {
  /* ───────────── SEARCHING (7) ───────────── */
  'linear-search': {
    invariant: 'Before iteration i, the target does not appear anywhere in A[0 .. i−1].',
    proofSketch: 'Base case i = 0 is vacuously true. Each iteration inspects A[i]; if it matches we return i, otherwise the invariant holds for i+1. Reaching i = n proves the target is absent.',
    complexityDerivation: 'Worst case inspects all n elements: T(n) = n comparisons = Θ(n). If the target is uniformly distributed among present elements, expected checks are (n+1)/2 = Θ(n).',
    tradeoffs: 'Requires zero preprocessing and works on unsorted or linked data. For repeated queries (q > log n) on static data, sort once or build a hash table instead.',
    variations: ['Sentinel linear search (place target at A[n] to drop the bounds check inside the loop)', 'Find first vs last occurrence / min-max in one pass', 'Linear scan beats binary search on very small sorted slices (n ≤ 32) due to branchless prefetching'],
    chapters: [C('CLRS', 'Ch. 2.1 (Ex. 2.1-4)', 'Loop invariant proof template on linear scan'), C('Karumanchi', 'Ch. 11.2', 'Unordered vs ordered linear search')],
    recall: [
      Q('When can a linear scan outperform binary search even on a sorted array?', 'When n is very small (roughly n ≤ 32) or when you only query once and sorting would cost O(n log n); sequential access also avoids branch mispredictions and cache misses.'),
      Q('What loop invariant proves linear search correct?', 'Before checking index i, the target does not occur in A[0 .. i−1].'),
    ],
  },
  'binary-search': {
    invariant: 'If target exists in sorted A, its index lies inside the active interval [lo, hi] (or first index with predicate(i) == true lies in [lo, hi]).',
    proofSketch: 'Because A is monotonic, A[mid] < target eliminates every index ≤ mid, and A[mid] > target eliminates every index ≥ mid. Each step strictly shrinks hi − lo, guaranteeing termination.',
    complexityDerivation: 'T(n) = T(n/2) + O(1). By Master Theorem Case 2 (a=1, b=2, f(n)=1=Θ(n^0)), T(n) = Θ(log₂ n) comparisons and O(1) extra space.',
    tradeoffs: 'Needs random access (arrays, not linked lists) and sorted/monotonic order. For dynamic insert/delete + search, prefer a balanced BST or hash table.',
    variations: ['Lower bound (first ≥ x) & upper bound (first > x) to count duplicates in O(log n)', 'Search in a rotated sorted array (identify which half is sorted)', 'Find peak element in a mountain/local-peak array'],
    chapters: [C('Sedgewick', '§1.1 & §3.1', 'Binary search implementation and ordered symbol-table array'), C('Skiena', 'Ch. 4.9', 'Binary search, counting occurrences, and one-sided search'), C('CLRS', 'Ch. 2.3 (Ex. 2.3-6)', 'Recurrence T(n)=T(n/2)+Θ(1)'), C('Karumanchi', 'Ch. 11.5', 'Rotated arrays, first/last occurrence, and bitonic search')],
    recall: [
      Q('Why compute mid = lo + (hi - lo) // 2 instead of (lo + hi) // 2?', 'In fixed-width signed integers (C++, Java, Rust, Go), lo + hi can overflow INT_MAX; lo + (hi - lo) / 2 stays safely within bounds.'),
      Q('What condition must hold on the input for binary search to be valid?', 'Monotonicity — either sorted elements or a boolean predicate P(x) that transitions once from false to true (or true to false).'),
    ],
  },
  'binary-search-answer': {
    invariant: 'Every candidate x < lo fails feasibility check(x), and every candidate x ≥ hi satisfies check(x) (for minimizing the answer).',
    proofSketch: 'Any decision problem whose feasibility predicate is monotonic over an answer range [L, R] maps onto a virtual sorted boolean array [F, F, ..., T, T]. Binary search locates the exact boundary.',
    complexityDerivation: 'If check(mid) takes O(f(n)) time over range size U = R − L, total runtime is O(f(n) · log₂ U) — often O(n log(maxVal)).',
    tradeoffs: 'Turns hard optimization problems ("minimize the maximum..." or "maximize the minimum...") into simple greedy feasibility checks. Fails if feasibility is non-monotonic (e.g., bimodal).',
    variations: ['Minimize maximum subarray sum / Book Allocation / Painter’s Partition', 'Koko Eating Bananas / Ship Packages Within D Days', 'Maximize minimum distance between k placed items (Aggressive Cows)'],
    chapters: [C('Skiena', 'Ch. 4.9', 'Bisection method and binary search over continuous/discrete solution spaces'), C('Karumanchi', 'Ch. 11', 'Parametric search interview problems')],
    recall: [
      Q('What wording in a problem statement strongly hints at Binary Search on the Answer?', 'Phrases like "minimize the maximum possible value" or "maximize the minimum distance" where testing a fixed threshold X is easy in O(n).'),
      Q('What is the total complexity when feasibility check(X) runs in O(n) over answer range [1, M]?', 'O(n log M).'),
    ],
  },
  'two-pointers': {
    invariant: 'All pairs outside the current [l, r] bounds (or before slow/fast) have already been provably ruled out or accounted for.',
    proofSketch: 'In sorted pair-sum, if A[l] + A[r] < target then A[l] + A[k] < target for every k ≤ r, so advancing l loses no valid pair. Symmetrically, > target safely decrements r.',
    complexityDerivation: 'Both pointers start at the ends (or 0) and only move monotonically; total pointer increments/decrements ≤ n, giving Θ(n) time after any O(n log n) sort.',
    tradeoffs: 'Uses O(1) extra space compared to O(n) for a hash-set lookup. Requires sorted order (or a monotonic geometric/list property like Floyd’s cycle detection).',
    variations: ['3Sum / 4Sum (fix outer element(s), run converging two pointers inside)', 'Fast/slow pointers on linked lists (middle node, cycle start)', 'Container With Most Water & Trapping Rain Water (move the shorter wall)'],
    chapters: [C('Skiena', 'Ch. 4.1', 'Sorting + linear scan to eliminate O(n²) pair loops'), C('Karumanchi', 'Ch. 3 & Ch. 11', 'Fast/slow pointer tricks and sorted 2-sum/3-sum')],
    recall: [
      Q('Why is it safe to advance the left pointer when A[l] + A[r] < target on a sorted array?', 'Because A[r] is the largest remaining element; if A[l] + A[r] is still too small, A[l] cannot pair with any index in [l+1 .. r] to reach target.'),
      Q('What is the space advantage of two pointers over hashing for 2-Sum on an already-sorted array?', 'O(1) extra space instead of O(n) for a hash map.'),
    ],
  },
  'sliding-window': {
    invariant: 'After shrinking from l, the active window A[l .. r] is the longest (or minimal) valid window ending at r, and summary state (sum/counts) exactly matches A[l .. r].',
    proofSketch: 'Because adding elements moves the window monotonically toward violating (or satisfying) the constraint, once index l is dropped for r it never needs to be reconsidered for any r′ > r.',
    complexityDerivation: 'Each element is inserted once when r advances and removed at most once when l advances: ≤ 2n operations = Θ(n) amortized time.',
    tradeoffs: 'Breaks if negative numbers destroy monotonicity of window sums (use prefix sums + hash map or monotonic deque instead).',
    variations: ['Fixed-size k window (rolling average / max in k via monotonic deque)', 'Variable-size longest substring with at most k distinct chars', 'Count subarrays with exact K using atMost(K) − atMost(K − 1)'],
    chapters: [C('Karumanchi', 'Ch. 5 & Ch. 11', 'Sliding window maximum and variable-window subarray/substring problems'), C('Skiena', 'Ch. 2', 'Amortized linear scans over contiguous intervals')],
    recall: [
      Q('Why does a standard variable-size sliding window fail for "longest subarray with sum = K" when negative numbers exist?', 'Adding or removing a negative number can either increase or decrease the sum, breaking the monotonicity needed to safely advance the left pointer.'),
      Q('How do you count subarrays with EXACTLY K distinct elements using a sliding window?', 'Compute atMost(K) − atMost(K − 1), since each atMost query is monotonic and runs in O(n).'),
    ],
  },
  'prefix-sums': {
    invariant: 'P[i] = ∑_{k=0}^{i-1} A[k] with P[0] = 0, so any range sum A[l .. r] = P[r+1] − P[l]. For difference arrays, D[i] = A[i] − A[i−1].',
    proofSketch: 'Telescoping sum: P[r+1] − P[l] cancels all terms from 0 to l−1, leaving exactly A[l] + ... + A[r]. Prefix-summing a difference array recovers all batch range-adds in one pass.',
    complexityDerivation: 'O(n) build, O(1) per range sum query (or O(1) per offline range-add via difference array + O(n) final sweep). 2D prefix sums take O(R·C) build and O(1) submatrix query via inclusion-exclusion.',
    tradeoffs: 'Works only for invertible operations (+, XOR) on static arrays. If point updates interleave with queries, upgrade to a Fenwick or Segment Tree; for non-invertible min/max, use a Sparse Table.',
    variations: ['Subarray sum equals K (prefix sums + hash map of seen counts)', '2D matrix region sum using P[r2][c2] − P[r1][c2] − P[r2][c1] + P[r1][c1]', 'Sweep-line / Difference array for batch interval increments (Flight Bookings, Car Pooling)'],
    chapters: [C('Skiena', 'Ch. 15.3', 'Static range sums vs dynamic partial-sum trees'), C('Karumanchi', 'Ch. 11', 'Prefix-sum + hashing subarray problems')],
    recall: [
      Q('Why can’t prefix sums answer static range-minimum queries (RMQ) in O(1)?', 'The min operator has no inverse — knowing min(0..r) and min(0..l-1) does not let you "subtract out" the prefix.'),
      Q('How does a difference array add +v to A[l..r] in O(1) time?', 'Do D[l] += v and D[r+1] -= v, then reconstruct A with a single prefix-sum pass at the end.'),
    ],
  },
  'ternary-search': {
    invariant: 'The unique extremum of unimodal function f lies inside [lo, hi].',
    proofSketch: 'Splitting [lo, hi] at m1 < m2: if f(m1) < f(m2) for a unimodal maximum, f cannot peak left of m1 (otherwise it would decrease then rise again, contradicting unimodality), so [lo, m1] is discarded.',
    complexityDerivation: 'Each iteration shrinks interval width to 2/3 of its size: T(n) = T(2n/3) + O(1) ⇒ O(log_{3/2} n) evaluations (about 1.71× more evaluations than binary search on derivative).',
    tradeoffs: 'Requires strict unimodality (flat plateaus break the comparison!). When f is discrete and you can evaluate f(m+1) − f(m), binary searching the sign of the difference is cleaner and fewer calls.',
    variations: ['Continuous optimization to precision ε (run fixed 80–100 iterations to avoid floating-point stall)', 'Integer unimodal peak finding (stop when hi − lo < 3, then scan linearly)', 'Golden-section search (reuses one evaluation per step)'],
    chapters: [C('Skiena', 'Ch. 4.9', 'Unimodal function minimization and bisection'), C('CLRS', 'Ch. 4', 'Divide-and-conquer recurrence reduction by constant fraction')],
    recall: [
      Q('What happens to ternary search if a unimodal function contains a flat horizontal plateau?', 'If f(m1) == f(m2) on a plateau, you cannot tell which side the true optimum lies on, so ternary search can discard the wrong region.'),
      Q('On floating-point domains, why prefer a fixed ~100 iteration loop over while (hi - lo > 1e-9)?', 'Floating-point ULP precision can stall (hi - lo) from shrinking below epsilon for large coordinates, causing an infinite loop.'),
    ],
  },

  /* ───────────── SORTING (9) ───────────── */
  'bubble-sort': {
    invariant: 'After pass k, the last k elements A[n−k .. n−1] are the k largest elements in their final sorted positions.',
    proofSketch: 'Each pass bubbles the maximum of A[0 .. n−k−1] rightward via adjacent swaps. If a pass performs zero swaps, every adjacent pair satisfies A[i] ≤ A[i+1], so the array is globally sorted.',
    complexityDerivation: 'Worst/average case makes ∑_{k=1}^{n-1} k = n(n−1)/2 = Θ(n²) comparisons and swaps. Best case with early-exit flag is Θ(n) on already-sorted input.',
    tradeoffs: 'Almost never used in production — Insertion Sort is also O(n²) and stable, yet does half the swaps and shifts without redundant writes. Useful mainly for teaching invariants and inversion counting.',
    variations: ['Early-exit optimization when a pass makes 0 swaps', 'Cocktail shaker sort (bidirectional bubbling to move "turtles" faster)', 'Number of adjacent swaps in Bubble Sort equals the exact inversion count of the array'],
    chapters: [C('CLRS', 'Ch. 2 (Prob. 2-2)', 'Formal loop-invariant correctness proof for Bubble Sort'), C('Karumanchi', 'Ch. 10.2', 'Bubble sort analysis and early-exit optimization')],
    recall: [
      Q('What exact combinatorial quantity does the total swap count of Bubble Sort equal?', 'The number of inversions (pairs i < j with A[i] > A[j]) in the initial array.'),
      Q('Why is Insertion Sort strictly preferred over Bubble Sort in practice?', 'Both are stable and O(n) on nearly-sorted arrays, but Insertion Sort shifts elements with 1 write per move instead of 3 writes per swap.'),
    ],
  },
  'selection-sort': {
    invariant: 'Before iteration i, A[0 .. i−1] contains the i smallest elements in sorted order, and all elements in A[i .. n−1] are ≥ A[i−1].',
    proofSketch: 'Finding the minimum of A[i .. n−1] and swapping it into A[i] extends the sorted prefix by 1 while preserving the global partition property.',
    complexityDerivation: 'Always executes (n−1)+(n−2)+...+1 = n(n−1)/2 = Θ(n²) comparisons regardless of input order, but at most n−1 swaps = O(n) writes.',
    tradeoffs: 'Not stable in standard swap form and cannot exploit nearly-sorted data. Its one real niche: when writes to memory (e.g., flash/EEPROM) are vastly more expensive than reads, because it does O(n) swaps.',
    variations: ['Double-ended selection (find min and max simultaneously per pass)', 'Find the k smallest elements in O(n·k) without sorting the rest', 'Stable selection sort (shift instead of swap, raising writes to O(n²))'],
    chapters: [C('Sedgewick', '§2.1', 'Selection sort: data-insensitive Θ(n²) comparisons, minimal data movement'), C('CLRS', 'Ch. 2.2 (Ex. 2.2-2)', 'Loop invariant and best/worst-case analysis')],
    recall: [
      Q('Why is Selection Sort’s best-case time still Θ(n²) even on an already-sorted array?', 'To confirm A[i] is the minimum of A[i..n−1], it must still scan all remaining n−i−1 elements.'),
      Q('What is the single operation count that Selection Sort minimizes among comparison sorts?', 'Total swaps/writes: at most n − 1 swaps.'),
    ],
  },
  'insertion-sort': {
    invariant: 'At the start of iteration i, the prefix A[0 .. i−1] consists of the original elements of A[0 .. i−1] in sorted order.',
    proofSketch: 'Shifting elements > key one slot right creates the exact hole where key belongs; dropping key in restores sorted order on A[0 .. i]. Stability holds because we stop when A[j] ≤ key (strict > comparison).',
    complexityDerivation: 'Each element shifts past exactly as many elements as precede it and exceed it: total work is Θ(n + I) where I is the inversion count (0 ≤ I ≤ n(n−1)/2). Thus Θ(n) best, Θ(n²) worst.',
    tradeoffs: 'The champion for tiny arrays (n ≤ 32) and nearly-sorted data. Used as the base-case cutoff inside Timsort, Introsort, and Quicksort/Mergesort hybrids.',
    variations: ['Binary Insertion Sort (O(n log n) comparisons, still O(n²) shifts)', 'Online sorting of a streaming list as items arrive', 'Base case for Timsort / Shellsort / Quicksort cutoff'],
    chapters: [C('CLRS', 'Ch. 2.1', 'Canonical loop-invariant proof (initialization, maintenance, termination)'), C('Sedgewick', '§2.1', 'Inversions, partial-order speed, and hybrid cutoffs'), C('Skiena', 'Ch. 1 & Ch. 4', 'Incremental correctness and practical small-n performance')],
    recall: [
      Q('Express Insertion Sort’s runtime in terms of array length n and inversion count I.', 'Θ(n + I) — linear when the array is nearly sorted (I = O(n)) and quadratic when reversed (I = Θ(n²)).'),
      Q('Why do Timsort and Introsort switch to Insertion Sort on small subarrays?', 'Low overhead, zero recursion, sequential cache access, and minimal comparisons when n ≤ 16–32.'),
    ],
  },
  'merge-sort': {
    invariant: 'During merge, out[0 .. k−1] holds the k smallest elements of sorted halves L and R in sorted order, and L[i], R[j] are the smallest uncopied elements of each half.',
    proofSketch: 'By strong induction, recursive calls sort L and R. Comparing L[i] ≤ R[j] (taking L on tie for stability) guarantees the next globally smallest element is appended every step.',
    complexityDerivation: 'T(n) = 2T(n/2) + Θ(n). By Master Theorem Case 2 (a=2, b=2, n^{log_b a} = n), T(n) = Θ(n log n) in ALL cases. Requires Θ(n) auxiliary buffer for arrays, O(log n) stack for linked lists.',
    tradeoffs: 'Guaranteed O(n log n) worst case and naturally stable — ideal for sorting linked lists, external disk sorting, and inversion counting. Uses O(n) extra RAM on arrays, where in-place Quicksort is often slightly faster.',
    variations: ['Count inversions / Count of Smaller Numbers After Self during the merge step', 'Sort a linked list in O(n log n) time and O(log n) stack (or O(1) bottom-up)', 'External k-way merge sort for files larger than RAM (with a min-heap)'],
    chapters: [C('CLRS', 'Ch. 2.3', 'Divide-and-conquer paradigm and recursion-tree proof of Θ(n log n)'), C('Sedgewick', '§2.2', 'Top-down vs bottom-up mergesort, cutoff to insertion sort, and auxiliary array reuse'), C('Skiena', 'Ch. 4.5', 'Mergesort and external sorting')],
    recall: [
      Q('Why is Merge Sort the preferred O(n log n) sort for singly linked lists?', 'Splitting with fast/slow pointers and merging by relinking next pointers requires zero random access and O(1) extra heap memory (O(log n) stack top-down, O(1) bottom-up).'),
      Q('How does Merge Sort count array inversions in O(n log n)?', 'Whenever R[j] < L[i] during merge, R[j] forms an inversion with every remaining element in L[i .. mid], adding (mid − i + 1) to the count.'),
    ],
  },
  'quick-sort': {
    invariant: 'In Lomuto/Hoare/3-way partitioning, elements left of the pivot zone are ≤ pivot, elements right are ≥ pivot, and (in 3-way) the middle band equals pivot.',
    proofSketch: 'After partitioning puts pivot in its final rank, no element ever needs to cross the pivot again; induction on the strictly smaller left and right subproblems finishes the sort.',
    complexityDerivation: 'Balanced split: T(n) = 2T(n/2) + Θ(n) = Θ(n log n). Expected comparisons with random pivot = 2n ln n ≈ 1.39 n log₂ n (CLRS indicator-variable proof). Worst case (sorted input with bad pivot) = Θ(n²).',
    tradeoffs: 'Fastest general-purpose in-place array sort due to tiny inner loop and sequential cache scans. Not stable, and vulnerable to O(n²) adversarial inputs unless randomized, median-of-3, 3-way partitioned (for duplicates), or guarded by Introsort (fallback to Heapsort).',
    variations: ['Quickselect: find kth smallest element in O(n) expected time (recurse on one side only)', 'Dutch National Flag (Dijkstra 3-way partition) to handle many duplicates in O(n)', 'Introsort (C++ std::sort): Quicksort + Heapsort depth fallback + Insertion Sort cutoff'],
    chapters: [C('CLRS', 'Ch. 7', 'Lomuto vs Hoare partition, randomized expected-time proof via indicator variables'), C('Sedgewick', '§2.3', '3-way Quicksort (entropy-optimal on duplicates) and Quickselect'), C('Skiena', 'Ch. 4.6', 'Randomization as defense against worst-case inputs')],
    recall: [
      Q('How does 3-way Quicksort (Dutch National Flag) fix the classic duplicate-keys slowdown?', 'It partitions into (< pivot, == pivot, > pivot) and skips the entire == band, running in O(n) when all keys are equal instead of O(n²).'),
      Q('Why does Quickselect run in O(n) expected time instead of O(n log n)?', 'It recurses into only ONE side of the partition: n + n/2 + n/4 + ... = 2n = O(n).'),
    ],
  },
  'heap-sort': {
    invariant: 'After extracting k max elements, A[0 .. n−k−1] satisfies the max-heap property and A[n−k .. n−1] holds the k largest elements in sorted order.',
    proofSketch: 'Floyd’s build-heap establishes the max-heap invariant; swapping A[0] to the end places the current maximum permanently, and sift-down restores the heap over the remaining prefix.',
    complexityDerivation: 'Build-heap runs in Θ(n) (most nodes are near leaves with small height: ∑ (n/2^{h+1})·h = O(n)). Each of n−1 extractions sifts down O(log n) ⇒ Θ(n log n) worst-case time, O(1) auxiliary space.',
    tradeoffs: 'Guarantees O(n log n) worst-case AND O(1) space — great as Introsort’s safety net or in tight embedded memory. Unstable and 2–3× slower than Quicksort in practice because parent↔child jumps (i ↔ 2i) miss CPU caches.',
    variations: ['Build-heap in O(n) bottom-up vs O(n log n) top-down insertions', 'Top-K streaming selection using a size-K min-heap in O(n log k)', 'Introsort fallback when Quicksort recursion depth exceeds 2 log₂ n'],
    chapters: [C('CLRS', 'Ch. 6', 'Heap property, O(n) Build-Max-Heap proof, and Heapsort'), C('Sedgewick', '§2.4', 'Sink-based heap construction and cache-locality comparison with Quicksort'), C('Skiena', 'Ch. 4.3', 'Heapsort as Selection Sort accelerated by a priority queue')],
    recall: [
      Q('Why is bottom-up Build-Heap Θ(n) instead of Θ(n log n)?', 'Half the nodes are leaves (height 0, 0 work), a quarter have height 1, an eighth height 2, etc.; the weighted sum n · ∑ h / 2^{h+1} converges to O(n).'),
      Q('Why is Heapsort usually slower than Quicksort despite both being O(n log n) in-place?', 'Sift-down jumps between index i and 2i+1 across distant cache lines, causing far more cache misses than Quicksort’s sequential scans.'),
    ],
  },
  'counting-sort': {
    invariant: 'After the prefix-sum pass, count[v] holds the ending index (1-based) of all elements ≤ v; iterating input from right to left places equal keys in their original relative order.',
    proofSketch: 'Because every key maps directly to an integer bucket in [0..k], counting frequencies and prefix-summing determines exact final slot ranges without comparing pairs of keys.',
    complexityDerivation: 'Three linear passes over n items and k buckets: Θ(n + k) time and Θ(n + k) space. Beats Ω(n log n) whenever k = O(n).',
    tradeoffs: 'Stable (crucial as Radix Sort’s subroutine) and blazingly fast for small integer ranges (ages, ASCII chars, scores). Impractical when key range k ≫ n (e.g., arbitrary 64-bit ints or floats).',
    variations: ['Shift negative keys by subtracting minVal (bucket index = x − minVal)', 'Stable right-to-left placement for object sorting by integer key', 'Bucket/frequency-based O(n) Top-K Frequent Elements'],
    chapters: [C('CLRS', 'Ch. 8.2', 'Breaking the comparison lower bound and stability proof of Counting Sort'), C('Sedgewick', '§5.1', 'Key-indexed counting for strings and small alphabets')],
    recall: [
      Q('Why does Counting Sort bypass the Ω(n log n) sorting lower bound?', 'It does not compare keys pairwise; instead it uses integer keys directly as array indices (word-RAM addressing).'),
      Q('Why iterate the input array from right to left when filling the output array?', 'To preserve stability — equal keys placed last in the input get the highest indices in their bucket, keeping original relative order.'),
    ],
  },
  'radix-sort': {
    invariant: 'After pass d (from least significant digit 0 to d−1), the array is completely sorted with respect to its lowest d digits.',
    proofSketch: 'Inductive step: pass d sorts by digit d using a STABLE sort (Counting Sort). Any two keys differing at digit d are ordered properly; any two tying at digit d preserve their order from passes 0 .. d−1.',
    complexityDerivation: 'With d digits in base b, each pass takes Θ(n + b), giving Θ(d(n + b)). Choosing b ≈ n (e.g., 256 or 65536 for 32/64-bit ints) makes d = ⌈w / log₂ b⌉ constant ⇒ O(n).',
    tradeoffs: 'Outperforms comparison sorts on large arrays of fixed-width integers or fixed-length strings. Higher memory traffic (O(n + b) buffer) and tricky for variable-length strings (use MSD Radix Sort) or signed/float bit flips.',
    variations: ['LSD Radix Sort (fixed-length keys/integers, base 256 = 4 passes for uint32)', 'MSD Radix Sort (variable-length strings; watch out for many empty sub-buckets)', 'Suffix Array construction in O(n log n) using 2-pass radix sort per doubling step'],
    chapters: [C('CLRS', 'Ch. 8.3', 'Correctness induction requiring stability of the inner digit sort'), C('Sedgewick', '§5.1', 'LSD & MSD string sorts and 3-way string quicksort')],
    recall: [
      Q('What goes wrong in LSD Radix Sort if the inner per-digit sort is NOT stable?', 'Ties at the current more-significant digit scramble the already-sorted order of the less-significant digits, producing an unsorted array.'),
      Q('Why do production integer Radix Sorts use base 256 or 2¹¹ instead of base 10?', 'Power-of-two bases extract digits with fast bit shifts/masks (& 0xFF) instead of slow division, and cut 32-bit ints down to just 4 passes.'),
    ],
  },
  'shell-sort': {
    invariant: 'After sorting with gap h, the array is h-sorted: every h-strided subsequence is sorted, and subsequent smaller-gap passes preserve previous h-sortedness.',
    proofSketch: 'Each pass is Insertion Sort on h interleaved subsequences. Because the gap sequence ends at h = 1, the final pass is a standard Insertion Sort on a nearly-sorted array with very few inversions left.',
    complexityDerivation: 'Depends strongly on the gap sequence: Shell’s n/2^k is Θ(n²) worst case; Knuth’s (3^k−1)/2 is O(n^{3/2}); Pratt’s 2^p 3^q is O(n log² n); Ciura’s empirical sequence runs near O(n^{1.2}).',
    tradeoffs: 'Tiny code footprint, O(1) extra space, no recursion, and surprisingly fast for medium arrays (n up to ~50k) in embedded systems. Unstable and lacks an O(n log n) worst-case guarantee.',
    variations: ['Knuth gap sequence (1, 4, 13, 40, 121, ...)', 'Ciura’s empirical gap sequence (1, 4, 10, 23, 57, 132, 301, 701)', 'Comb Sort (analogous gap-shrinking upgrade to Bubble Sort)'],
    chapters: [C('Sedgewick', '§2.1', 'Shellsort h-sorting invariant and empirical gap performance'), C('Karumanchi', 'Ch. 10.5', 'Shell sort gap sequences and complexity')],
    recall: [
      Q('What key property guarantees Shell Sort always terminates with a fully sorted array?', 'The gap sequence always ends with h = 1, which runs a full Insertion Sort over an already nearly-sorted array.'),
      Q('Why does h-sorting speed up Insertion Sort so dramatically?', 'Large gaps let out-of-place elements leap across the array in a few steps instead of crawling one index at a time.'),
    ],
  },

  /* ───────────── LINEAR STRUCTURES (8) ───────────── */
  'dynamic-array': {
    invariant: '0 ≤ size ≤ capacity, and elements live contiguously in buffer[0 .. size−1]; capacity doubles when full (and halves at size ≤ capacity/4 to avoid thrashing).',
    proofSketch: 'Contiguous layout gives index i address = base + i·stride in O(1). Geometric growth ensures at least n/2 cheap pushes occur between consecutive O(n) reallocations.',
    complexityDerivation: 'Potential method (CLRS Ch. 16): Φ = 2·size − capacity. Normal push costs 1 + ΔΦ = 3 = O(1). Doubling at size = cap copies cap items, but ΔΦ = 2 − cap, so amortized cost = (cap + 1) + (2 − cap) = 3 = O(1).',
    tradeoffs: 'Default sequence container in almost every language (Python list, C++ vector, Rust Vec) because of unbeatable L1 cache locality. Middle insert/delete is O(n), and reallocation invalidates raw element pointers.',
    variations: ['Why shrinking at 1/2 causes O(n) push/pop thrashing (shrink at 1/4 instead!)', 'Growth factor 2× vs 1.5× (memory reuse vs fewer reallocations)', 'Small-buffer optimization (SSO) for short strings/vectors'],
    chapters: [C('CLRS', 'Ch. 16.4', 'Dynamic tables: expansion + contraction potential-function proof'), C('Sedgewick', '§1.3', 'Resizing-array stack and loitering prevention'), C('Skiena', 'Ch. 3.1', 'Contiguous vs linked memory trade-offs')],
    recall: [
      Q('Why must a dynamic array shrink at 25% capacity instead of 50% capacity?', 'Shrinking at 50% lets alternating push/pop at the boundary trigger O(n) reallocations on every single operation (thrashing).'),
      Q('Why is growing capacity by a fixed constant (+100) O(n²) for n pushes, whereas doubling (×2) is O(n)?', 'Fixed growth copies 100 + 200 + ... + n = Θ(n²); geometric doubling copies 1 + 2 + 4 + ... + n < 2n = Θ(n).'),
    ],
  },
  'linked-list': {
    invariant: 'Head points to the first node (or null), tail.next == null, and in doubly-linked lists node.next.prev == node for every interior node.',
    proofSketch: 'Every insertion or removal updates O(1) neighbor pointers locally without shifting any other element in memory.',
    complexityDerivation: 'Insert/delete given a node reference is O(1); searching or indexing by position i requires traversing i pointers = Θ(i), worst case Θ(n). Extra memory is 1–2 pointers per element.',
    tradeoffs: 'Use a doubly-linked list ONLY when you hold direct node handles and need O(1) splice/move-to-front (LRU cache, OS task schedulers, intrusive lists). For general sequential lists, dynamic arrays crush linked lists on cache speed.',
    variations: ['Dummy sentinel head/tail nodes to eliminate null-head edge cases', 'In-place reversal (3-pointer prev/curr/next) & k-group reversal', 'Floyd’s tortoise-and-hare cycle detection + entry-node math (a = c mod L)'],
    chapters: [C('CLRS', 'Ch. 10.2', 'Doubly linked lists with circular sentinels'), C('Skiena', 'Ch. 3.1', 'Arrays vs linked lists comparison'), C('Karumanchi', 'Ch. 3', '30+ pointer patterns: reverse, merge, cycle, intersection, flatten')],
    recall: [
      Q('Why do production doubly-linked lists (and LRU caches) use dummy head and tail sentinel nodes?', 'Sentinels guarantee every real node always has a non-null prev and next, removing all special-case boundary branches.'),
      Q('In Floyd’s cycle detection, after slow and fast meet inside the cycle, how do you find the cycle start node?', 'Reset one pointer to head and advance both 1 step at a time; they meet at the cycle entry node.'),
    ],
  },
  'stack': {
    invariant: 'Last-In First-Out (LIFO): the most recently pushed unpopped item is always at the top.',
    proofSketch: 'Any nested/recursive structure (call frames, balanced parentheses, DFS frontier) has the property that the innermost open scope must close before any enclosing scope — matching LIFO exactly.',
    complexityDerivation: 'Push, pop, and peek each modify/read only the top index or head pointer: O(1) amortized (array-backed) or O(1) worst-case (linked).',
    tradeoffs: 'Array-backed stacks are faster and more memory-compact than linked stacks. Replacing deep recursion with an explicit stack avoids call-stack overflow on skewed trees/graphs of depth 10⁵.',
    variations: ['Min-Stack: O(1) getMin using a parallel prefix-minimum stack', 'Expression parsing: infix → postfix (Shunting-Yard) and RPN evaluation', 'Validating brackets, simplifying Unix file paths, and undo/redo history'],
    chapters: [C('CLRS', 'Ch. 10.1', 'Array-based stack invariants and underflow/overflow'), C('Sedgewick', '§1.3', 'Dijkstra’s two-stack expression evaluator'), C('Karumanchi', 'Ch. 4', 'Stack applications, min-stack, and span problems')],
    recall: [
      Q('How does a Min-Stack support push, pop, and getMin all in O(1) time?', 'Maintain a second stack storing the running minimum at each height (or store pairs (val, currentMin) on one stack).'),
      Q('When should you convert a recursive DFS to an explicit stack?', 'When tree/graph depth can reach ~10⁴–10⁵ (e.g., a chain graph), which would overflow the default OS call stack.'),
    ],
  },
  'queue-deque': {
    invariant: 'First-In First-Out (FIFO) for queues; circular buffer maps logical index k to (head + k) mod capacity without shifting elements.',
    proofSketch: 'FIFO preserves arrival order, which guarantees BFS visits graph vertices in non-decreasing order of edge distance from the source.',
    complexityDerivation: 'Circular-array or chunked-block deque gives O(1) amortized push/pop at BOTH ends. Never use array.shift() (O(n)) as a queue!',
    tradeoffs: 'A deque generalizes both stack and queue and enables 0-1 BFS (push weight-0 edges to front, weight-1 to back) and O(n) sliding-window min/max.',
    variations: ['Monotonic Deque for Sliding Window Maximum in O(n)', '0-1 BFS shortest path in O(V + E) using a deque instead of Dijkstra’s heap', 'Implement a Queue using 2 Stacks with O(1) amortized dequeue'],
    chapters: [C('CLRS', 'Ch. 10.1', 'Circular array queue wrap-around invariant'), C('Sedgewick', '§1.3', 'FIFO queues and generalized deques'), C('Karumanchi', 'Ch. 5', 'Circular queues, 2-stack queues, and sliding-window deque')],
    recall: [
      Q('Why is simulating a queue with two stacks still O(1) amortized per operation?', 'Each element is pushed to inStack once, moved to outStack at most once, and popped from outStack once — at most 3 stack ops per element.'),
      Q('How does a deque solve shortest paths on graphs with edge weights ∈ {0, 1} in O(V + E)?', 'Push 0-weight relaxations to the front of the deque and 1-weight relaxations to the back, keeping the deque sorted by distance without a heap.'),
    ],
  },
  'hash-table': {
    invariant: 'Every stored key k resides either in bucket h(k) (chaining) or along the probe sequence starting at h(k) with no empty slot (only tombstones/keys) before it (open addressing).',
    proofSketch: 'A good hash function spreads keys nearly uniformly across m buckets, so expected chain length equals load factor α = n/m. Resizing when α exceeds a threshold (≈ 0.7) keeps α = O(1).',
    complexityDerivation: 'Under simple uniform hashing (or universal hashing), expected search/insert/delete is Θ(1 + α) = O(1) amortized. Worst case (all keys collide or adversarial hash-flooding) degrades to Θ(n).',
    tradeoffs: 'Fastest unordered lookup (O(1) expected) — beats BSTs whenever you don’t need sorted order, predecessor/successor, or range queries. In contests (C++ unordered_map), fixed hash functions can be hacked to O(n²); add a random splitmix64 salt!',
    variations: ['Separate chaining vs open addressing (linear probing, Robin Hood, SwissTable)', 'Tombstone deletion in open addressing (never leave a raw empty slot mid-probe chain)', 'Two-Sum, Group Anagrams, Subarray Sum = K, Longest Consecutive Sequence in O(n)'],
    chapters: [C('CLRS', 'Ch. 11', 'Chaining, open addressing, universal & cryptographic hashing analysis'), C('Sedgewick', '§3.4', 'Separate chaining vs linear probing load-factor trade-offs'), C('Skiena', 'Ch. 3.7', 'Hashing in practice and avoiding worst-case collisions')],
    recall: [
      Q('In open-addressed hash tables, why can’t deletion simply clear a slot to EMPTY?', 'Clearing a slot to EMPTY breaks probe chains for keys inserted past it, causing searches to falsely return "not found"; use a TOMBSTONE marker instead.'),
      Q('Why does C++ std::unordered_map sometimes TLE on Codeforces even with O(n) logic?', 'Its default integer hash is often identity mod a known prime, so hack tests craft colliding multiples; adding a randomized splitmix64 hash fixes it.'),
    ],
  },
  'binary-heap': {
    invariant: 'Complete binary tree stored in array indices (parent = (i−1)/2, children = 2i+1, 2i+2) where every parent ≤ children (min-heap) or ≥ children (max-heap).',
    proofSketch: 'Completeness bounds height to ⌊log₂ n⌋. Sift-up fixes a violation along one root-ward path; sift-down swaps with the more extreme child to restore the heap property downward.',
    complexityDerivation: 'Peek extremum: O(1). Push / Pop: O(log n). Build from n unsorted items via bottom-up sift-down: Θ(n). Arbitrary element search: O(n).',
    tradeoffs: 'Unbeatable for dynamic "give me the current min/max" (Dijkstra, Prim, Huffman, K-way merge, median stream). Does not support fast arbitrary lookup or range iteration — use an indexed heap or balanced BST if you need decrease-key/delete-by-value.',
    variations: ['Two-heap Running Median (max-heap for lower half, min-heap for upper half)', 'Lazy deletion in priority queues (skip stale popped entries in Dijkstra/sliding window)', 'Merge K Sorted Lists in O(N log K)'],
    chapters: [C('CLRS', 'Ch. 6.1–6.5', 'Binary heaps, priority queues, and O(n) build-heap'), C('Sedgewick', '§2.4', 'Indexed priority queues and multiway merge'), C('Karumanchi', 'Ch. 7', 'Heap interview patterns: K-largest, median stream, K-way merge')],
    recall: [
      Q('How do two heaps compute the median of a live number stream in O(log n) per insert?', 'Keep a max-heap for the smaller half and a min-heap for the larger half, rebalancing so their sizes differ by at most 1.'),
      Q('What is "lazy deletion" in a binary heap and why is it popular in Dijkstra and contests?', 'Instead of implementing decrease-key/remove-arbitrary, push updated entries and ignore popped entries that are stale or marked deleted.'),
    ],
  },
  'monotonic-stack': {
    invariant: 'Elements remaining on the stack are strictly (or weakly) monotonic in value AND ordered by index; every popped element has just found its nearest greater/smaller boundary.',
    proofSketch: 'When incoming A[i] dominates stack.top(), stack.top() can never be the nearest boundary for any future element j > i because A[i] is both closer and better — so popping it loses nothing.',
    complexityDerivation: 'Each of the n indices is pushed onto the stack once and popped at most once: total operations ≤ 2n ⇒ Θ(n) amortized time and O(n) space.',
    tradeoffs: 'Turns classic O(n²) "next greater element / span / histogram" nested loops into a single linear pass. Easy to get ≤ vs < wrong when duplicates exist (decide which side owns ties!).',
    variations: ['Next Greater Element / Daily Temperatures / Stock Span', 'Largest Rectangle in Histogram (expand left/right to previous & next strictly smaller bar)', 'Sum of Subarray Minimums (contribution technique: count subarrays where A[i] is min)'],
    chapters: [C('Karumanchi', 'Ch. 4', 'Stock span and largest rectangle in histogram via monotonic stack'), C('CLRS', 'Ch. 16.1', 'Aggregate amortized analysis of multipop stacks')],
    recall: [
      Q('Why is a monotonic stack O(n) even though it contains a while-loop nested inside a for-loop?', 'By aggregate amortized analysis, every index is pushed once and popped at most once across the entire run (≤ 2n total stack ops).'),
      Q('When counting subarray contributions with duplicates (e.g., Sum of Subarray Minimums), how do you avoid double-counting equal minimums?', 'Make one boundary strictly smaller (<) and the other smaller-or-equal (≤) so each subarray’s leftmost (or rightmost) minimum uniquely claims it.'),
    ],
  },
  'lru-cache': {
    invariant: 'Hash map maps every live key → its exact node in a doubly-linked list ordered from most-recently-used (head) to least-recently-used (tail), with size ≤ capacity.',
    proofSketch: 'The hash map gives O(1) lookup by key; the doubly-linked list gives O(1) unlink + move-to-front on access and O(1) tail eviction when capacity is exceeded.',
    complexityDerivation: 'Both get(key) and put(key, val) perform 1 hash lookup + O(1) pointer updates = O(1) expected time, O(capacity) space.',
    tradeoffs: 'Canonical example of combining two basic structures to achieve capabilities neither has alone. For scan-heavy workloads (one huge sequential scan evicting hot items), production caches upgrade to LRU-K, LFU, or S3-FIFO/W-TinyLFU.',
    variations: ['LFU Cache (O(1) using key→node map + freq→doubly-linked-list map + minFreq)', 'TTL-expiring LRU cache', 'Thread-safe sharded LRU cache (lock striping across buckets)'],
    chapters: [C('Skiena', 'Ch. 3', 'Composing dictionaries and linked structures for O(1) composite invariants'), C('Karumanchi', 'Ch. 5 & Ch. 14', 'LRU cache design and pointer+hash composition')],
    recall: [
      Q('Why must an O(1) LRU cache use a DOUBLY-linked list rather than a singly-linked list?', 'To unlink an arbitrary accessed node from the middle of the list in O(1), you need direct access to node.prev without scanning from head.'),
      Q('Why must each linked-list node store the key in addition to the value?', 'When evicting the tail node, you need tail.key to delete that entry from the hash map in O(1).'),
    ],
  },

  /* ───────────── TREES (9) ───────────── */
  'tree-traversal': {
    invariant: 'DFS visits every node in a subtree before leaving it (preorder: root-L-R, inorder: L-root-R, postorder: L-R-root); BFS level-order visits all nodes at depth d before depth d+1.',
    proofSketch: 'Since a tree is connected and acyclic, each edge is crossed at most twice (down and back up) so every node is visited exactly once without needing a visited set.',
    complexityDerivation: 'Visits every node and edge once: Θ(n) time. Space is O(h) for DFS stack (O(log n) balanced, O(n) skewed) and O(w) for BFS queue (up to n/2 leaves).',
    tradeoffs: 'Preorder serializes structure; inorder yields sorted order on BSTs; postorder computes bottom-up subtree aggregates (height, size, deletion); Morris traversal achieves O(1) space by temporarily threading right pointers.',
    variations: ['Reconstruct binary tree uniquely from Preorder + Inorder (or Postorder + Inorder)', 'Morris Inorder Traversal in O(n) time and O(1) extra space', 'Euler Tour flattening (tin[u], tout[u]) to map subtrees onto contiguous array ranges'],
    chapters: [C('CLRS', 'Ch. 12.1', 'Inorder tree walk proof and Θ(n) recurrence'), C('Karumanchi', 'Ch. 6.3–6.5', 'Recursive & iterative preorder/inorder/postorder/level-order patterns')],
    recall: [
      Q('Which traversal order is required to safely free/delete all nodes of a binary tree or compute bottom-up subtree sizes?', 'Postorder (children before parent), so children are processed before their parent uses or deletes them.'),
      Q('Can a binary tree with unique values be uniquely reconstructed from Preorder + Postorder alone?', 'No — a node with a single child cannot be distinguished as left vs right unless the tree is known to be full (0 or 2 children).'),
    ],
  },
  'bst': {
    invariant: 'For every node x, all keys in x.left are < x.key and all keys in x.right are > x.key (strict global subtree property, not just immediate children!).',
    proofSketch: 'The global ordering invariant guarantees inorder traversal outputs sorted keys and each comparison eliminates an entire subtree. Deleting a 2-child node swaps with its inorder successor (leftmost node in right subtree), which has no left child.',
    complexityDerivation: 'All operations follow a root-to-leaf path: O(h) time. Expected height on random insertions is O(log n), but inserting sorted data creates a chain with h = Θ(n).',
    tradeoffs: 'Supports ordered operations hash tables cannot: predecessor, successor, floor/ceiling, k-th smallest (with subtree sizes), and range scan [L, R]. Always use a self-balancing variant (AVL/RB/Treap) for adversarial inputs.',
    variations: ['Validate BST using propagated (minBound, maxBound) ranges, NOT just parent checks', 'Order-statistic BST: augment each node with subtree size for O(h) kth-smallest & rank', 'Lowest Common Ancestor in a BST in O(h) time and O(1) space'],
    chapters: [C('CLRS', 'Ch. 12', 'BST search, successor, transplant-based deletion, and random-build height'), C('Sedgewick', '§3.2', 'BST ordered symbol-table API: floor, ceiling, rank, select'), C('Karumanchi', 'Ch. 6.7', 'BST validation, kth-smallest, and BST-to-DLL')],
    recall: [
      Q('Why is checking left.val < node.val < right.val at each node NOT sufficient to validate a BST?', 'A node deep in the left subtree could still exceed an ancestor above its parent; you must enforce global (min, max) bounds or check strictly increasing inorder.'),
      Q('What makes Hibbard deletion of a 2-child BST node work cleanly?', 'Replacing the node with its inorder successor (min of right subtree) preserves global order, and that successor is guaranteed to have no left child.'),
    ],
  },
  'avl-tree': {
    invariant: 'BST property holds AND for every node, balance factor bf = height(left) − height(right) ∈ {−1, 0, +1}.',
    proofSketch: 'Minimum nodes of height h satisfy N(h) = 1 + N(h−1) + N(h−2) (Fibonacci numbers!), forcing h < 1.44 log₂(n + 2). Four local rotations (LL, RR, LR, RL) restore |bf| ≤ 1 while preserving inorder sequence.',
    complexityDerivation: 'Strict O(log n) worst-case height ⇒ O(log n) search, insert (at most 1 single/double rotation), and delete (up to O(log n) rotations up to root).',
    tradeoffs: 'Slightly shallower than Red-Black trees (1.44 vs 2.0 log₂ n), making AVL faster for read-heavy workloads. Deletes can trigger O(log n) rotations, whereas Red-Black trees need at most O(1) rotations per update.',
    variations: ['4 imbalance cases: LL (right rotate), RR (left rotate), LR (left then right), RL (right then left)', 'Augmented AVL for dynamic order statistics (rank/select)', 'Why B-Trees replace AVL on disk (high branching factor matches 4KB pages)'],
    chapters: [C('Skiena', 'Ch. 3.4', 'Balanced trees and why height balance matters'), C('Karumanchi', 'Ch. 6.8', 'AVL rotations (LL/RR/LR/RL) and Fibonacci height bound')],
    recall: [
      Q('How do Fibonacci numbers prove an AVL tree always has O(log n) height?', 'The sparsest AVL tree of height h has N(h) = 1 + N(h−1) + N(h−2) ≥ φ^h nodes, so h ≤ 1.44 log₂(n).'),
      Q('When should you prefer an AVL tree over a Red-Black tree?', 'When lookups heavily outnumber insertions/deletions, because AVL maintains tighter height balance (≤ 1.44 log₂ n vs ≤ 2 log₂ n).'),
    ],
  },
  'red-black-tree': {
    invariant: 'Root is black, leaves (NIL) are black, no red node has a red child, and every root-to-leaf path contains the exact same number of black nodes (black-height bh).',
    proofSketch: 'Shortest path has bh black nodes; longest alternates black-red with length ≤ 2·bh. Since a tree of black-height bh has ≥ 2^{bh} − 1 internal nodes, height h ≤ 2 log₂(n + 1).',
    complexityDerivation: 'Search, insert, delete are all O(log n) worst-case, and crucially insert uses ≤ 2 rotations and delete uses ≤ 3 rotations (recoloring handles the rest up the tree).',
    tradeoffs: 'Standard backing structure of C++ std::map/set, Java TreeMap, and Linux CFS/VMA trees because bounded O(1) rotations keep write overhead and concurrent locking minimal. Complex to code from scratch (LLRB or Treap is easier).',
    variations: ['Left-Leaning Red-Black Tree (Sedgewick’s 2-3 tree isomorphism — half the code)', 'Order-Statistic Red-Black Tree & Interval Tree (CLRS Ch. 14 augmentation)', 'Treap / Skip List as simpler randomized O(log n) alternatives'],
    chapters: [C('CLRS', 'Ch. 13', 'Red-black height proof, insert/delete fixup cases, and tree augmentation'), C('Sedgewick', '§3.3', '2-3 trees and Left-Leaning Red-Black trees')],
    recall: [
      Q('What two Red-Black invariants directly guarantee no root-to-leaf path is more than twice as long as any other?', 'Equal black-height on all root-to-leaf paths + no two consecutive red nodes.'),
      Q('What is the key write-performance advantage of Red-Black trees over AVL trees?', 'Insert and delete perform at most O(1) structural rotations (≤ 2 for insert, ≤ 3 for delete), versus up to O(log n) rotations on AVL delete.'),
    ],
  },
  'trie': {
    invariant: 'Every root-to-node path spells a unique prefix of the inserted dictionary; terminal flags (or counts) mark complete words.',
    proofSketch: 'Branching character-by-character shares common prefixes among words, so lookup examines each character of query key s exactly once without comparing against other keys.',
    complexityDerivation: 'Insert, search, and prefix-search take Θ(L) where L is the key length — completely independent of the number of stored words n! Space is O(total chars × |Σ|) with fixed arrays, or O(total chars) with hash/sorted edges.',
    tradeoffs: 'Beats hash tables for prefix autocomplete, longest-prefix routing (IP/CIDR), and lexicographic enumeration, and avoids hash collisions. Pointer/array fan-out can consume heavy RAM — compress single-child chains into a Radix Tree / Patricia Trie.',
    variations: ['Binary Bitwise Trie (length 31/63) for Maximum XOR of Two Numbers in O(n · 32)', 'Word Search II (DFS on board pruned by Trie nodes)', 'Radix Tree / Compressed Trie (used in HTTP routers and Linux kernels)'],
    chapters: [C('Sedgewick', '§5.2', 'R-way Tries and space-saving Ternary Search Tries (TST)'), C('Karumanchi', 'Ch. 15.4', 'Trie and Ternary Search Tree implementations')],
    recall: [
      Q('How does a Trie solve "Maximum XOR of two numbers in an array" in O(n log M)?', 'Insert numbers bit-by-bit from MSB to LSB into a binary Trie; for each number, greedily walk the opposite bit branch whenever it exists.'),
      Q('How can you fix the high memory usage of an R-way Trie (e.g., 26 pointers per node)?', 'Use a Ternary Search Trie (3 pointers/node), hash/small-vector child maps, or path compression (Radix Tree).'),
    ],
  },
  'union-find': {
    invariant: 'Each connected component is a rooted tree whose root is the canonical representative; union attaches the smaller/shallower root under the larger/deeper one, and find flattens visited nodes toward the root.',
    proofSketch: 'Union by rank/size alone keeps height ≤ log₂ n (a tree of rank r has ≥ 2^r nodes). Adding path compression flattens every traversed path so future finds become nearly O(1).',
    complexityDerivation: 'With BOTH union by rank/size AND path compression, m operations on n elements take O(m · α(n)) where α(n) is the inverse Ackermann function (≤ 4 for n ≤ 10^{80}). Either heuristic alone gives O(log n).',
    tradeoffs: 'Near-O(1) dynamic connectivity for edge ADDITIONS (Kruskal MST, equivalence classes, grid islands). Cannot natively handle edge DELETIONS (reverse offline queries into additions, or use Link-Cut Tree / dynamic connectivity).',
    variations: ['Weighted / Parity DSU (store relative weight/XOR to parent for "Evaluate Division" / bipartite online)', 'Offline deletion via time-reversal (process removals backward as unions)', 'Rollback DSU (union by size WITHOUT path compression, keeping an undo stack for O(log n) rollback)'],
    chapters: [C('CLRS', 'Ch. 19', 'Disjoint-set forests and O(m α(n)) amortized analysis'), C('Sedgewick', '§1.5', 'Quick-Find → Quick-Union → Weighted Quick-Union with path compression'), C('Skiena', 'Ch. 8.1.3', 'Union-Find inside Kruskal’s MST')],
    recall: [
      Q('What happens to DSU complexity if you implement ONLY path compression (no union by rank/size) or ONLY union by rank?', 'Either heuristic alone yields O(log n) amortized per operation; combining BOTH yields O(α(n)) ≈ O(1).'),
      Q('Why must Rollback DSU disable path compression?', 'Path compression destroys the original parent pointers in bulk, whereas pure union-by-size mutates only 1 parent pointer per union (easy to push/pop on a rollback stack) while staying O(log n).'),
    ],
  },
  'fenwick-tree': {
    invariant: 'BIT[i] stores the sum of the range [i − lowbit(i) + 1 .. i], where lowbit(i) = i & (−i) is the lowest set bit of 1-based index i.',
    proofSketch: 'Stripping the lowest set bit (i -= i & -i) partitions [1 .. i] into ≤ ⌊log₂ i⌋ disjoint blocks. Adding the lowest set bit (i += i & -i) visits every block whose range covers index i.',
    complexityDerivation: 'Each query/update clears or carries at least one binary bit: O(log n) worst-case time, O(n) space, and O(n) linear build time (propagate BIT[i] into BIT[i + lowbit(i)]).',
    tradeoffs: 'Half the memory and 2–3× smaller constant factor than a Segment Tree with ~10 lines of code. Requires an invertible associative operation (+, XOR); cannot do general range-min updates (use Segment Tree instead).',
    variations: ['Point update + range sum, OR Range add + point query (via difference array)', 'Range add + range sum using TWO Fenwick trees', 'Binary lifting on BIT in O(log n) to find the k-th smallest element in a multiset'],
    chapters: [C('Skiena', 'Ch. 15.3', 'Dynamic partial-sum trees and logarithmic prefix updates')],
    recall: [
      Q('Why are Fenwick Trees 1-indexed rather than 0-indexed?', 'At i = 0, lowbit(0) = 0 & (-0) = 0, so i += lowbit(i) would loop forever; 1-indexing ensures lowbit(i) ≥ 1.'),
      Q('What operation property does a Fenwick Tree require that a Segment Tree does not?', 'Invertibility (like + or XOR) to answer general [l, r] queries as prefix(r) − prefix(l−1).'),
    ],
  },
  'segment-tree': {
    invariant: 'Every node covering [L, R] stores the exact associative aggregate f(A[L .. R]); internal node value = combine(leftChild, rightChild).',
    proofSketch: 'Any query interval [ql, qr] decomposes into at most 2 nodes per tree level (≤ 4 log₂ n total visited nodes), because at most two boundary nodes can be partially covered at each depth.',
    complexityDerivation: 'Build visits all ≤ 2n nodes in Θ(n). Point update updates one root-to-leaf path in O(log n). Range query & lazy range update visit O(log n) nodes. Space is 4n (recursive) or 2n (iterative).',
    tradeoffs: 'The Swiss-army knife for dynamic range queries on ANY associative monoid (min, max, sum, GCD, matrix product, max-subarray-sum). Heavier constant factor than Fenwick Tree for simple sums and Sparse Table for static RMQ.',
    variations: ['Lazy Propagation for O(log n) range updates (range-add, range-assign)', 'Walk-on-Segment-Tree in O(log n) (first index ≥ x in [l, r]) instead of O(log² n) binary search', 'Persistent Segment Tree (copy O(log n) nodes per version for historical k-th element queries)'],
    chapters: [C('Skiena', 'Ch. 15.3', 'Segment trees for dynamic range queries and lazy updates')],
    recall: [
      Q('Why does a Segment Tree range query visit at most O(log n) nodes instead of O(n)?', 'At every level of the tree, at most 2 boundary nodes partially overlap [ql, qr] and recurse; all interior nodes return immediately in O(1).'),
      Q('What is the role of Lazy Propagation in a Segment Tree?', 'It defers range updates at completely covered ancestor nodes using a pending tag, pushing the tag to children only when a future query/update descends through that node.'),
    ],
  },
  'lca-binary-lifting': {
    invariant: 'up[u][k] is the 2^k-th ancestor of node u (defined by up[u][k] = up[up[u][k−1]][k−1]), with depth[u] precomputed by DFS.',
    proofSketch: 'Any integer jump d can be written in binary as a sum of powers of two. Lifting the deeper node to equal depth, then stepping both nodes upward from largest k down to 0 whenever up[u][k] ≠ up[v][k], stops strictly 1 step below their LCA.',
    complexityDerivation: 'Precomputation fills n × ⌈log₂ n⌉ table in O(n log n) time and space. Each LCA or k-th ancestor query iterates k from log₂ n down to 0 in O(log n).',
    tradeoffs: 'Simple, clean, and handles k-th ancestor + path aggregates (max edge on tree path) natively. For pure static LCA with millions of queries, Euler Tour + Sparse Table achieves O(1) query time.',
    variations: ['Distance between u and v in weighted tree: dist[u] + dist[v] − 2·dist[LCA(u,v)]', 'Maximum/minimum edge weight along path u ↔ v (store maxEdge[u][k] alongside up[u][k])', 'K-th ancestor of a node in O(log n) (binary representation of k)'],
    chapters: [C('Skiena', 'Ch. 15', 'Tree preprocessing and jump-pointer range queries')],
    recall: [
      Q('In Binary Lifting LCA, why do we loop k from LOG down to 0 (largest bit first) instead of 0 up to LOG?', 'Greedy binary decomposition of the exact distance below LCA requires testing the highest bit first; stepping smallest-first could overshoot or misalign.'),
      Q('Once you know LCA(u, v) and root-to-node distances dist[], how do you compute path length between u and v in O(1)?', 'dist[u] + dist[v] − 2 · dist[LCA(u, v)].'),
    ],
  },

  /* ───────────── GRAPHS (14) ───────────── */
  'bfs': {
    invariant: 'At every moment the FIFO queue contains vertices of at most two consecutive distances: d followed by d+1, and every discovered vertex already has its true unweighted shortest-path distance.',
    proofSketch: 'By induction on distance d (CLRS Theorem 20.5): all vertices at distance d are enqueued before any at d+1; an undiscovered neighbor of a distance-d vertex cannot have a shorter path (or it would already be visited).',
    complexityDerivation: 'Every vertex is enqueued/dequeued at most once and every edge scanned at most twice (undirected) or once (directed): Θ(V + E) time and Θ(V) space.',
    tradeoffs: 'Guaranteed optimal for unweighted shortest paths and shallow state-space search. Uses O(b^d) memory on wide search trees (e.g., puzzles), where DFS or Iterative Deepening (IDDFS) uses O(d) memory.',
    variations: ['Multi-source BFS (seed queue with all sources at dist 0: Rotting Oranges, 01 Matrix)', 'Shortest path in a state graph (e.g., (row, col, keysBitmask) or Word Ladder)', 'Bidirectional BFS (expand from start & goal to shrink O(b^d) to O(b^{d/2}))'],
    chapters: [C('CLRS', 'Ch. 20.2', 'Formal shortest-path correctness proof of BFS'), C('Sedgewick', '§4.1', 'Breadth-first paths API'), C('Skiena', 'Ch. 7.6', 'BFS traversal and shortest paths'), C('GrokkingAI', 'Ch. 2', 'BFS as complete & optimal uninformed state-space search')],
    recall: [
      Q('Why must you mark a node visited when ENQUEUING it in BFS rather than when dequeuing it?', 'Marking on dequeue allows the same node to be pushed multiple times by different neighbors on the same frontier, causing exponential blowup on grids/dense graphs.'),
      Q('How does Multi-Source BFS compute the shortest distance from every cell to its nearest exit?', 'Push all exits into the initial queue at distance 0 simultaneously and run one standard BFS.'),
    ],
  },
  'dfs': {
    invariant: 'DFS maintains three node states (WHITE unvisited, GRAY active on recursion stack, BLACK completely finished) satisfying the Parenthesis Theorem: intervals [tin[u], tout[u]] are either disjoint or nested.',
    proofSketch: 'By the White-Path Theorem (CLRS 20.9), v is a descendant of u in the DFS forest iff v is reachable from u via only white vertices when u is discovered. Edges classify cleanly into tree, back, forward, and cross edges.',
    complexityDerivation: 'Each vertex enters/exits recursion once and each adjacency list is scanned once: Θ(V + E) time and O(V) stack space.',
    tradeoffs: 'Foundation for cycles, topological sort, SCCs, bridges, articulation points, and tree DP. Does NOT find shortest paths in general graphs, and deep recursion can overflow the call stack without an iterative stack.',
    variations: ['3-color cycle detection in directed graphs (back edge to a GRAY node)', 'Connected components & Flood Fill on 2D grids', 'Euler tour entry/exit timestamps [tin, tout] for O(1) ancestor checks'],
    chapters: [C('CLRS', 'Ch. 20.3', 'Discovery/finish times, Parenthesis Theorem, and edge classification'), C('Sedgewick', '§4.1–4.2', 'Undirected & directed DFS'), C('Skiena', 'Ch. 7.8–7.9', 'Applications of DFS tree vs back edges'), C('GrokkingAI', 'Ch. 2', 'DFS memory efficiency vs incompleteness on infinite graphs')],
    recall: [
      Q('In a directed graph DFS, what edge type is both necessary and sufficient to prove a cycle exists?', 'A back edge — an edge pointing to a currently GRAY (active ancestor on the recursion stack) vertex.'),
      Q('What does the DFS Parenthesis Theorem say about [tin[u], tout[u]] and [tin[v], tout[v]]?', 'Either the two intervals are completely disjoint, or one is completely nested inside the other (meaning one vertex is an ancestor of the other in the DFS tree).'),
    ],
  },
  'bipartite-check': {
    invariant: 'Every already-colored edge (u, v) connects vertices of opposite colors (color[u] ≠ color[v]).',
    proofSketch: 'A graph is 2-colorable (bipartite) iff it contains no odd-length cycle (König’s theorem). If BFS/DFS ever meets an edge with color[u] == color[v], the paths from their LCA plus edge (u,v) form an explicit odd cycle.',
    complexityDerivation: 'Standard BFS or DFS across all connected components: Θ(V + E) time and Θ(V) space.',
    tradeoffs: 'Essential check before running bipartite matching (Hopcroft-Karp/Kuhn) or modeling conflict-partitioning problems. Remember to loop over ALL unvisited vertices in disconnected graphs!',
    variations: ['Possible Bipartition / 2-team conflict splitting', 'Online bipartite check using Parity Union-Find (DSU with edge XOR parity)', 'Maximum bipartite matching & König’s Min Vertex Cover on bipartite graphs'],
    chapters: [C('Sedgewick', '§4.1', 'Two-colorability via DFS'), C('Skiena', 'Ch. 7.7', 'Two-coloring graphs with BFS')],
    recall: [
      Q('What exact graph-theoretic property characterizes a bipartite graph?', 'A graph is bipartite if and only if it contains NO odd-length cycle.'),
      Q('What bug do people commonly write when checking bipartiteness on disconnected graphs?', 'Starting BFS/DFS only from vertex 0 instead of looping over every uncolored vertex 0..V−1.'),
    ],
  },
  'cycle-detection': {
    invariant: 'Undirected: any edge to a visited node other than parent closes a cycle. Directed: any edge to a GRAY (in-stack) node closes a cycle.',
    proofSketch: 'In undirected graphs, DFS only produces tree and back edges, so any non-parent visited neighbor is an ancestor. In directed graphs, cross/forward edges reach BLACK nodes without forming a cycle — only GRAY ancestors close a cycle.',
    complexityDerivation: 'Single DFS or Kahn’s in-degree BFS: Θ(V + E) time and Θ(V) space (or O(E α(V)) via Union-Find for undirected graphs).',
    tradeoffs: 'Never reuse the undirected "visited && != parent" check on a directed graph (a diamond DAG A→B→D, A→C→D would falsely report a cycle!). Union-Find only works for undirected cycle detection.',
    variations: ['Directed 3-color DFS vs Kahn’s topological sort (cycle iff processed < V)', 'Functional graph (out-degree 1): Floyd’s O(1)-space cycle detection', 'Find the actual cycle nodes by tracking parent[] pointers'],
    chapters: [C('CLRS', 'Ch. 20.3–20.4', 'Lemma 20.11: a directed graph is acyclic iff DFS yields no back edges'), C('Sedgewick', '§4.2', 'DirectedCycle detection'), C('Skiena', 'Ch. 7.8', 'Finding cycles via back edges')],
    recall: [
      Q('Why does a simple boolean visited[] check fail for cycle detection in directed graphs?', 'In a diamond DAG (A→B→D and A→C→D), visiting D via C sees visited[D]==true even though there is no cycle; you must distinguish GRAY (on-stack) from BLACK (finished).'),
      Q('Can Union-Find detect cycles in a directed graph?', 'No — Union-Find ignores edge direction, so a directed diamond DAG would trigger a false cycle.'),
    ],
  },
  'topological-sort': {
    invariant: 'Kahn’s BFS: every vertex in the queue has in-degree 0 (all prerequisites already placed). DFS: a vertex is pushed to the result only after all its descendants have finished.',
    proofSketch: 'In any DAG, every edge (u, v) satisfies finish[u] > finish[v] (CLRS Theorem 20.12), so reverse postorder places u before v. In Kahn’s, a DAG always has at least one in-degree-0 vertex; outputting < V vertices proves a cycle.',
    complexityDerivation: 'Each vertex and directed edge is processed once: Θ(V + E) time and Θ(V) space.',
    tradeoffs: 'Prefer Kahn’s BFS when you need cycle detection, lexicographically smallest topological order (swap queue for min-heap → O((V+E) log V)), or parallel-level scheduling. DFS reverse postorder is ultra-compact.',
    variations: ['Course Schedule / Build dependency resolution + Alien Dictionary', 'Longest path in a DAG (DP in topological order in O(V + E))', 'Minimum semesters / critical path scheduling (level-by-level Kahn’s BFS)'],
    chapters: [C('CLRS', 'Ch. 20.4', 'Reverse-finish-time DFS proof of topological sort'), C('Sedgewick', '§4.2', 'Precedence-constrained scheduling and DAG order'), C('Skiena', 'Ch. 7.10', 'Topological sorting and DAG DP')],
    recall: [
      Q('How do you modify Kahn’s algorithm to return the lexicographically smallest topological order?', 'Replace the FIFO queue with a min-heap (priority queue) of zero-indegree vertices, taking O((V + E) log V).'),
      Q('How does Kahn’s algorithm detect whether a directed graph has a cycle?', 'If the number of popped vertices at the end is strictly less than V, the remaining vertices contain at least one cycle.'),
    ],
  },
  'dijkstra': {
    invariant: 'Every vertex popped (settled) from the min-heap for the first time has dist[u] = δ(s, u), its final true shortest-path distance.',
    proofSketch: 'Suppose u is the first settled vertex with dist[u] > δ(s, u). Follow the true shortest path s ⇝ x → y ⇝ u where y is the first unsettled vertex on it. Since x is settled, dist[y] = δ(s, y). Because all edge weights ≥ 0, δ(s, y) ≤ δ(s, u) < dist[u], contradicting that the min-heap popped u before y.',
    complexityDerivation: 'With a binary heap, each vertex is settled once and each edge relaxes at most once: O((V + E) log V) time, O(V + E) space. Dense graphs without a heap run in O(V²).',
    tradeoffs: 'Fails silently on negative edge weights (an already-settled node could later be reached more cheaply — use Bellman-Ford/SPFA instead). For unweighted graphs use BFS; for 0-1 weights use 0-1 BFS deque; for known goal geometry use A*.',
    variations: ['State-space Dijkstra: node = (city, remainingFuel) or (cell, obstaclesBroken)', 'Count number of shortest paths or find 2nd shortest path', 'Minimax path (minimize maximum edge on path — replace + with max in relaxation)'],
    chapters: [C('CLRS', 'Ch. 22.3', 'Greedy shortest-path invariant and full proof of Dijkstra'), C('Sedgewick', '§4.4', 'Edge-weighted digraphs and IndexMinPQ Dijkstra'), C('Skiena', 'Ch. 8.3.1', 'Dijkstra vs Bellman-Ford trade-offs'), C('Karumanchi', 'Ch. 9.6', 'Shortest-path interview problems')],
    recall: [
      Q('Which exact step in Dijkstra’s correctness proof breaks if negative edges exist?', 'The step claiming δ(s, y) ≤ δ(s, u) for an earlier vertex y on the shortest path to u — a negative edge between y and u can make δ(s, u) < δ(s, y).'),
      Q('When using a standard min-heap without decrease-key, why must you skip popped (d, u) if d > dist[u]?', 'Older stale copies of u remain in the heap; skipping them prevents re-scanning u’s adjacency list and keeps complexity O((V + E) log V).'),
    ],
  },
  'bellman-ford': {
    invariant: 'After pass k (1 ≤ k ≤ V−1), dist[v] is ≤ the length of the shortest path from s to v using at most k edges.',
    proofSketch: 'Any simple shortest path has at most V−1 edges. By path-relaxation induction (CLRS Lemma 22.2), relaxing all edges k times propagates the shortest k-edge prefix. If any edge still relaxes on pass V, a negative cycle is reachable.',
    complexityDerivation: 'V−1 passes × E edge relaxations = Θ(V·E) time and Θ(V) space. Early exit when a pass makes zero updates speeds up typical graphs.',
    tradeoffs: 'Handles negative edge weights and detects negative cycles (currency arbitrage!), unlike Dijkstra. Too slow for large sparse graphs (V=10⁵, E=10⁵) when weights are non-negative.',
    variations: ['Cheapest Flights Within K Stops (run exactly K+1 passes using a copy of prevDist!)', 'Negative cycle detection & reconstruction (trace parent[] V times to land inside the cycle)', 'SPFA (queue-optimized Bellman-Ford: fast on average, still O(VE) worst case)'],
    chapters: [C('CLRS', 'Ch. 22.1', 'Path-relaxation lemma and negative-cycle detection'), C('Sedgewick', '§4.4', 'Queue-based Bellman-Ford and arbitrage detection'), C('Skiena', 'Ch. 8.3', 'Bellman-Ford when negative weights appear')],
    recall: [
      Q('Why does Bellman-Ford run exactly V − 1 relaxation passes before checking for negative cycles?', 'Any simple path in a V-vertex graph has at most V − 1 edges; an improvement on pass V proves a shorter walk uses ≥ V edges, which must repeat a vertex in a negative cycle.'),
      Q('In "Cheapest Flights Within K Stops", why must you relax using a snapshot prevDist[] rather than updating dist[] in-place?', 'Updating in-place lets a single pass chain multiple edges in one round, violating the "at most k edges" cap.'),
    ],
  },
  'floyd-warshall': {
    invariant: 'After outer iteration k, D[i][j] equals the shortest path from i to j whose strictly intermediate vertices all belong to {0 .. k}.',
    proofSketch: 'DP recurrence: shortest path from i to j using intermediates ≤ k either skips k (D[i][j]) or visits k once (D[i][k] + D[k][j]). Overwriting D in-place is safe as long as there are no negative cycles (D[k][k] ≥ 0).',
    complexityDerivation: 'Three nested loops of size V: Θ(V³) time and Θ(V²) space, with an extraordinarily tiny constant factor (feasible up to V ≈ 500).',
    tradeoffs: 'Best all-pairs shortest path algorithm for small/dense graphs (V ≤ 500) and handles negative edges (check D[i][i] < 0 for negative cycles). For sparse graphs with large V, run V × Dijkstra (or Johnson’s reweighting) instead.',
    variations: ['Transitive closure (reachability bitset optimization: O(V³/64))', 'Detect negative cycles (any D[i][i] < 0 after completion)', 'Minimax / bottleneck all-pairs paths (D[i][j] = min(D[i][j], max(D[i][k], D[k][j])))'],
    chapters: [C('CLRS', 'Ch. 23.2', 'All-pairs DP formulation, predecessor matrix, and transitive closure'), C('Skiena', 'Ch. 8.3.2', 'Floyd-Warshall simplicity and dense-graph sweet spot')],
    recall: [
      Q('What happens if you put the k loop INSIDE the i and j loops in Floyd-Warshall?', 'It breaks completely — k MUST be the outermost loop because DP state k depends on all pairs (i, k) and (k, j) already solved for intermediates < k.'),
      Q('How do you detect a negative cycle after running Floyd-Warshall?', 'Check if any diagonal entry D[i][i] < 0.'),
    ],
  },
  'a-star': {
    invariant: 'Open set (min-heap) prioritizes nodes by f(n) = g(n) + h(n), where g(n) is best known cost from start and h(n) estimates remaining cost to goal.',
    proofSketch: 'If h is admissible (0 ≤ h(n) ≤ h*(n), never overestimates true cost), the first time goal is popped, f(goal) = g(goal) ≤ f(n) ≤ g*(n) + h*(n) = C* for any node n on an optimal path, guaranteeing optimality. If h is also consistent (h(u) ≤ w(u,v) + h(v)), each node is expanded at most once.',
    complexityDerivation: 'Worst case matches Dijkstra O((V + E) log V), but a tight heuristic focuses expansion dramatically toward the goal (exponential speedup on grids/games/state spaces).',
    tradeoffs: 'Strictly dominates Dijkstra whenever you have a single target and a cheap admissible heuristic (Manhattan for 4-dir grid, Chebyshev/Octile for 8-dir, Euclidean for 2D planes). Overestimating h sacrifices optimality for speed (Weighted A*).',
    variations: ['Heuristic choice: Manhattan (4-dir), Octile (8-dir), Euclidean (free plane), Pattern DBs (15-puzzle)', 'Weighted A* (f = g + w·h, w > 1): faster suboptimal paths bounded by factor w', 'IDA* (Iterative Deepening A*): O(depth) memory for huge puzzles like Rubik’s Cube'],
    chapters: [C('GrokkingAI', 'Ch. 3', 'Informed search, A* f=g+h mechanics, admissibility, and heuristic design'), C('Skiena', 'Ch. 9.6', 'Best-first branch-and-bound and A* pruning')],
    recall: [
      Q('What is the difference between an admissible heuristic and a consistent heuristic in A*?', 'Admissible means h(n) ≤ true remaining cost h*(n) (guarantees optimal path); consistent means h(u) ≤ cost(u,v) + h(v) (triangle inequality, ensuring nodes never need re-expansion).'),
      Q('What algorithm does A* reduce to when h(n) = 0 for all nodes?', 'Dijkstra’s algorithm.'),
    ],
  },
  'kruskal': {
    invariant: 'The chosen edge set F is always a subset of some Minimum Spanning Tree of G (maintained by a Union-Find forest).',
    proofSketch: 'Cut Property (CLRS Theorem 21.1): when inspecting the lightest remaining edge (u, v) connecting two different components, it is the minimum-weight edge crossing the cut separating u’s component from the rest — hence guaranteed safe to add.',
    complexityDerivation: 'Sorting E edges takes O(E log E) = O(E log V); E Union-Find checks take O(E · α(V)). Total: O(E log E) time and O(V + E) space.',
    tradeoffs: 'Cleanest MST algorithm for sparse graphs and edge-list inputs (just sort + DSU!). For dense graphs (E ≈ V²), Prim’s O(V²) array version avoids sorting V² edges.',
    variations: ['Maximum Spanning Tree (sort edges descending)', 'Second-best MST or Critical/Pseudo-critical MST edges', 'Single-link hierarchical clustering (stop Kruskal when k components remain)'],
    chapters: [C('CLRS', 'Ch. 21.1–21.2', 'Safe-edge Cut Property proof and Kruskal with DSU'), C('Sedgewick', '§4.3', 'Cut property and Kruskal vs Prim'), C('Skiena', 'Ch. 8.1.2', 'Kruskal + Union-Find engineering')],
    recall: [
      Q('What theorem proves Kruskal’s greedy edge selection always yields a Minimum Spanning Tree?', 'The Cut Property: the minimum-weight edge crossing any cut between two disjoint vertex sets is safe to include in an MST.'),
      Q('How do you use Kruskal’s algorithm to partition points into k clusters maximizing inter-cluster spacing?', 'Run Kruskal normally and stop as soon as the Union-Find forest has k connected components remaining.'),
    ],
  },
  'prim': {
    invariant: 'The growing tree T spans a vertex set S and every step adds the minimum-weight edge crossing the cut (S, V \\ S).',
    proofSketch: 'Direct application of the Cut Property to the cut (S, V \\ S): the lightest edge leaving S is safe for an MST. Repeating V−1 times connects all vertices with minimum total weight.',
    complexityDerivation: 'With a binary heap on adjacency lists: O((V + E) log V). With an adjacency matrix & linear min-scan (no heap): O(V²), which is optimal on complete/dense graphs (e.g., Euclidean points)!',
    tradeoffs: 'Beats Kruskal on dense graphs (like connecting n 2D coordinates where E = n²) because you never materialize or sort O(V²) edges. Looks nearly identical to Dijkstra, except priority key is edge weight w(u,v) instead of dist[u] + w(u,v).',
    variations: ['Dense-graph O(V²) Prim without a priority queue (Min Cost to Connect All Points)', 'Lazy vs Eager (IndexedMinPQ) Prim', 'Forest MST on disconnected graphs (restart Prim from each unvisited component)'],
    chapters: [C('CLRS', 'Ch. 21.2', 'Prim’s MST correctness and heap analysis'), C('Sedgewick', '§4.3', 'Lazy vs eager Prim’s algorithm'), C('Skiena', 'Ch. 8.1.1', 'Prim’s algorithm and comparison with Dijkstra')],
    recall: [
      Q('What single line distinguishes Prim’s algorithm from Dijkstra’s algorithm?', 'Prim keys the priority queue by single edge weight w(u, v) to the tree; Dijkstra keys by cumulative path distance dist[u] + w(u, v) from the source.'),
      Q('When is O(V²) unheaped Prim faster than Kruskal or heaped Prim?', 'On dense/complete graphs (E = Θ(V²)), where Kruskal takes O(V² log V) and O(V²) Prim uses O(V) space and beats it cleanly.'),
    ],
  },
  'scc': {
    invariant: 'Tarjan: low[u] is the smallest discovery index reachable from u’s subtree via at most one back/cross edge to a node currently ON THE STACK. Kosaraju: pass-1 finish order places source SCCs of the condensation DAG last (reversed first).',
    proofSketch: 'In Tarjan’s, a vertex u with low[u] == disc[u] cannot reach any earlier active ancestor, so it is the unique root of an SCC; popping down to u extracts the whole component cleanly. Condensing SCCs always yields a DAG.',
    complexityDerivation: 'Tarjan: single DFS pass Θ(V + E). Kosaraju: two DFS passes + graph transpose Θ(V + E). Both use Θ(V) extra space.',
    tradeoffs: 'Tarjan needs only one pass and no transpose graph; Kosaraju is slightly simpler to memorize and outputs SCCs in topological order (Tarjan outputs in reverse topological order). Essential prerequisite for 2-SAT.',
    variations: ['Condensation DAG (compress each SCC to 1 node to run DAG DP on cyclic graphs)', '2-SAT solver in O(V + E) via implication graph SCCs', 'Minimum edges to add to make a directed graph strongly connected (max(sources, sinks) in condensation DAG)'],
    chapters: [C('CLRS', 'Ch. 20.5', 'Kosaraju’s two-pass SCC proof via component-graph finish times'), C('Sedgewick', '§4.2', 'Kosaraju-Sharir strong connectivity'), C('Skiena', 'Ch. 7.10.2', 'Tarjan’s single-pass SCC algorithm')],
    recall: [
      Q('In Tarjan’s SCC algorithm, why must you ONLY update low[u] from neighbors that are currently ON THE STACK?', 'A visited neighbor NOT on the stack belongs to an already-completed SCC; updating from it would falsely merge two distinct SCCs.'),
      Q('What structure do you always get after contracting every SCC of a directed graph into a single super-node?', 'A Directed Acyclic Graph (the condensation DAG).'),
    ],
  },
  'bridges-articulation': {
    invariant: 'low[u] tracks the earliest DFS discovery time reachable from u’s subtree using tree edges plus at most ONE back edge (ignoring the immediate tree-parent edge).',
    proofSketch: 'Tree edge (u, v) is a bridge iff v’s subtree has no back edge reaching u or above: low[v] > disc[u]. Non-root u is an articulation point iff some child v cannot bypass u: low[v] ≥ disc[u]; the DFS root is an articulation point iff it has ≥ 2 DFS-tree children.',
    complexityDerivation: 'Single undirected DFS pass: Θ(V + E) time and Θ(V) space.',
    tradeoffs: 'Strict inequality (>) for bridges vs non-strict (≥) for articulation points is the #1 bug. When multigraphs have parallel edges between u and parent, ignore only the single parent EDGE ID, not all edges to parent!',
    variations: ['Critical Connections in a Network (bridges)', 'Biconnected components / Block-Cut Tree', 'Edge-biconnected components (remove all bridges to form a bridge-tree)'],
    chapters: [C('CLRS', 'Ch. 20 (Prob. 20-2)', 'Articulation points, bridges, and biconnected components'), C('Skiena', 'Ch. 7.9.2', 'Low-link values and cut-vertex analysis')],
    recall: [
      Q('What is the exact low-link condition difference between a bridge (u, v) and an articulation point u?', 'Bridge: low[v] > disc[u] (strictly greater). Non-root articulation point: low[v] ≥ disc[u] (and DFS root needs ≥ 2 tree children).'),
      Q('How do parallel edges between u and parent break a naive parent-vertex check in bridge finding?', 'Skipping every edge to parent hides the second parallel edge, falsely calling a doubled edge a bridge; track parent edge ID instead.'),
    ],
  },
  'max-flow': {
    invariant: 'Flow conservation holds at every non-terminal vertex, capacity constraints 0 ≤ f(u,v) ≤ c(u,v) hold, and reverse residual edges allow undoing earlier greedy flow choices.',
    proofSketch: 'Max-Flow Min-Cut Theorem (CLRS 24.6): flow is maximum iff no augmenting s→t path exists in the residual network G_f, at which point reachable vertices S form a minimum s-t cut of capacity equal to |f|.',
    complexityDerivation: 'Ford-Fulkerson with arbitrary paths can take O(E · |f*|). Edmonds-Karp always picks shortest augmenting paths via BFS, guaranteeing distances never decrease and bounding augmentations to O(V·E) ⇒ O(V·E²) time.',
    tradeoffs: 'Edmonds-Karp is easy to code and great for V ≤ 500. For larger contest/industrial networks, upgrade to Dinic’s algorithm: O(V²E) general and O(E√V) on unit-capacity / bipartite matching graphs!',
    variations: ['Maximum Bipartite Matching & Minimum Vertex Cover (via König’s theorem)', 'Minimum s-t Cut (vertices reachable from s in the final residual graph)', 'Min-Cost Max-Flow (replace BFS with Bellman-Ford/Dijkstra with potentials)'],
    chapters: [C('CLRS', 'Ch. 24', 'Residual networks, Max-Flow Min-Cut theorem, and Edmonds-Karp O(VE²) proof'), C('Sedgewick', '§6.4', 'Ford-Fulkerson and network-flow reductions'), C('Skiena', 'Ch. 8.5', 'Modeling matching and cut problems as network flow')],
    recall: [
      Q('Why are reverse edges in the residual graph essential for Max Flow?', 'They let later augmenting paths cancel/reroute earlier suboptimal greedy flow pushes — without reverse edges, greedy flow gets stuck at suboptimal totals.'),
      Q('What single change turns Ford-Fulkerson into Edmonds-Karp, and what complexity does it guarantee?', 'Always finding the shortest augmenting path with BFS instead of DFS, guaranteeing O(V·E²) independent of edge capacities.'),
    ],
  },

  /* ───────────── DYNAMIC PROGRAMMING (11) ───────────── */
  'fibonacci-dp': {
    invariant: 'dp[i] stores the exact solution to subproblem i; each state is computed at most once after its smaller dependencies are ready.',
    proofSketch: 'Naive recursion re-solves identical subproblems exponentially (T(n) = T(n−1) + T(n−2) = Θ(φ^n)). Caching each state once reduces the call tree into a linear DAG of size n.',
    complexityDerivation: 'n states × O(1) transition = Θ(n) time. Memoization/tabulation takes O(n) space; rolling 2 variables drops space to O(1); matrix exponentiation drops time to O(log n).',
    tradeoffs: 'Teaches the fundamental choice in DP: Top-Down Memoization (natural recursion, skips unreachable states) vs Bottom-Up Tabulation (no recursion stack, cache-friendly, enables rolling-array space optimization).',
    variations: ['Climbing Stairs / House Robber / Decode Ways (1D linear recurrence DP)', 'Rolling-window O(1) space reduction when dp[i] depends only on dp[i−1..i−k]', 'Fast doubling / 2×2 matrix exponentiation for n up to 10¹⁸'],
    chapters: [C('CLRS', 'Ch. 14.1–14.3', 'Memoization vs bottom-up tabulation and subproblem graphs'), C('Skiena', 'Ch. 10.1', 'Caching vs computation via Fibonacci'), C('Karumanchi', 'Ch. 19.3', 'Introductory DP transformations')],
    recall: [
      Q('What two properties must a problem have for Dynamic Programming to apply?', 'Optimal substructure (optimal solution builds from optimal sub-solutions) and overlapping subproblems (the same states recur repeatedly).'),
      Q('When is top-down memoization preferable to bottom-up tabulation?', 'When transitions are irregular or only a small fraction of the full state space is actually reachable from the start state.'),
    ],
  },
  'kadane': {
    invariant: 'cur = max subarray sum ending EXACTLY at index i; best = max subarray sum anywhere in A[0 .. i].',
    proofSketch: 'Any subarray ending at i either starts fresh at i (A[i]) or extends the best subarray ending at i−1 (cur + A[i]). Since any negative prefix strictly hurts future sums, resetting to A[i] is provably optimal.',
    complexityDerivation: 'Single linear pass: Θ(n) time and Θ(1) extra space (rolling 1D DP).',
    tradeoffs: 'Optimal for 1D contiguous max sum. Watch all-negative arrays: initialize cur = best = A[0] (not 0!) if non-empty subarray is required.',
    variations: ['Maximum Circular Subarray Sum: max(normalKadane, totalSum − minSubarraySum)', 'Maximum Product Subarray (track BOTH curMax and curMin because negatives flip sign)', '2D Maximum Sum Submatrix in O(R²·C) by compressing row pairs and running 1D Kadane'],
    chapters: [C('CLRS', 'Ch. 4.1 (Ex. 4.1-5)', 'Linear-time upgrade over O(n log n) divide-and-conquer max subarray'), C('Karumanchi', 'Ch. 19', 'Maximum contiguous sum DP derivation')],
    recall: [
      Q('Why does initializing best = 0 fail on an all-negative array when a non-empty subarray is required?', 'It returns 0 instead of the largest (least negative) single element; initialize cur = best = A[0].'),
      Q('How does Maximum Product Subarray modify Kadane’s state?', 'Track both curMax and curMin ending at i, because multiplying a very negative curMin by a negative A[i] can become the new maximum.'),
    ],
  },
  'coin-change': {
    invariant: 'dp[a] equals the minimum coins (or number of ways) to form exact amount a using the processed coin set.',
    proofSketch: 'Optimal substructure: removing the last coin c from an optimal representation of amount a leaves an optimal representation of a − c. For counting COMBINATIONS (order doesn’t matter), coins MUST be the outer loop; for PERMUTATIONS, amount is outer.',
    complexityDerivation: 'A amounts × C coins = Θ(C · A) time and Θ(A) space.',
    tradeoffs: 'Greedy ("always take largest coin") ONLY works for canonical coin systems (like US coins) and fails on systems like {1, 3, 4} for amount 6 (greedy 4+1+1 = 3 vs DP 3+3 = 2)!',
    variations: ['Minimum coins (Unbounded Knapsack min) vs Count combinations (coins outer) vs Count permutations (amount outer)', 'Unbounded Knapsack (iterate capacity a FORWARD to allow reusing items)', 'Minimum coins via BFS (shortest unweighted path from 0 to target)'],
    chapters: [C('CLRS', 'Ch. 15 (Prob. 15-1)', 'Why greedy coin change fails for non-canonical denominations'), C('Skiena', 'Ch. 10', 'Unbounded DP transitions'), C('Karumanchi', 'Ch. 19', 'Coin change min-count and ways variations')],
    recall: [
      Q('Give a concrete counterexample proving Greedy fails for general Coin Change.', 'Coins = {1, 3, 4}, target = 6: greedy picks 4+1+1 (3 coins), while optimal is 3+3 (2 coins).'),
      Q('In Coin Change II (count combinations, order ignored), why must the coin loop be OUTER and the amount loop INNER?', 'Iterating coins outside enforces a canonical order of coins (all 1s before 2s before 5s), preventing {1,2} and {2,1} from being counted twice.'),
    ],
  },
  'knapsack-01': {
    invariant: 'dp[i][w] = maximum value achievable using a subset of the first i items with total weight ≤ w.',
    proofSketch: 'Item i is either excluded (dp[i−1][w]) or included (val[i] + dp[i−1][w − wt[i]]). In the 1D space-optimized array, iterating w BACKWARDS (W down to wt[i]) guarantees dp[w − wt[i]] still holds row i−1, preventing item reuse.',
    complexityDerivation: 'Θ(n · W) pseudo-polynomial time (polynomial in numeric value W, exponential in bit-length log W). Space is O(n·W) for path reconstruction or O(W) rolling 1D.',
    tradeoffs: 'Pseudo-polynomial! When W is huge (10⁹) but total value V is small (10⁴), flip the DP to dp[v] = min weight for value v in O(n·V). When n ≤ 40 and both W, V are huge, use Meet-in-the-Middle in O(2^{n/2}).',
    variations: ['Subset Sum / Partition Equal Subset Sum (boolean 0/1 knapsack + bitset speedup O(n·W/64))', 'Target Sum (+/- assignment reduced to subset sum (total + target)/2)', 'Bounded Knapsack (binary splitting of item counts into 1, 2, 4, ... bundles)'],
    chapters: [C('CLRS', 'Ch. 15.2', '0/1 Knapsack vs Fractional Knapsack (why greedy fails 0/1)'), C('Skiena', 'Ch. 10.6', 'Subset sum, knapsack, and pseudo-polynomial complexity'), C('Karumanchi', 'Ch. 19', '0/1 vs Unbounded knapsack and space reduction')],
    recall: [
      Q('In 1D space-optimized 0/1 Knapsack, what happens if you loop weight w FORWARD (wt[i] → W) instead of BACKWARD (W → wt[i])?', 'Forward iteration reads already-updated entries from the current item, turning 0/1 Knapsack into Unbounded Knapsack (reusing the same item infinitely).'),
      Q('Why is O(n · W) called pseudo-polynomial rather than truly polynomial?', 'Because W is an input number whose representation size is log₂ W bits, so W = 2^{log₂ W} is exponential in input bit-length.'),
    ],
  },
  'lis': {
    invariant: 'O(n²) DP: dp[i] = LIS length ending at i. O(n log n) Patience Sorting: tails[k] = smallest possible ending value of ANY strictly increasing subsequence of length k+1 seen so far.',
    proofSketch: 'tails[] is strictly increasing (a length-(k+1) sequence ends after a length-k sequence of smaller tail). Replacing the first tails[j] ≥ x preserves all reachable lengths while strictly improving future extension potential.',
    complexityDerivation: 'DP: Θ(n²). Patience + binary search: n elements × O(log n) lower_bound = Θ(n log n) time, O(n) space. (Use upper_bound for non-decreasing!).',
    tradeoffs: 'Note that tails[] itself is NOT always a valid LIS — only its length is exact! To reconstruct the actual subsequence, store parent[] indices alongside tailIndices[].',
    variations: ['Russian Doll Envelopes (sort width ASC, height DESC, then run LIS on height)', 'Longest Non-Decreasing Subsequence (switch lower_bound to upper_bound)', 'Number of LIS / Longest Bitonic Subsequence (LIS from left + LDS from right)'],
    chapters: [C('Skiena', 'Ch. 10.4', 'Longest increasing subsequence DP and patience-sorting connection'), C('Karumanchi', 'Ch. 19', 'LIS O(n²) and O(n log n) derivations')],
    recall: [
      Q('In O(n log n) LIS (Patience Sorting), why is the tails[] array itself NOT guaranteed to be a valid LIS?', 'Later smaller elements overwrite earlier slots of tails[] to improve future extensions, even though they appeared after elements in higher slots; store parent pointers to reconstruct.'),
      Q('In Russian Doll Envelopes (2D LIS), why sort widths ascending and heights DESCENDING on ties?', 'Descending height prevents two envelopes with identical width from both being picked in the 1D LIS on heights.'),
    ],
  },
  'lcs': {
    invariant: 'dp[i][j] = length of the Longest Common Subsequence of prefixes A[0 .. i−1] and B[0 .. j−1].',
    proofSketch: 'If A[i−1] == B[j−1], an optimal LCS can always match them together (1 + dp[i−1][j−1]). Otherwise at least one of the two trailing characters is unused, giving max(dp[i−1][j], dp[i][j−1]).',
    complexityDerivation: 'Table size (n+1)×(m+1), O(1) per cell ⇒ Θ(n·m) time. O(min(n, m)) space for length only, O(n·m) for traceback (or O(min(n,m)) with Hirschberg’s divide-and-conquer!).',
    tradeoffs: 'Powers `diff` tools and bioinformatics alignment. If one sequence is a permutation (all distinct elements), map indices and solve LCS as LIS in O(n log n)!',
    variations: ['Shortest Common Supersequence (length = n + m − LCS)', 'Longest Palindromic Subsequence = LCS(s, reverse(s))', 'Minimum insertions/deletions to transform A into B = (n − LCS) + (m − LCS)'],
    chapters: [C('CLRS', 'Ch. 14.4', 'Theorem 14.1 optimal substructure of LCS and table traceback'), C('Skiena', 'Ch. 10.2', 'LCS as a special case of approximate string matching'), C('Karumanchi', 'Ch. 19', 'LCS and palindrome subsequence reductions')],
    recall: [
      Q('How do you compute the Longest Palindromic Subsequence of string S using LCS?', 'Run LCS(S, reverse(S)).'),
      Q('When can LCS of two length-n arrays be solved in O(n log n) instead of O(n²)?', 'When at least one array has all distinct elements — map each value to its index in A, then run O(n log n) LIS on the mapped positions of B.'),
    ],
  },
  'edit-distance': {
    invariant: 'dp[i][j] = minimum edits (insert, delete, substitute) transforming prefix A[0 .. i−1] into B[0 .. j−1].',
    proofSketch: 'Look at the last column of an optimal alignment: either A[i−1] matches/substitutes B[j−1] (dp[i−1][j−1] + cost), A[i−1] is deleted (dp[i−1][j] + 1), or B[j−1] is inserted (dp[i][j−1] + 1). Base cases: dp[i][0] = i, dp[0][j] = j.',
    complexityDerivation: 'Θ(n·m) time; O(n·m) space (or O(min(n, m)) rolling 2-row space for distance only).',
    tradeoffs: 'Canonical 2D string DP (Levenshtein distance) used in spellcheckers, fuzzy search, and DNA alignment (Needleman-Wunsch / Smith-Waterman). If you only care about distance ≤ k, banded DP restricts to a diagonal strip of width 2k+1 in O(k·n).',
    variations: ['Damerau-Levenshtein (adds adjacent character transposition)', 'Wildcard / Regular Expression Matching (boolean 2D string DP)', 'Banded Edit Distance in O(k·n) when checking if distance ≤ k'],
    chapters: [C('Skiena', 'Ch. 10.2', 'Flagship DP walkthrough: recursive → memoized → bottom-up edit distance & variants'), C('CLRS', 'Ch. 14 (Prob. 14-5)', 'Edit distance with general operation costs'), C('Karumanchi', 'Ch. 19', 'Edit distance step-by-step table')],
    recall: [
      Q('What are the exact base cases dp[i][0] and dp[0][j] in Levenshtein Edit Distance, and why?', 'dp[i][0] = i (delete all i chars) and dp[0][j] = j (insert all j chars).'),
      Q('How do you check whether two long strings have edit distance ≤ k in O(k·n) instead of O(n²)?', 'Use banded DP: only compute cells (i, j) with |i − j| ≤ k, since drifting farther from the diagonal requires more than k insertions/deletions.'),
    ],
  },
  'matrix-chain': {
    invariant: 'dp[l][r] = optimal cost to combine/solve contiguous interval [l .. r], computed in strictly increasing order of interval length len = r − l + 1.',
    proofSketch: 'Any full parenthesization of [l .. r] makes a final top-level split at some k ∈ [l .. r−1], combining optimal sub-intervals [l .. k] and [k+1 .. r] plus the merge cost p[l]·p[k+1]·p[r+1].',
    complexityDerivation: 'O(n²) sub-intervals × O(n) split points k = Θ(n³) time and Θ(n²) space (reducible to O(n²) via Knuth’s optimization when costs satisfy the quadrangle inequality!).',
    tradeoffs: 'Prototypical Interval DP pattern. Always loop by interval LENGTH outside (or l decreasing, r increasing) so shorter sub-intervals are ready before longer ones.',
    variations: ['Burst Balloons (think of k as the LAST balloon burst in (l, r) so boundaries stay fixed!)', 'Minimum Cost to Cut a Stick / Merge Stones / Optimal BST', 'Boolean Parenthesization (count ways to parenthesize to true/false)'],
    chapters: [C('CLRS', 'Ch. 14.2', 'Matrix-chain multiplication recurrence, O(n³) proof, and split-table reconstruction'), C('Skiena', 'Ch. 10.7', 'Partition & polygon-triangulation interval DP'), C('Karumanchi', 'Ch. 19', 'Matrix chain and optimal BST')],
    recall: [
      Q('Why must Interval DP iterate by increasing interval length (len = 2 .. n) rather than naive l = 0..n, r = l..n?', 'Computing dp[l][r] needs dp[k+1][r], which has a LARGER left index l but SHORTER length; iterating by length guarantees all shorter sub-intervals are computed first.'),
      Q('What mental trick unlocks "Burst Balloons" as a clean Interval DP?', 'Choose k as the LAST balloon burst inside (l, r) rather than the first, so its neighbors are deterministically the fixed boundaries l and r.'),
    ],
  },
  'bitmask-dp': {
    invariant: 'dp[mask][u] = optimal cost to visit the exact subset of vertices encoded by bitmask `mask` and end at vertex u (where bit u is set in mask).',
    proofSketch: 'Since subset inclusion forms a DAG ordered by popcount(mask) (and numerically by mask value!), transitioning mask → mask | (1 << v) strictly increases mask and preserves optimal substructure.',
    complexityDerivation: '2^n subsets × n last-nodes × n transitions = Θ(n² · 2^n) time and Θ(n · 2^n) space (Held-Karp algorithm) — cuts TSP from O(n!) (~10¹⁸ for n=20) down to ~4×10⁸!',
    tradeoffs: 'The go-to tool whenever n ≤ 20–22 and you must track "which items have been used". Above n ≈ 22, 2^n exceeds memory/time limits — switch to heuristics, branch-and-bound, or meet-in-the-middle.',
    variations: ['Minimum weight Hamiltonian path / Traveling Salesman (Held-Karp)', 'Assigning n workers to n tasks (only 1D dp[mask] needed since worker = popcount(mask)!)', 'SOS DP (Sum Over Subsets) in O(n · 2^n) and submask iteration `for (sub = mask; sub; sub = (sub-1)&mask)` in O(3^n)'],
    chapters: [C('Skiena', 'Ch. 10 & Ch. 19.4', 'Traveling Salesman dynamic programming vs heuristic search'), C('GrokkingAI', 'Ch. 5', 'TSP combinatorial explosion and optimization trade-offs')],
    recall: [
      Q('In assignment Bitmask DP (matching n workers to n tasks), why is 1D dp[mask] enough instead of 2D dp[i][mask]?', 'The current worker index i is uniquely determined by popcount(mask) — how many tasks have already been assigned.'),
      Q('What is the total work of iterating over all submasks of all 2^n masks using `sub = (sub - 1) & mask`?', 'O(3^n), because each of the n bits has 3 states: absent from mask, in mask only, or in both mask and sub.'),
    ],
  },
  'tree-dp': {
    invariant: 'During postorder DFS, dp[u][state] depends solely on dp[v][*] of u’s children v (rooting the tree turns it into a natural bottom-up DAG).',
    proofSketch: 'Removing any edge in a tree disconnects it into independent subtrees; therefore once the boundary state at node u is fixed (e.g., u chosen vs skipped), child subtrees cannot interact and optimize independently.',
    complexityDerivation: 'Each node combines its children once: Θ(n · S) time for S states per node (usually S = 2 ⇒ Θ(n)). Tree-knapsack merging of subtree sizes sums to O(n²) (not O(n³)!) because each pair of nodes meets only at their LCA.',
    tradeoffs: 'Cleanest DP family because tree acyclicity guarantees no cyclic dependencies. When answers are needed for EVERY possible root, avoid O(n²) re-rooting by using 2-pass Rerooting DP in O(n)!',
    variations: ['House Robber III / Maximum Independent Set on a Tree (dp[u][take/skip])', 'Tree Diameter & Binary Tree Maximum Path Sum (combine top-2 child branches)', 'Rerooting DP (Sum of Distances in Tree: pass 1 bottom-up, pass 2 push parent contribution down)'],
    chapters: [C('CLRS', 'Ch. 14 (Prob. 14-6)', 'Planning a company party — canonical Maximum Independent Set on a tree'), C('Karumanchi', 'Ch. 19', 'Tree DP and diameter problems')],
    recall: [
      Q('How does Rerooting DP compute "sum of distances to all other nodes" for EVERY root in O(n) instead of O(n²)?', 'Pass 1 computes subtree sizes and answer for root 0; Pass 2 moves root from u to child v via ans[v] = ans[u] − subSize[v] + (n − subSize[v]).'),
      Q('Why does a naive-looking subtree-knapsack merge loop bounded by min(sz[u], K) run in O(n·K) / O(n²) instead of O(n³)?', 'Each pair of vertices in the tree is multiplied together at most once — at their unique Lowest Common Ancestor.'),
    ],
  },
  'digit-dp': {
    invariant: 'State (pos, tight, leadingZero, prop) counts valid numbers from digit index pos onward given whether the prefix matches upper bound N (tight) and any accumulated property (digit sum, mod k, used-digits mask).',
    proofSketch: 'Decomposing [0 .. N] digit-by-digit from MSB to LSB forms a DAG where the upper limit on digit `pos` is either N[pos] (if tight == true) or 9 (if tight == false). Range [L, R] = solve(R) − solve(L − 1).',
    complexityDerivation: 'States = D digits × 2 (tight) × 2 (leadZero) × P (property states), each trying ≤ 10 digits: O(10 · D · P). For N ≤ 10¹⁸, D ≤ 19 — turning 10¹⁸ brute force into milliseconds!',
    tradeoffs: 'Only memoize non-tight states (or include tight in the key) if sharing the DP table across multiple queries! Careful with leading zeros when the property treats 0 specially (e.g., distinct digits or zero-count).',
    variations: ['Count integers in [L, R] with digit sum = S or divisible by K', 'Numbers Without Consecutive Ones / Numbers With Repeated Digits (bitmask of seen digits)', 'Reuse memo table across test cases by only caching when tight == false'],
    chapters: [C('Skiena', 'Ch. 10', 'State-space compression in dynamic programming')],
    recall: [
      Q('Why do you track a `leadingZero` flag in Digit DP problems like "count numbers with all distinct digits"?', 'Leading zeros (e.g., 0042) are padding, not actual digits of 42 — marking 0 as "used" during leading zeros would wrongly forbid 402 or reject 0042.'),
      Q('How do you answer a range query [L, R] with Digit DP?', 'Compute count(R) − count(L − 1) (or count(R) − count(L) + isValid(L) when L is a huge string).'),
    ],
  },

  /* ───────────── GREEDY & BACKTRACKING (5) ───────────── */
  'interval-scheduling': {
    invariant: 'After selecting k intervals by earliest finish time, our k-th interval finishes no later than the k-th interval of ANY valid schedule (Stays-Ahead invariant).',
    proofSketch: 'Exchange argument (CLRS Theorem 15.1): take any optimal schedule and replace its first activity with the globally earliest-finishing activity a₁. Since finish(a₁) ≤ finish(opt₁), a₁ cannot conflict with opt₂..opt_m, producing an equally large optimal schedule.',
    complexityDerivation: 'Sort by finish time O(n log n) + single linear scan O(n) = Θ(n log n) time, O(1) extra space.',
    tradeoffs: 'Sorting by earliest START time or SHORTEST duration fails (easy counterexamples!). If intervals have arbitrary WEIGHTS/PROFITS, greedy fails — switch to Weighted Interval Scheduling DP + binary search in O(n log n).',
    variations: ['Minimum intervals to remove to eliminate overlaps (= n − max non-overlapping)', 'Minimum meeting rooms / platforms needed (sort start & end events: sweep-line or min-heap)', 'Merge overlapping intervals (sort by START time!) & Minimum arrows to burst balloons'],
    chapters: [C('CLRS', 'Ch. 15.1', 'Activity-selection greedy-choice proof'), C('Skiena', 'Ch. 1.2', 'Movie-scheduling problem: proving wrong heuristics false with counterexamples'), C('Karumanchi', 'Ch. 17', 'Greedy interval & platform scheduling')],
    recall: [
      Q('Why does sorting intervals by "shortest duration" fail for maximizing non-overlapping intervals?', 'A short interval straddling the boundary between two long non-overlapping intervals picks 1 instead of 2.'),
      Q('When do you sort intervals by START time vs by END time?', 'Sort by END time to maximize count of non-overlapping intervals (or min piercing points); sort by START time to merge overlaps or allocate meeting rooms.'),
    ],
  },
  'huffman-coding': {
    invariant: 'At every merge, the two lowest-frequency trees are combined into a single subtree, ensuring no codeword is a prefix of another (full binary prefix-free tree).',
    proofSketch: 'Exchange argument (CLRS Lemmas 15.2–15.3): in any optimal prefix tree, the two deepest leaves can be swapped with the two lowest-frequency symbols without increasing expected bit length ∑ f_i · depth(i). Merging them reduces n symbols to an identical (n−1)-symbol subproblem.',
    complexityDerivation: 'n−1 merges on a min-heap of size n: Θ(n log n) time and O(n) space. If frequencies are already sorted, two FIFO queues build the Huffman tree in Θ(n) time!',
    tradeoffs: 'Optimal symbol-by-symbol prefix code (approaches Shannon entropy H). For fractional-bit compression or adaptive streams, arithmetic coding / ANS (Zstandard) outperforms Huffman.',
    variations: ['Minimum Cost to Connect Sticks / Merge Files (exact same min-heap greedy!)', 'Canonical Huffman codes (transmit only code lengths to shrink header overhead)', 'O(n) two-queue Huffman construction on pre-sorted frequencies'],
    chapters: [C('CLRS', 'Ch. 15.3', 'Prefix codes and full exchange-argument proof of Huffman optimality'), C('Sedgewick', '§5.5', 'Huffman compression, trie bit-stream encoding, and LZW comparison'), C('Karumanchi', 'Ch. 17.4', 'Huffman coding and optimal merge patterns')],
    recall: [
      Q('Why are Huffman codes guaranteed to be uniquely decodable without separator bits?', 'All symbols live strictly at the LEAVES of the binary tree, so no codeword can ever be a prefix of another codeword.'),
      Q('What classic interview problem is mathematically identical to Huffman tree construction?', 'Minimum Cost to Connect Sticks (or Merge Files): repeatedly pop and merge the two smallest weights using a min-heap.'),
    ],
  },
  'subsets-permutations': {
    invariant: 'At recursion depth d, `path` holds a valid partial subset/combination/permutation, and all choices made so far respect ordering/used constraints to prevent duplicate outputs.',
    proofSketch: 'Subsets binary decision (include/exclude) visits all 2^n leaves; permutations with a `used[]` mask (or in-place swaps) visits all n! leaves. Sorting + skipping `i > start && A[i] == A[i-1]` (or `!used[i-1]`) eliminates duplicate branches cleanly.',
    complexityDerivation: 'Subsets: Θ(n · 2^n) (2^n subsets × O(n) copy). Permutations: Θ(n · n!). Combinations C(n, k): Θ(k · C(n, k)). Extra stack space is O(n).',
    tradeoffs: 'Essential brute-force baseline for small n (n ≤ 20 for subsets, n ≤ 10 for permutations). Always mutate `path` in-place and undo on backtrack rather than copying arrays at every recursive call.',
    variations: ['Subsets II / Permutations II with duplicate elements (sort + same-level dedup)', 'Combination Sum I / II (prune immediately when remaining target < A[i])', 'Next Permutation in O(n) iterative (find rightmost ascent, swap next-larger, reverse suffix)'],
    chapters: [C('Skiena', 'Ch. 9.1–9.3', 'Canonical backtracking template for subsets and permutations'), C('Karumanchi', 'Ch. 2', 'Recursion and backtracking generators')],
    recall: [
      Q('In Permutations II (with duplicates), why does checking `if (i > 0 && A[i] == A[i-1] && !used[i-1]) continue` eliminate duplicate permutations?', 'It forces identical values to be picked in left-to-right order only — you cannot pick the second copy while the first identical copy is still unused at the same tree level.'),
      Q('What input size n is the practical upper limit for O(n!) permutations vs O(2^n) subsets in a 1-second time limit?', 'Roughly n ≤ 10–11 for permutations (11! ≈ 4×10⁷) and n ≤ 20–22 for subsets (2²⁰ ≈ 10⁶).'),
    ],
  },
  'n-queens': {
    invariant: 'Rows 0 .. r−1 each contain one queen with no two sharing a column, main diagonal (r − c), or anti-diagonal (r + c).',
    proofSketch: 'Placing one queen per row reduces the search space from C(n², n) to n! immediately; O(1) conflict checks prune invalid partial boards before exploring their subtrees.',
    complexityDerivation: 'Worst-case O(n!) with massive pruning (~O(c^n) effective branching); O(n) space. Using three integer bitmasks (cols, diag1, diag2) makes conflict checking and lowest-bit iteration blazingly fast (solves n=15 in milliseconds).',
    tradeoffs: 'Flagship Constraint Satisfaction Problem (CSP) illustrating how representation (row-by-row + O(1) diagonal hashing/bitmasks) matters 1000× more than raw CPU speed.',
    variations: ['Bitmask N-Queens using `avail = allMask & ~(cols | d1 | d2)` and `bit = avail & -avail`', 'Symmetry breaking (only try left half of row 0 and double the count)', 'Min-Conflicts local search heuristic (solves N = 1,000,000 queens in O(n)!)'],
    chapters: [C('Skiena', 'Ch. 9.4', 'Backtracking pruning and symmetry reduction on N-Queens'), C('GrokkingAI', 'Ch. 2 & Ch. 4', 'Constraint satisfaction modeling and heuristic local search'), C('Karumanchi', 'Ch. 2', 'N-Queens backtracking walkthrough')],
    recall: [
      Q('How can you check main-diagonal and anti-diagonal attacks in O(1) without scanning the board?', 'All cells on a main diagonal share the same (r − c), and all cells on an anti-diagonal share the same (r + c); track them in boolean arrays or bitmasks.'),
      Q('Why does placing queens row-by-row cut the search space from C(n², n) down to at most n!?', 'Each row must contain exactly one queen, so you only choose which column c ∈ [0..n−1] to place in row r.'),
    ],
  },
  'sudoku-solver': {
    invariant: 'Every filled cell satisfies row, column, and 3×3 box uniqueness, mirrored in three 9-bit masks: rowMask[r], colMask[c], boxMask[(r/3)*3 + c/3].',
    proofSketch: 'Backtracking explores legal digit assignments for empty cells; failing any cell undoes the placement cleanly. Choosing the empty cell with Minimum Remaining Values (MRV — fewest legal bits) detects dead ends immediately.',
    complexityDerivation: 'Worst-case exponential O(9^E), but with bitmasks + MRV heuristic most hard 9×9 Sudokus solve in < 100 backtracks (< 1 ms).',
    tradeoffs: 'Best demonstration of CSP heuristics from AI: naive row-major scanning can take millions of steps on "evil" puzzles, whereas MRV + forward-checking (or Knuth’s Algorithm X / Dancing Links) solves them nearly instantaneously.',
    variations: ['MRV (Most Constrained Variable) cell selection using popcount(availMask)', 'Constraint propagation (naked singles / hidden singles) before branching', 'Exact Cover reduction solved by Knuth’s Dancing Links (DLX)'],
    chapters: [C('Skiena', 'Ch. 9.5', 'War story: speeding up Sudoku 10,000× with MRV look-ahead pruning'), C('GrokkingAI', 'Ch. 4', 'Constraint Satisfaction Problems, MRV, and arc consistency')],
    recall: [
      Q('What is the MRV (Minimum Remaining Values) heuristic and why does it speed up Sudoku by orders of magnitude?', 'Always branch on the empty cell with the FEWEST legal digits left — if it has 0 options you fail immediately, and if it has 1 option you make a forced move with zero branching.'),
      Q('How do you compute the 3×3 box index (0..8) from cell coordinates (r, c)?', '(r // 3) * 3 + (c // 3).'),
    ],
  },

  /* ───────────── STRINGS (6) ───────────── */
  'rabin-karp': {
    invariant: 'windowHash equals the exact polynomial hash ∑ s[i+k] · B^{m−1−k} mod M of the current length-m text window.',
    proofSketch: 'Sliding one character right subtracts s[i]·B^{m−1}, multiplies by B, and adds s[i+m] in O(1). Equal hashes trigger exact verification (Las Vegas) or double-hashing with two independent moduli (Monte Carlo with negligible collision risk).',
    complexityDerivation: 'Expected O(n + m) time and O(1) space (O(n·m) worst case if every window collides on a single predictable modulus).',
    tradeoffs: 'Unmatched when searching for MULTIPLE patterns of the same length simultaneously, 2D matrix pattern matching, or "Longest Duplicate Substring" (binary search on length + rolling hash). Always use double-hashing (two primes/random bases) in competitive programming to avoid anti-hash hacks!',
    variations: ['Longest Duplicate Substring (Binary Search on length L + Rabin-Karp set)', 'Double-hashing with two moduli (e.g., 10⁹+7 and 10⁹+9) to defeat birthday-paradox collisions', '2D matrix matching (hash rows horizontally, then roll column hashes vertically)'],
    chapters: [C('CLRS', 'Ch. 32.2', 'Horner’s rule, rolling modular hash, and spurious-hit analysis'), C('Sedgewick', '§5.3', 'Las Vegas vs Monte Carlo Rabin-Karp'), C('Karumanchi', 'Ch. 15.2', 'Rolling hash derivation')],
    recall: [
      Q('Why does a single 32-bit prime modulus (~10⁹) fail via the Birthday Paradox when hashing 10⁵ substrings?', 'By the Birthday Paradox, collisions become likely around √M ≈ 3×10⁴ hashes; using two independent moduli pushes collision threshold to ~10⁹.'),
      Q('What problem class makes Rabin-Karp strictly easier than KMP?', 'Checking whether ANY two substrings of length L match (Longest Duplicate Substring) or matching k equal-length patterns at once.'),
    ],
  },
  'kmp': {
    invariant: 'π[i] = length of the longest proper prefix of P[0 .. i] that is also a suffix of P[0 .. i]; during search, j is the longest prefix of P matching a suffix of T[0 .. i].',
    proofSketch: 'When T[i] ≠ P[j], any valid shift must align a prefix of P with a suffix of already-matched P[0..j−1]; the longest candidate is by definition π[j−1]. Thus fallback j = π[j−1] skips zero valid matches.',
    complexityDerivation: 'Potential Φ = j ≥ 0. Each iteration of the for-loop increments j by at most 1 (≤ n+m times total); each while-step strictly decreases j by at least 1, so total while-steps ≤ n+m ⇒ Θ(n + m) worst-case time, O(m) space.',
    tradeoffs: 'Guaranteed linear worst-case with zero hash-collision risk and tiny O(m) memory (unlike Sedgewick’s O(m·|Σ|) DFA). Useful well beyond matching: string periodicity, border trees, and KMP automaton DP.',
    variations: ['Smallest period of a string: p = n − π[n−1] (divides n iff periodic)', 'Shortest Palindrome by prepending chars: run KMP prefix function on `s + "#" + reverse(s)`', 'Count occurrences of every prefix inside the string via π-tree accumulation'],
    chapters: [C('CLRS', 'Ch. 32.4', 'Prefix-function correctness and amortized potential-function Θ(n+m) proof'), C('Sedgewick', '§5.3', 'KMP DFA intuition vs failure-link view'), C('Karumanchi', 'Ch. 15.3', 'KMP failure table trace')],
    recall: [
      Q('What does π[i] (the KMP prefix function) formally store?', 'The length of the longest PROPER prefix of pattern[0..i] that is also a suffix of pattern[0..i].'),
      Q('How does the potential function Φ = j prove KMP’s nested while-loop still runs in Θ(n + m)?', 'j starts at 0, stays ≥ 0, increases by at most 1 per outer iteration, and strictly decreases on every while-iteration — so total decreases cannot exceed total increases.'),
    ],
  },
  'z-function': {
    invariant: 'Z[i] = length of the longest common prefix of S and suffix S[i..]; [l, r] is the rightmost known Z-box (S[l..r] == S[0..r−l]) seen so far.',
    proofSketch: 'When i ≤ r, S[i..r] matches S[i−l .. r−l] identically, so Z[i] is immediately initialized to min(r − i + 1, Z[i − l]) before extending greedily past r.',
    complexityDerivation: 'Every character comparison inside the while-loop that succeeds increments r by 1. Since r ≤ n, total extensions ≤ n ⇒ Θ(n) time and O(n) space.',
    tradeoffs: 'Often more intuitive than KMP for matching (`pattern + "#" + text`: match wherever Z[i] == |pattern|) and directly answers prefix-vs-suffix LCP queries without walking failure links.',
    variations: ['Pattern matching in O(n + m) via Z(P + "#" + T)', 'Count distinct substrings of a string incrementally in O(n²)', 'String compression / finding all borders (indices where i + Z[i] == n)'],
    chapters: [C('Skiena', 'Ch. 21', 'Linear-time exact string matching and self-similarity arrays')],
    recall: [
      Q('Why does the inner while-loop of the Z-algorithm run in O(n) total time?', 'Every successful character match strictly advances the rightmost Z-box boundary r, and r can advance at most n times.'),
      Q('How do you find all occurrences of pattern P in text T using the Z-function?', 'Compute Z on P + "#" + T (where "#" is not in the alphabet); every index i with Z[i] == |P| marks a match.'),
    ],
  },
  'manacher': {
    invariant: 'p[i] is the radius of the longest palindrome centered at i (on transformed string `#a#b#a#`); [l, r] (center c, right edge r) is the rightmost palindrome seen so far.',
    proofSketch: 'By symmetry inside [l, r], center i mirrors to `2c − i`, so p[i] starts at min(r − i, p[2c − i]) with zero character comparisons; we only compare characters strictly beyond r.',
    complexityDerivation: 'Every successful expansion advances r by 1 (bounded by 2n+1), so total work is Θ(n) time and Θ(n) space — beating O(n²) center expansion.',
    tradeoffs: 'The `#`-interleaved trick unifies odd and even palindromes into a single loop with zero special cases. For simple interview problems with n ≤ 2000, O(n²) expand-around-center is shorter; for n = 10⁵+, Manacher (or palindromic tree / Eertree) is essential.',
    variations: ['Longest Palindromic Substring in O(n)', 'Count total palindromic substrings = ∑ (p[i] + 1) // 2', 'Check if any substring S[l..r] is a palindrome in O(1) using p[]'],
    chapters: [C('Karumanchi', 'Ch. 15', 'Linear-time palindrome detection')],
    recall: [
      Q('Why does Manacher’s algorithm insert sentinel `#` characters between every letter?', 'It forces every palindrome — both odd-length ("aba") and even-length ("abba") — to have an odd length and a single well-defined center index.'),
      Q('How do you map a Manacher radius p[i] on `#a#b#a#` back to the actual palindrome length in the original string?', 'With p[i] counting steps strictly outside center i (excluding center itself), the original palindrome length is simply p[i] (or p[i] − 1 if counting center).'),
    ],
  },
  'aho-corasick': {
    invariant: 'A Trie of all patterns augmented with failure links fail[u] pointing to the longest proper suffix of u’s string that also exists as a node in the Trie (computed by BFS in length order).',
    proofSketch: 'Generalizes KMP to a set of patterns simultaneously: every text character transitions in O(1) via precomputed automaton `go[u][c]`, and output links (dictionary-suffix links) report every pattern ending at the current position.',
    complexityDerivation: 'Build Trie + BFS failure automaton: O(∑|P_i| · |Σ|). Scan text T: O(|T| + occ), where occ is total matched occurrences — completely independent of the number of patterns k!',
    tradeoffs: 'Powers antivirus signature scanners, intrusion detection, and multi-keyword filters. Watch out if all patterns match at every position (occ can be O(|T|·k) — store counts per node and propagate up failure-link DAG at the end to keep O(|T| + ∑|P_i|)).',
    variations: ['Count total occurrences of each of k dictionary words in a huge text', 'DP on Aho-Corasick automaton (count length-L strings avoiding forbidden substrings)', 'Compressed output-link (dictLink) jumps to skip non-terminal failure nodes'],
    chapters: [C('CLRS', 'Ch. 32.3–32.4', 'String-matching automata and prefix-function foundations'), C('Sedgewick', '§5.2–5.3', 'Tries + multi-pattern DFA matching')],
    recall: [
      Q('Why must Aho-Corasick build failure links using BFS rather than DFS?', 'Computing fail[child] relies on fail[parent] already being resolved, and fail[parent] is strictly shallower (shorter prefix) — BFS processes nodes in increasing depth order.'),
      Q('How does Aho-Corasick avoid O(|T| · k) time when only counting how many times each pattern appears in T?', 'Increment hit[cur]++ while scanning T, then propagate hit[u] → hit[fail[u]] once in reverse BFS order at the end.'),
    ],
  },
  'suffix-array': {
    invariant: 'sa[] holds all n suffix start indices sorted lexicographically; after doubling step k, suffixes are sorted by their first 2^k characters. Kasai’s LCP[i] = LCP(sa[i], sa[i−1]).',
    proofSketch: 'Prefix-doubling compares each suffix by the pair (rank[i], rank[i + 2^k]) using two radix passes. Kasai’s lemma proves that when advancing from suffix i to i+1 in text order, LCP can decrease by at most 1 (h = max(0, h − 1)).',
    complexityDerivation: 'Prefix-doubling with counting/radix sort: O(n log n) time, O(n) space (SA-IS achieves O(n)). Kasai’s LCP runs in Θ(n) amortized time because h increases ≤ 2n times total.',
    tradeoffs: 'Uses 5–10× less memory than a Suffix Tree while solving nearly every substring problem: O(m log n) binary-search pattern matching, number of distinct substrings, and longest repeated/common substring.',
    variations: ['Number of distinct substrings of S = n(n+1)/2 − ∑ LCP[i]', 'Longest Common Substring of 2+ strings (concatenate with distinct sentinels + sliding window over LCP)', 'O(1) LCP of ANY two suffixes (i, j) via Sparse Table RMQ over LCP[]'],
    chapters: [C('Sedgewick', '§5.3 & §6.3', 'Suffix sorting, longest repeated substring, and keyword-in-context search'), C('Skiena', 'Ch. 15.4', 'Suffix trees vs suffix arrays memory trade-offs')],
    recall: [
      Q('Given a string’s Suffix Array and LCP array, what one-line formula counts its total distinct substrings?', 'n(n + 1)/2 − ∑ LCP[i], subtracting duplicated prefixes shared with the preceding sorted suffix.'),
      Q('Why does Kasai’s LCP algorithm run in O(n) instead of O(n²)?', 'Iterating suffixes in original text order guarantees LCP drops by at most 1 per step (h = max(0, h−1)), so h increments at most 2n times total.'),
    ],
  },

  /* ───────────── NUMBER THEORY & MATH (5) ───────────── */
  'gcd': {
    invariant: 'gcd(a, b) = gcd(b, a mod b) at every step until b = 0, when gcd(a, 0) = a. Extended Euclid maintains x·a₀ + y·b₀ = a.',
    proofSketch: 'Any common divisor d of a and b divides a − q·b = a mod b, and conversely any divisor of b and a mod b divides a = q·b + (a mod b). Thus the divisor set is identical at every step.',
    complexityDerivation: 'Lamé’s Theorem (CLRS Theorem 31.11): consecutive remainders shrink at least as fast as Fibonacci numbers (a mod b < a/2 every 2 steps) ⇒ O(log(min(a, b))) divisions and O(1) space.',
    tradeoffs: 'Fastest fundamental arithmetic primitive. Compute LCM as `(a / gcd(a, b)) * b` (divide BEFORE multiplying!) to avoid 64-bit integer overflow.',
    variations: ['Extended Euclidean Algorithm: solve linear Diophantine a·x + b·y = c (solvable iff gcd(a,b) | c)', 'Binary GCD (Stein’s algorithm): replaces slow division with bit-shifts', 'Array GCD properties (prefix/subarray GCD takes at most O(log(maxVal)) distinct values)'],
    chapters: [C('CLRS', 'Ch. 31.2', 'Euclid’s invariant, Lamé’s Fibonacci worst-case proof, and Extended Euclid'), C('Skiena', 'Ch. 16.7', 'GCD, LCM, and Diophantine equations')],
    recall: [
      Q('What inputs trigger the worst-case number of steps in Euclid’s GCD algorithm?', 'Consecutive Fibonacci numbers F_{k+1} and F_k, where every modulo leaves the previous Fibonacci number (still only O(log b) steps).'),
      Q('Why should you write lcm(a, b) = (a / gcd(a, b)) * b instead of (a * b) / gcd(a, b)?', 'Dividing first prevents intermediate a * b from overflowing 64-bit integers.'),
    ],
  },
  'sieve': {
    invariant: 'When outer loop reaches i, isPrime[i] is true iff i has no prime divisor < i; inner loop marks multiples starting at i² because smaller multiples k·i (k < i) were already marked by prime factors of k.',
    proofSketch: 'Every composite number ≤ n has a prime factor ≤ √n, so sieving primes up to √n eliminates every composite in [2 .. n].',
    complexityDerivation: 'Total markings = ∑_{p ≤ n} n/p = n · ∑ 1/p = Θ(n log log n) (Mertens’ theorem!), which is practically linear (log log 10⁹ ≈ 4.5). Space is O(n) bits.',
    tradeoffs: 'Use standard sieve up to n ≈ 10⁷–10⁸; for huge ranges [L, R] with R ≤ 10¹² and R − L ≤ 10⁶, use a Segmented Sieve (sieve primes ≤ √R, then mark [L, R] in cache-friendly blocks).',
    variations: ['Smallest Prime Factor (SPF) sieve: factorize any x ≤ n in O(log x) time!', 'Segmented Sieve for primes in [L, R] up to 10¹²', 'Linear (Euler) Sieve in O(n) that marks each composite once and computes multiplicative functions (φ, μ)'],
    chapters: [C('CLRS', 'Ch. 31.8', 'Primality testing and prime density'), C('Skiena', 'Ch. 16.7', 'Sieve of Eratosthenes and fast prime factorization')],
    recall: [
      Q('Why can the inner loop of the Sieve of Eratosthenes start at i * i instead of 2 * i?', 'Every smaller multiple k·i (with 2 ≤ k < i) already has a prime factor ≤ k < i, so it was already crossed out in an earlier iteration.'),
      Q('How does storing Smallest Prime Factor (spf[x]) during the sieve speed up factoring many numbers?', 'Repeatedly dividing x by spf[x] produces its complete prime factorization in O(log x) instead of O(√x).'),
    ],
  },
  'fast-power': {
    invariant: 'result · (base^{exp}) ≡ base₀^{exp₀} (mod m) is preserved at every bit step until exp = 0.',
    proofSketch: 'Writing exp in binary as ∑ b_k · 2^k gives base^{exp} = ∏ (base^{2^k})^{b_k}. Squaring `base` each step generates base^{2^k}, and multiplying into `result` whenever the LSB is 1 accumulates the exact product.',
    complexityDerivation: 'Halving exp each iteration runs ⌊log₂ exp⌋ + 1 steps: Θ(log exp) multiplications and O(1) space.',
    tradeoffs: 'Turns O(n) exponentiation (impossible for n = 10¹⁸) into ≤ 60 multiplications! Works on ANY associative operation (modular ints, matrices, permutations, polynomial multiplication).',
    variations: ['Binary multiplication (Russian peasant) to multiply mod m without 128-bit overflow', 'Fermat’s Little Theorem modular inverse: a^{p−2} mod p for prime p', 'Permutations raised to k-th power in O(n log k)'],
    chapters: [C('CLRS', 'Ch. 31.6', 'Repeated squaring invariant and bit-length complexity'), C('Skiena', 'Ch. 16.7', 'Fast modular exponentiation')],
    recall: [
      Q('What loop invariant proves iterative binary exponentiation correct?', 'At every iteration, `result * (base ^ exp)` equals the original `base_0 ^ exp_0` (mod m).'),
      Q('What algebraic property is the ONLY requirement to apply binary exponentiation to a new type (like matrices or permutations)?', 'Associativity (plus an identity element for exp = 0).'),
    ],
  },
  'modular-inverse': {
    invariant: 'a · a⁻¹ ≡ 1 (mod m), which exists if and only if gcd(a, m) = 1.',
    proofSketch: 'Prime modulus m: Fermat’s Little Theorem gives a^{m−1} ≡ 1 ⇒ a⁻¹ ≡ a^{m−2} (mod m). General coprime m: Extended Euclid finds x, y with a·x + m·y = 1 ⇒ a·x ≡ 1 (mod m), so x mod m is the inverse.',
    complexityDerivation: 'Both Fermat (fast power) and Extended Euclid run in O(log m). Precomputing ALL inverses 1..n mod prime p takes O(n) via `inv[i] = p − (p/i) * inv[p % i] % p` (or 1 fast power on n! then backward multiplication)!',
    tradeoffs: 'Fermat’s a^{p−2} is 3 lines of code for prime moduli (10⁹+7, 998244353), but FAILS silently for composite moduli (use Extended Euclid instead!).',
    variations: ['O(1) nCr mod p queries after O(n) fact[] + invFact[] precomputation', 'Batch inverse of n arbitrary numbers using Montgomery’s prefix-product trick (only 1 fast power!)', 'Chinese Remainder Theorem (CRT) to combine congruences modulo coprime moduli'],
    chapters: [C('CLRS', 'Ch. 31.4–31.6', 'Modular linear equations, Extended Euclid inverse, and Fermat/Euler theorems'), C('Skiena', 'Ch. 16.7', 'Modular division in combinatorics')],
    recall: [
      Q('When does a modular inverse of a modulo m exist, and when does Fermat’s a^{m−2} mod m fail?', 'It exists iff gcd(a, m) = 1; Fermat’s formula ONLY works when m is PRIME — for composite m use Extended Euclid.'),
      Q('How do you precompute invFact[0..n] modulo prime p in O(n) with only ONE fast-power call?', 'Compute invFact[n] = pow(fact[n], p − 2, p), then loop backward: invFact[i−1] = invFact[i] * i % p.'),
    ],
  },
  'matrix-exponentiation': {
    invariant: 'For a linear recurrence of order k, state vector V_{n} = M · V_{n−1} ⇒ V_n = M^n · V_0, where M^n is computed via binary exponentiation.',
    proofSketch: 'Matrix multiplication is associative, so squaring M yields M², M⁴, M⁸, ... and jumping n steps takes only O(log n) matrix multiplications. For an adjacency matrix A, (A^k)[u][v] counts exact length-k walks from u to v!',
    complexityDerivation: 'Each k×k matrix multiply takes O(k³), repeated O(log n) times ⇒ Θ(k³ log n) time and O(k²) space (feasible for k ≤ 100 and n ≤ 10¹⁸!).',
    tradeoffs: 'Magic bullet whenever a DP has small state dimension k (≤ 60) and huge step count n (10¹⁸). When answering Q queries for the SAME matrix M with different n, precompute M^{2^b} and multiply vector × matrix in O(k² log n) per query!',
    variations: ['Fibonacci / Tribonacci / Tiling DP for n = 10¹⁸', 'Count paths of exact length K in a directed graph (A^K)', 'Min-plus (tropical) matrix multiplication for shortest paths of exact length K'],
    chapters: [C('CLRS', 'Ch. 23.1 & Ch. 31.6', 'Shortest paths by repeated squaring of min-plus matrices'), C('Skiena', 'Ch. 16.1', 'Linear recurrences via matrix powers')],
    recall: [
      Q('What combinatorial meaning does entry (A^k)[u][v] have when A is a graph’s adjacency matrix?', 'The exact number of walks of length k from vertex u to vertex v.'),
      Q('If you have Q = 10⁵ queries of M^{n_i} · v for the same k×k matrix M, how do you avoid O(Q · k³ log n)?', 'Precompute powers M^{2^0}, M^{2^1}, ..., M^{2^{60}} once in O(k³ log N), then multiply vector v by active powers in O(k² log N) per query.'),
    ],
  },

  /* ───────────── ADVANCED TECHNIQUES (3) ───────────── */
  'sparse-table': {
    invariant: 'st[k][i] stores the idempotent aggregate (min, max, gcd, AND, OR) over A[i .. i + 2^k − 1].',
    proofSketch: 'Any interval [l, r] of length L is completely covered by TWO overlapping power-of-two blocks of size 2^k (k = ⌊log₂ L⌋): [l .. l+2^k−1] and [r−2^k+1 .. r]. Because f(x, x) = x (idempotence), overlapping elements do not distort the result!',
    complexityDerivation: 'Build: n log n entries computed in O(1) each via st[k][i] = f(st[k−1][i], st[k−1][i + 2^{k−1}]) ⇒ Θ(n log n) time/space. Idempotent query: Θ(1) time!',
    tradeoffs: 'Fastest possible static RMQ / GCD query (O(1)!). Cannot handle point updates (array is immutable — use Segment Tree if updates exist) and cannot do O(1) sum (sum is not idempotent; decompose into O(log n) disjoint blocks or use prefix sums).',
    variations: ['O(1) Static RMQ (Range Min/Max Query)', 'O(1) Static LCA via Euler Tour + Sparse Table RMQ', 'Range GCD queries (binary search on range with fixed left endpoint for distinct GCD blocks)'],
    chapters: [C('Skiena', 'Ch. 15.3', 'Static RMQ preprocessing and O(1) overlapping queries')],
    recall: [
      Q('What mathematical property allows Sparse Table to answer range-min or range-GCD in O(1) using TWO overlapping blocks?', 'Idempotence: f(x, x) = x, so elements counted in both overlapping blocks do not change the answer.'),
      Q('Why does storing st[k][i] (power k first) run faster in practice than st[i][k]?', 'Querying row k accesses st[k][l] and st[k][r−2^k+1] inside the same contiguous cache-friendly row.'),
    ],
  },
  'sqrt-decomposition': {
    invariant: 'Array of length n is partitioned into ⌈n/B⌉ blocks of size B ≈ √n; each block caches its aggregate. Mo’s algorithm sorts offline queries by (L // B, R) so the active window [curL, curR] moves minimally.',
    proofSketch: 'Range queries touch at most 2 partial edge blocks (≤ 2B elements) plus ≤ n/B whole blocks; minimizing B + n/B gives B = √n. In Mo’s, within each L-block R sweeps monotonically (≤ n per block, √n blocks ⇒ n√n) while L jitters ≤ √n per query (q√n).',
    complexityDerivation: 'Sqrt decomposition: O(√n) per query and O(1) (or O(√n)) per update. Mo’s offline algorithm: O((n + q)√n) transitions (with Hilbert-curve or alternating-odd-R sorting cutting constant factors in half!).',
    tradeoffs: 'Slower asymptotically than O(log n) Segment Trees, yet solves problems Segment Trees CANNOT easily merge — like "number of distinct values in A[l..r]" or "frequency-squared sum" — in 25 lines of simple code.',
    variations: ['Mo’s Algorithm with odd/even block serpentine R sorting (halves R movement)', 'Heavy-Light / Degree-threshold √E trick (e.g., counting triangles in a graph in O(E√E))', 'Sqrt-batching rebuilds (buffer √n updates, rebuild static structure every √n ops)'],
    chapters: [C('Skiena', 'Ch. 15', 'Blocking and offline query reordering techniques')],
    recall: [
      Q('In Mo’s algorithm, why does reversing R’s sort order on odd L-blocks roughly cut runtime in half?', 'When L moves from block b to b+1, R is already near the right end, so sweeping R right-to-left avoids a wasted O(n) reset sweep back to 0.'),
      Q('What classic range query is trivial with Mo’s Algorithm in O((n+q)√n) but awkward with a standard Segment Tree?', 'Counting distinct elements (or ∑ freq[x]²) inside arbitrary subarrays [l, r], because distinct counts are not easily merged across halves.'),
    ],
  },
  'convex-hull': {
    invariant: 'Andrew’s Monotone Chain maintains lower and upper hulls whose consecutive edge vectors always turn strictly counter-clockwise (cross(O→A, O→B) > 0).',
    proofSketch: 'Sorting points by (x, y) guarantees x-monotonicity. Whenever adding point P makes a clockwise (or collinear) turn with the last two hull vertices, the middle vertex lies strictly inside triangle (prev, cur, P) and can never be an extreme hull vertex, so popping it is safe.',
    complexityDerivation: 'Sorting takes O(n log n); each point is pushed onto each hull once and popped at most once (amortized O(n) stack) ⇒ Θ(n log n) total time, O(n) space.',
    tradeoffs: 'Prefer Andrew’s Monotone Chain over Graham Scan — it sorts by simple (x, y) coordinates using exact integer cross products, avoiding fragile floating-point atan2 polar-angle sorting bugs!',
    variations: ['Rotating Calipers on the Convex Hull to find Diameter (farthest pair of points) in O(n)', 'Convex Hull Trick (CHT) for O(log n) DP optimization of linear functions y = m·x + b', 'Decide whether to keep or discard collinear boundary points (cross <= 0 vs cross < 0)'],
    chapters: [C('CLRS', 'Ch. 33.3', 'Cross-product orientation tests, Graham scan, and Jarvis march'), C('Skiena', 'Ch. 21.2', 'Convex hull degeneracy pitfalls and robustness')],
    recall: [
      Q('Why is Andrew’s Monotone Chain usually preferred over Graham Scan in production and contests?', 'It sorts purely by (x, y) and uses exact integer cross products, completely avoiding floating-point precision errors from polar angles (atan2).'),
      Q('What does a negative 2D cross product `(B − A) × (C − A) < 0` mean geometrically?', 'Going from A → B → C makes a clockwise (right) turn, meaning B lies inside the hull when building a counter-clockwise lower hull and must be popped.'),
    ],
  },
}

export function getTextbookDeepDive(id: string, category: AlgoCategory) {
  return {
    primer: CATEGORY_PRIMERS[category],
    deepDive: ALGO_DEEP_DIVES[id] ?? null,
  }
}
