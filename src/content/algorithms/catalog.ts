import type { AlgoCategory, AlgoMeta } from '../schema'

export const ALGO_CATEGORIES: { id: AlgoCategory; label: string; blurb: string }[] = [
  { id: 'searching', label: 'Searching and scanning', blurb: 'Linear-time patterns that solve a surprising share of problems: binary search, two pointers, windows and prefix sums.' },
  { id: 'sorting', label: 'Sorting', blurb: 'The first algorithms worth tracing by hand. They teach invariants, divide and conquer and stability.' },
  { id: 'linear', label: 'Linear structures', blurb: 'Arrays, lists, stacks, queues, hash tables and heaps: the containers every other algorithm is built from.' },
  { id: 'trees', label: 'Trees', blurb: 'Hierarchies, ordered sets and range-query structures.' },
  { id: 'graphs', label: 'Graphs', blurb: 'Traversal, shortest paths, spanning trees, components and flow.' },
  { id: 'dp', label: 'Dynamic programming', blurb: 'Define a state, find the transition, fill the table in the right order.' },
  { id: 'greedy', label: 'Greedy and backtracking', blurb: 'Commit to the locally best choice when you can prove it is safe; search everything with pruning when you cannot.' },
  { id: 'strings', label: 'Strings', blurb: 'Pattern matching in linear time, palindromes and suffix structures.' },
  { id: 'math', label: 'Number theory and math', blurb: 'GCD, primes, modular arithmetic and fast exponentiation.' },
  { id: 'advanced', label: 'Advanced techniques', blurb: 'Static range queries, square-root tricks and computational geometry.' },
]

const A = (id: string, name: string, category: AlgoCategory, level: AlgoMeta['level'], prereqs: string[] = []): AlgoMeta => ({ id, name, category, level, prereqs })

/** The atlas, in recommended learning order within each category. */
export const ALGORITHMS: AlgoMeta[] = [
  // searching
  A('linear-search', 'Linear search', 'searching', 'foundation'),
  A('binary-search', 'Binary search', 'searching', 'foundation', ['linear-search']),
  A('binary-search-answer', 'Binary search on the answer', 'searching', 'core', ['binary-search']),
  A('two-pointers', 'Two pointers', 'searching', 'foundation', ['linear-search']),
  A('sliding-window', 'Sliding window', 'searching', 'core', ['two-pointers']),
  A('prefix-sums', 'Prefix sums and difference arrays', 'searching', 'foundation'),
  A('ternary-search', 'Ternary search', 'searching', 'advanced', ['binary-search']),
  // sorting
  A('bubble-sort', 'Bubble sort', 'sorting', 'foundation'),
  A('selection-sort', 'Selection sort', 'sorting', 'foundation'),
  A('insertion-sort', 'Insertion sort', 'sorting', 'foundation'),
  A('merge-sort', 'Merge sort', 'sorting', 'core', ['insertion-sort']),
  A('quick-sort', 'Quicksort', 'sorting', 'core', ['insertion-sort']),
  A('heap-sort', 'Heapsort', 'sorting', 'core', ['binary-heap']),
  A('counting-sort', 'Counting sort', 'sorting', 'core'),
  A('radix-sort', 'Radix sort', 'sorting', 'advanced', ['counting-sort']),
  A('shell-sort', 'Shell sort', 'sorting', 'advanced', ['insertion-sort']),
  // linear structures
  A('dynamic-array', 'Dynamic array', 'linear', 'foundation'),
  A('linked-list', 'Linked list', 'linear', 'foundation'),
  A('stack', 'Stack', 'linear', 'foundation'),
  A('queue-deque', 'Queue and deque', 'linear', 'foundation'),
  A('hash-table', 'Hash table', 'linear', 'foundation', ['dynamic-array']),
  A('binary-heap', 'Binary heap', 'linear', 'core', ['dynamic-array']),
  A('monotonic-stack', 'Monotonic stack', 'linear', 'core', ['stack']),
  A('lru-cache', 'LRU cache', 'linear', 'core', ['hash-table', 'linked-list']),
  // trees
  A('tree-traversal', 'Tree traversals', 'trees', 'foundation', ['stack', 'queue-deque']),
  A('bst', 'Binary search tree', 'trees', 'core', ['tree-traversal']),
  A('avl-tree', 'AVL tree', 'trees', 'advanced', ['bst']),
  A('red-black-tree', 'Red-black tree', 'trees', 'advanced', ['bst']),
  A('trie', 'Trie', 'trees', 'core', ['tree-traversal']),
  A('union-find', 'Union-find (DSU)', 'trees', 'core'),
  A('fenwick-tree', 'Fenwick tree', 'trees', 'advanced', ['prefix-sums']),
  A('segment-tree', 'Segment tree', 'trees', 'advanced', ['prefix-sums', 'tree-traversal']),
  A('lca-binary-lifting', 'LCA with binary lifting', 'trees', 'advanced', ['tree-traversal']),
  // graphs
  A('bfs', 'Breadth-first search', 'graphs', 'foundation', ['queue-deque']),
  A('dfs', 'Depth-first search', 'graphs', 'foundation', ['stack']),
  A('bipartite-check', 'Bipartite check', 'graphs', 'core', ['bfs']),
  A('cycle-detection', 'Cycle detection', 'graphs', 'core', ['dfs']),
  A('topological-sort', 'Topological sort', 'graphs', 'core', ['dfs', 'bfs']),
  A('dijkstra', "Dijkstra's algorithm", 'graphs', 'core', ['bfs', 'binary-heap']),
  A('bellman-ford', 'Bellman-Ford', 'graphs', 'core', ['dijkstra']),
  A('floyd-warshall', 'Floyd-Warshall', 'graphs', 'core', ['dijkstra']),
  A('a-star', 'A* search', 'graphs', 'advanced', ['dijkstra']),
  A('kruskal', "Kruskal's MST", 'graphs', 'core', ['union-find']),
  A('prim', "Prim's MST", 'graphs', 'core', ['binary-heap']),
  A('scc', 'Strongly connected components', 'graphs', 'advanced', ['dfs']),
  A('bridges-articulation', 'Bridges and articulation points', 'graphs', 'advanced', ['dfs']),
  A('max-flow', 'Maximum flow (Edmonds-Karp)', 'graphs', 'expert', ['bfs']),
  // dynamic programming
  A('fibonacci-dp', 'Memoisation and tabulation', 'dp', 'foundation'),
  A('kadane', "Kadane's maximum subarray", 'dp', 'foundation', ['fibonacci-dp']),
  A('coin-change', 'Coin change', 'dp', 'core', ['fibonacci-dp']),
  A('knapsack-01', '0/1 knapsack', 'dp', 'core', ['coin-change']),
  A('lis', 'Longest increasing subsequence', 'dp', 'core', ['fibonacci-dp', 'binary-search']),
  A('lcs', 'Longest common subsequence', 'dp', 'core', ['fibonacci-dp']),
  A('edit-distance', 'Edit distance', 'dp', 'core', ['lcs']),
  A('matrix-chain', 'Interval DP (matrix chain)', 'dp', 'advanced', ['lcs']),
  A('bitmask-dp', 'Bitmask DP (travelling salesman)', 'dp', 'advanced', ['knapsack-01']),
  A('tree-dp', 'DP on trees', 'dp', 'advanced', ['dfs']),
  A('digit-dp', 'Digit DP', 'dp', 'expert', ['bitmask-dp']),
  // greedy and backtracking
  A('interval-scheduling', 'Interval scheduling', 'greedy', 'foundation'),
  A('huffman-coding', 'Huffman coding', 'greedy', 'core', ['binary-heap']),
  A('subsets-permutations', 'Subsets and permutations', 'greedy', 'foundation'),
  A('n-queens', 'N-queens', 'greedy', 'core', ['subsets-permutations']),
  A('sudoku-solver', 'Sudoku solver', 'greedy', 'advanced', ['n-queens']),
  // strings
  A('rabin-karp', 'Rabin-Karp', 'strings', 'core', ['hash-table']),
  A('kmp', 'Knuth-Morris-Pratt', 'strings', 'core'),
  A('z-function', 'Z-function', 'strings', 'advanced', ['kmp']),
  A('manacher', "Manacher's algorithm", 'strings', 'advanced', ['z-function']),
  A('aho-corasick', 'Aho-Corasick', 'strings', 'expert', ['trie', 'kmp']),
  A('suffix-array', 'Suffix array and LCP', 'strings', 'expert', ['radix-sort']),
  // math
  A('gcd', 'Euclidean GCD', 'math', 'foundation'),
  A('sieve', 'Sieve of Eratosthenes', 'math', 'foundation'),
  A('fast-power', 'Fast exponentiation', 'math', 'core'),
  A('modular-inverse', 'Modular inverse', 'math', 'advanced', ['gcd', 'fast-power']),
  A('matrix-exponentiation', 'Matrix exponentiation', 'math', 'advanced', ['fast-power']),
  // advanced
  A('sparse-table', 'Sparse table', 'advanced', 'advanced', ['prefix-sums']),
  A('sqrt-decomposition', "Square-root decomposition and Mo's", 'advanced', 'expert', ['prefix-sums']),
  A('convex-hull', 'Convex hull', 'advanced', 'advanced', ['merge-sort']),
]

/** Where a beginner should start: the first ten in order. */
export const START_ROUTE = ['linear-search', 'binary-search', 'two-pointers', 'prefix-sums', 'insertion-sort', 'merge-sort', 'stack', 'hash-table', 'bfs', 'fibonacci-dp']

export const ALGO_LANGS: { id: import('../schema').AlgoLang; label: string; shiki: string }[] = [
  { id: 'python', label: 'Python', shiki: 'python' },
  { id: 'cpp', label: 'C++', shiki: 'cpp' },
  { id: 'java', label: 'Java', shiki: 'java' },
  { id: 'javascript', label: 'JavaScript', shiki: 'javascript' },
  { id: 'go', label: 'Go', shiki: 'go' },
  { id: 'rust', label: 'Rust', shiki: 'rust' },
]

/** Progress key for 'I have learned this algorithm'. */
export const algoKey = (id: string) => `algo:${id}`
