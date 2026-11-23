import type { Track } from '../schema'

export const dsaTrack: Track = {
  id: 'dsa',
  title: 'Data structures, algorithms & competitive programming',
  summary:
    'Build algorithmic fluency from Big-O and sliding windows through graphs, dynamic programming, segment trees, string automata, and contest execution.',
  visual: 'sorting',
  stages: [
    {
      level: 'foundation',
      title: 'Complexity, arrays, hashing, and linear patterns',
      goal: 'Read problem constraints to pick the right complexity class and solve linear-time array, string, stack, and binary-search problems cleanly.',
      checkpoint:
        'Solve six timed problems covering 2D prefix sums, sliding windows, monotonic stacks, and binary search on answer without peeking at editorials, verifying each with edge-case tests.',
      lessons: [
        {
          id: 'complexity-and-constraints',
          title: 'Asymptotic complexity and constraint reading',
          summary:
            'Big-O notation measures how runtime and memory scale with input size N, letting you reject brute-force plans before writing a single line of code. In C++ on standard judges (~10^8 simple operations per second), N ≤ 20 hints at O(2^N), N ≤ 500 fits O(N^3), N ≤ 5000 fits O(N^2), and N ≤ 2×10^5 requires O(N log N) or O(N). A frequent mistake is ignoring constant factors—such as allocating nested vectors inside an inner loop or using 32-bit int when intermediate products exceed 2×10^9.',
          topics: [
            'Big-O, Big-Theta, and Big-Omega growth classes',
            'Amortized analysis (dynamic array doubling, stack operations)',
            'Mapping judge constraints (N, time limit, 256MB RAM) to target algorithms',
            'Integer overflow traps (32-bit int vs 64-bit long long)',
            'Cache locality: flat arrays vs pointer-chasing structures',
          ],
          snippet: {
            lang: 'cpp',
            code: `#include <bits/stdc++.h>
using namespace std;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  long long sum = 0; // Always use 64-bit for sums of 10^9 values
  for (int i = 0, x; i < n; ++i) { cin >> x; sum += x; }
  cout << sum << '\\n';
}`,
            caption: 'Fast C++ competitive template avoiding sync overhead and 32-bit overflow',
          },
          practice:
            'Take ten Codeforces Div. 2 A–D problem statements, ignore the story, and predict the tightest required time and memory complexity solely from the constraint bounds.',
        },
        {
          id: 'arrays-prefix-sums-and-diff',
          title: 'Arrays, prefix sums, and difference arrays',
          summary:
            'Precomputing cumulative sums turns repeated O(N) range-sum queries into O(1) lookups using P[r+1] - P[l], and the same idea extends to 2D grids via inclusion-exclusion. Difference arrays are the dual technique: adding +v at index l and -v at r+1 performs offline range additions in O(1), recovered by one final prefix sweep. Off-by-one indexing bugs vanish when you allocate 1-indexed prefix arrays of size N+1 with P[0] = 0.',
          topics: [
            '1-indexed prefix sums (P[0] = 0) and range sum queries',
            '2D prefix sums and inclusion-exclusion rectangle queries',
            'Difference arrays and sweep-line event counting',
            'Coordinate compression with sort + unique + lower_bound',
            'In-place array partitioning and cyclic rotations',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Offline range add [l, r] += val in O(1), recover in O(n)
vector<long long> diff(n + 2, 0);
auto add_range = [&](int l, int r, long long val) {
  diff[l] += val;
  diff[r + 1] -= val;
};
vector<long long> arr(n + 1, 0);
for (int i = 1; i <= n; ++i) arr[i] = arr[i - 1] + diff[i];`,
            caption: '1-indexed difference array for offline range updates',
          },
          practice:
            'Implement a 2D prefix-sum matrix supporting Q = 2×10^5 submatrix sum queries on a 1000×1000 grid, and verify edge cases on single-cell and border rectangles.',
        },
        {
          id: 'hashing-and-frequency-tables',
          title: 'Hashing, frequency maps, and anti-hash safety',
          summary:
            'Hash tables provide expected O(1) membership and frequency counting, turning O(N^2) pair-matching and subarray-sum searches into O(N) single-pass solutions. Storing prefix-sum counts in a hash map lets you count subarrays summing to K even when negative numbers break sliding windows. On adversarial judges like Codeforces, GCC’s default std::unordered_map uses an identity integer hash that attackers can force into O(N^2) collisions—always attach a randomized splitmix64 custom hash or use std::map / sorted vectors when O(N log N) suffices.',
          topics: [
            'Chaining vs open addressing and load factor resizing',
            'Prefix-sum + hash map for counting subarrays with target sum K',
            'Anagrams, canonical keys, and fixed 26-letter frequency arrays',
            'Codeforces anti-hash blowups on std::unordered_map',
            'Custom splitmix64 hash functor seeded with steady_clock',
          ],
          snippet: {
            lang: 'cpp',
            code: `struct CustomHash {
  static uint64_t splitmix64(uint64_t x) {
    x += 0x9e3779b97f4a7c15;
    x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9;
    x = (x ^ (x >> 27)) * 0x94d049bb133111eb;
    return x ^ (x >> 31);
  }
  size_t operator()(uint64_t x) const {
    static const uint64_t FIXED = chrono::steady_clock::now().time_since_epoch().count();
    return splitmix64(x + FIXED);
  }
};`,
            caption: 'Collision-resistant custom hash for C++ unordered_map on adversarial tests',
          },
          practice:
            'Count the number of subarrays in an array of positive and negative integers whose sum is divisible by M, handling negative modulo values properly via ((rem % M) + M) % M.',
        },
        {
          id: 'two-pointers-and-sliding-window',
          title: 'Two pointers and sliding windows',
          summary:
            'When a condition is monotonic as a window grows or shrinks, two pointers traverse the array in O(N) total steps because each index only moves forward. Opposite-end pointers solve sorted pair-sum and container problems, while a variable-length sliding window finds shortest or longest valid subarrays (such as at most K distinct elements). The classic pitfall is applying a sliding window to arrays with negative numbers, where shrinking the left boundary no longer guarantees the sum decreases.',
          topics: [
            'Opposite-direction two pointers on sorted arrays (2Sum, 3Sum)',
            'Variable-length sliding window: expand right, repair invariant from left',
            'Counting subarrays with at-most-K vs exact-K distinct values',
            'Fixed-width sliding window updates in O(1) per shift',
            'Proving monotonicity before choosing two pointers',
          ],
          snippet: {
            lang: 'python',
            code: `def longest_at_most_k_distinct(s: str, k: int) -> int:
    freq: dict[str, int] = {}
    left = best = 0
    for right, ch in enumerate(s):
        freq[ch] = freq.get(ch, 0) + 1
        while len(freq) > k:
            out = s[left]
            freq[out] -= 1
            if freq[out] == 0:
                del freq[out]
            left += 1
        best = max(best, right - left + 1)
    return best`,
            caption: 'O(N) sliding window maintaining at most k distinct characters',
          },
          practice:
            'Solve "Subarrays with Exactly K Distinct Integers" by writing an O(N) helper at_most(k) and computing at_most(k) - at_most(k - 1), then verify against an O(N^2) brute force on 1,000 random tests.',
        },
        {
          id: 'binary-search-on-answer',
          title: 'Binary search and monotonic predicates',
          summary:
            'Binary search is far broader than finding a value in a sorted array: any time a yes/no feasibility check transitions once from false to true (or true to false), you can bisect the answer space in O(log(Range) × check). This solves "minimize the maximum" and "maximize the minimum" allocation problems cleanly. Off-by-one infinite loops happen when mixing inclusive and exclusive bounds—pick one invariant (such as [lo, hi) or tracking an explicit ans variable) and test boundary answers lo and hi.',
          topics: [
            'std::lower_bound, std::upper_bound, and Python bisect_left/bisect_right',
            'Binary search on answer space (aggressive cows, painter partition)',
            'Preventing midpoint overflow with lo + (hi - lo) / 2',
            'Real-valued binary search with fixed 80–100 iterations instead of eps loops',
            'Ternary search on unimodal functions',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Find smallest x in [lo, hi] such that ok(x) is true
long long lo = 0, hi = 1e14, ans = hi;
while (lo <= hi) {
  long long mid = lo + (hi - lo) / 2;
  if (ok(mid)) {
    ans = mid;
    hi = mid - 1;
  } else {
    lo = mid + 1;
  }
}`,
            caption: 'Overflow-safe inclusive binary search on a monotonic predicate',
          },
          practice:
            'Given N jobs with durations and K workers, use binary search on the maximum load per worker to find the minimum possible makespan in O(N log(sum)).',
        },
        {
          id: 'stacks-queues-and-monotonic',
          title: 'Stacks, queues, and monotonic structures',
          summary:
            'Stacks and queues model nested structure and FIFO buffering, but their algorithmic superpower is maintaining a monotonic invariant. A monotonic stack finds the nearest smaller or larger element for every index in O(N) total time—powering largest rectangle in a histogram and subarray minimum sums—because each element is pushed and popped at most once. A monotonic deque slides a window of size K while exposing the window minimum or maximum in O(1) amortized time.',
          topics: [
            'Parenthesis matching, expression evaluation, and undo stacks',
            'Monotonic stack for Next Greater Element and histogram max area',
            'Contribution technique: counting subarrays where a[i] is the minimum',
            'Monotonic deque for O(N) sliding window minimum/maximum',
            'Circular buffers and two-stack queue with aggregate queries',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Sliding window maximum of size k in O(n)
deque<int> dq; // Stores indices with decreasing values
vector<int> out;
for (int i = 0; i < (int)a.size(); ++i) {
  while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
  dq.push_back(i);
  if (dq.front() <= i - k) dq.pop_front();
  if (i >= k - 1) out.push_back(a[dq.front()]);
}`,
            caption: 'Monotonic deque computing every K-window maximum in O(N)',
          },
          practice:
            'Compute the sum of (max - min) over all subarrays of an array of length 2×10^5 in O(N) using two monotonic stacks and carefully handling duplicate values with strict vs non-strict inequalities.',
        },
      ],
    },
    {
      level: 'core',
      title: 'Heaps, trees, tries, and classical graphs',
      goal: 'Model hierarchical and relational problems with priority queues, trees, tries, DSU, shortest paths, and SCCs.',
      checkpoint:
        'Implement Dijkstra, Kruskal MST with DSU, Tarjan SCC, and binary-lifting LCA from scratch without library templates, and pass benchmark problems on CSES.',
      lessons: [
        {
          id: 'heaps-and-priority-queues',
          title: 'Binary heaps and priority queue idioms',
          summary:
            'A binary heap maintains the minimum or maximum element at the root with O(log N) insertions and deletions inside a cache-friendly contiguous array. Beyond Dijkstra and Huffman coding, priority queues drive k-way merges, scheduling simulations, and two-heap running medians. Because standard heaps do not support arbitrary-element deletion in O(log N), use lazy deletion (store stale markers in a second heap or frequency map and pop them only when they reach the top).',
          topics: [
            'Array heap indexing (2i+1, 2i+2) and O(N) Floyd heapify',
            'C++ std::priority_queue (max-heap default) vs min-heap comparator',
            'Python heapq min-heap and negating keys for max-heaps',
            'Lazy deletion pattern and indexed priority queues',
            'Dual-heap streaming median maintenance',
          ],
          snippet: {
            lang: 'python',
            code: `import heapq

def k_way_merge(lists: list[list[int]]) -> list[int]:
    heap = [(arr[0], i, 0) for i, arr in enumerate(lists) if arr]
    heapq.heapify(heap)
    merged = []
    while heap:
        val, li, idx = heapq.heappop(heap)
        merged.append(val)
        if idx + 1 < len(lists[li]):
            heapq.heappush(heap, (lists[li][idx + 1], li, idx + 1))
    return merged`,
            caption: 'Merging K sorted streams in O(N log K) using a min-heap',
          },
          practice:
            'Implement a streaming median structure that accepts 10^5 insertions and median queries in O(N log N) using a max-heap for the lower half and a min-heap for the upper half.',
        },
        {
          id: 'trees-bst-and-lca',
          title: 'Trees, balanced BSTs, and binary lifting LCA',
          summary:
            'Trees are connected acyclic graphs with N nodes and N-1 edges, giving a unique simple path between any two vertices. Mastering tree diameter (two BFS/DFS sweeps), subtree sizes, and Lowest Common Ancestor (LCA) via binary lifting unlocks distance queries and path aggregates in O(log N) per query. For ordered dynamic sets, std::set and std::multiset give O(log N) predecessor/successor queries—just remember std::multiset::erase(val) removes ALL copies, whereas erase(it) removes only one.',
          topics: [
            'Tree traversals, subtree sizes, depth, and two-pass tree diameter',
            'Binary lifting jump table up[v][k] for O(log N) k-th ancestor and LCA',
            'BST invariants, red-black / AVL balance intuition, and std::set iterators',
            'GNU PBDS tree (order_of_key, find_by_order) for k-th smallest queries',
            'Multiset erase(val) vs erase(find(val)) trap',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Binary lifting LCA query after O(N log N) preprocessing
int lca(int u, int v) {
  if (depth[u] < depth[v]) swap(u, v);
  int diff = depth[u] - depth[v];
  for (int k = 0; k < LOG; ++k)
    if ((diff >> k) & 1) u = up[u][k];
  if (u == v) return u;
  for (int k = LOG - 1; k >= 0; --k)
    if (up[u][k] != up[v][k]) { u = up[u][k]; v = up[v][k]; }
  return up[u][0];
}`,
            caption: 'O(log N) Lowest Common Ancestor via binary lifting',
          },
          practice:
            'Preprocess a rooted tree of 2×10^5 nodes with binary lifting and answer Q = 2×10^5 queries asking for the distance between u and v using depth[u] + depth[v] - 2*depth[lca(u, v)].',
        },
        {
          id: 'tries-and-bitwise-tries',
          title: 'Prefix tries and binary XOR tries',
          summary:
            'A trie stores strings character-by-character so shared prefixes collapse onto the same path, answering prefix lookups in O(|S|) independent of dictionary size. Storing 30-bit integers MSB-first in a binary trie lets you find the element maximizing (x XOR y) in O(30) time by greedily taking the opposite bit branch whenever it exists. Avoid heap-allocating thousands of pointer-based Node* objects in timed contests; allocate nodes in a flat vector<array<int, 26>> pool for speed and zero leaks.',
          topics: [
            'Flat-array trie pool vs pointer-based nodes',
            'Prefix counting, autocomplete, and dictionary word search',
            'Binary trie (MSB-first) for maximum XOR pair and subarray XOR queries',
            'Supporting insertion and deletion with subtree passage counts',
            'Memory sizing: max_total_chars × alphabet_size',
          ],
          snippet: {
            lang: 'cpp',
            code: `struct BinTrie {
  vector<array<int, 2>> ch = {{-1, -1}};
  void insert(int x) {
    int u = 0;
    for (int b = 29; b >= 0; --b) {
      int bit = (x >> b) & 1;
      if (ch[u][bit] == -1) { ch[u][bit] = ch.size(); ch.push_back({-1, -1}); }
      u = ch[u][bit];
    }
  }
  int max_xor(int x) const {
    int u = 0, ans = 0;
    for (int b = 29; b >= 0; --b) {
      int bit = (x >> b) & 1;
      if (ch[u][bit ^ 1] != -1) { ans |= (1 << b); u = ch[u][bit ^ 1]; }
      else u = ch[u][bit];
    }
    return ans;
  }
};`,
            caption: 'Flat-pool binary trie answering maximum XOR queries in O(30)',
          },
          practice:
            'Use a binary trie over prefix XORs to find the maximum XOR value of any contiguous subarray in an array of 10^5 non-negative integers.',
        },
        {
          id: 'graph-bfs-and-dfs',
          title: 'Graph representations, BFS, 0-1 BFS, and DFS',
          summary:
            'Graphs encode networks, state transitions, and 2D grids; use adjacency lists for sparse graphs (O(V + E)) and adjacency matrices only when V ≤ 500 or edges are dense. Breadth-First Search finds shortest paths in unweighted graphs (and 0-1 BFS with a deque handles edge weights in {0, 1} in O(V + E)), while Depth-First Search reveals connected components, bipartiteness, bridges, and directed cycles via 3-color state tracking. Always mark BFS vertices visited when pushing to the queue—not when popping—or duplicate pushes explode memory and time.',
          topics: [
            'Adjacency list, adjacency matrix, and implicit 2D grid graphs',
            'BFS shortest path, multi-source BFS, and parent path reconstruction',
            '0-1 BFS using a deque (push_front for 0-weight, push_back for 1-weight)',
            'DFS 3-color cycle detection (unvisited/visiting/done) in directed graphs',
            'Bipartite 2-coloring and Tarjan bridges / articulation points',
          ],
          snippet: {
            lang: 'cpp',
            code: `// 0-1 BFS on graph with edge weights in {0, 1}
vector<int> dist(n, 1e9);
deque<int> dq;
dist[src] = 0;
dq.push_front(src);
while (!dq.empty()) {
  int u = dq.front(); dq.pop_front();
  for (auto [v, w] : adj[u]) {
    if (dist[u] + w < dist[v]) {
      dist[v] = dist[u] + w;
      w == 0 ? dq.push_front(v) : dq.push_back(v);
    }
  }
}`,
            caption: 'O(V + E) shortest paths on {0, 1}-weighted graphs via 0-1 BFS',
          },
          practice:
            'Solve a grid-maze problem where moving along open cells costs 0 and breaking a wall costs 1 using 0-1 BFS, then verify your shortest path matches Dijkstra.',
        },
        {
          id: 'shortest-paths-dijkstra-bellman-floyd',
          title: 'Shortest paths: Dijkstra, Bellman-Ford, and Floyd-Warshall',
          summary:
            'Weighted shortest-path algorithms trade generality for speed. Dijkstra runs in O((V + E) log V) with a min-heap for non-negative edge weights, Bellman-Ford runs in O(VE) and detects negative-weight cycles, and Floyd-Warshall computes all-pairs shortest paths in O(V^3) with a 4-line loop. Never run Dijkstra when negative edges exist (it can settle a vertex permanently too early), and in Floyd-Warshall always place the intermediate vertex k as the outermost loop.',
          topics: [
            'Dijkstra with min-heap and stale-entry check (if d > dist[u] continue)',
            'State-space Dijkstra (e.g., shortest path with at most K coupon discounts)',
            'Bellman-Ford V-1 relaxation rounds and N-th round negative-cycle check',
            'Floyd-Warshall DP (k-outermost loop) and transitive closure',
            'Handling INF addition overflow safely in relaxation steps',
          ],
          snippet: {
            lang: 'cpp',
            code: `using P = pair<long long, int>;
vector<long long> dist(n, 4e18);
priority_queue<P, vector<P>, greater<P>> pq;
dist[src] = 0; pq.push({0, src});
while (!pq.empty()) {
  auto [d, u] = pq.top(); pq.pop();
  if (d > dist[u]) continue; // Skip stale heap entries
  for (auto [v, w] : adj[u]) {
    if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
  }
}`,
            caption: 'Standard O((V + E) log V) Dijkstra with stale-entry skipping',
          },
          practice:
            'Solve CSES "Flight Discount" by running Dijkstra on a 2-layer state graph (u, discount_used ∈ {0, 1}) and compare with running forward + reverse Dijkstra from source and destination.',
        },
        {
          id: 'dsu-mst-toposort-scc',
          title: 'DSU, MST, topological sort, and SCC',
          summary:
            'Connectivity and ordering structures turn messy graphs into clean trees or DAGs. Disjoint Set Union (DSU) with path compression and union-by-size answers dynamic connectivity in nearly O(1) (O(α(N))) and powers Kruskal’s Minimum Spanning Tree, while Kahn’s in-degree queue computes topological orders and detects cycles in DAGs. Strongly Connected Components (Tarjan or Kosaraju in O(V + E)) collapse any directed graph into a condensation DAG where DP becomes straightforward—just remember to deduplicate parallel edges between components.',
          topics: [
            'DSU with path compression and union by size/rank',
            'Kruskal’s MST (sort edges + DSU) and Prim’s MST (dense graphs)',
            'Kahn’s BFS topological sort and lexicographically smallest topo order',
            'Kosaraju (two DFS passes) and Tarjan (low-link stack) SCC algorithms',
            'Condensation DAG construction and 2-SAT implication graphs',
          ],
          snippet: {
            lang: 'cpp',
            code: `struct DSU {
  vector<int> p, sz;
  DSU(int n) : p(n), sz(n, 1) { iota(p.begin(), p.end(), 0); }
  int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
  bool unite(int a, int b) {
    a = find(a); b = find(b);
    if (a == b) return false;
    if (sz[a] < sz[b]) swap(a, b);
    p[b] = a; sz[a] += sz[b];
    return true;
  }
};`,
            caption: 'Compact DSU with path compression and union by size',
          },
          practice:
            'Implement Kosaraju’s or Tarjan’s SCC algorithm to collapse a directed graph of 10^5 weighted nodes into a condensation DAG, then run topological DP to find the maximum total coin sum along any path.',
        },
      ],
    },
    {
      level: 'advanced',
      title: 'Dynamic programming, greedy, and backtracking',
      goal: 'Formulate non-obvious DP states across sequences, intervals, trees, bitmasks, and digits, and prove greedy or pruned-search solutions.',
      checkpoint:
        'Design and pass one problem from each category—0/1 knapsack with reconstruction, interval DP, tree rerooting DP, bitmask TSP, digit DP, and exchange-argument greedy—analyzing state size and transitions.',
      lessons: [
        {
          id: 'dp-foundations-1d-2d',
          title: 'DP state design, 1D/2D tables, and reconstruction',
          summary:
            'Dynamic programming eliminates exponential recomputation whenever a problem breaks into overlapping subproblems with optimal substructure. Every DP solution has four pillars: a crisp state definition, base cases, transition recurrence, and evaluation order (top-down memoization or bottom-up tabulation). Beginners struggle not with coding the loops, but with choosing a minimal state—always ask what minimum summary of past decisions affects future legality and cost, and keep parent pointers when you must reconstruct the actual solution.',
          topics: [
            'Top-down memoization vs bottom-up tabulation and recursion depth limits',
            '1D linear DP (climbing stairs, house robber, LIS in O(N log N))',
            '2D grid and sequence DP (edit distance, LCS, path counting)',
            'Space optimization with rolling arrays (2 rows or 1 reverse-iterated row)',
            'Reconstructing optimal paths/choices from DP transitions',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Longest Increasing Subsequence in O(N log N) via patience sorting
vector<int> tails;
for (int x : a) {
  auto it = lower_bound(tails.begin(), tails.end(), x); // upper_bound for non-decreasing
  if (it == tails.end()) tails.push_back(x);
  else *it = x;
}
int lis_len = tails.size();`,
            caption: 'O(N log N) Longest Increasing Subsequence with lower_bound',
          },
          practice:
            'Compute both the length and the actual sequence of a Longest Common Subsequence for two strings of length 2000, then optimize a 2D path-sum DP to O(M) memory.',
        },
        {
          id: 'knapsack-and-subset-dp',
          title: 'Knapsack variants and bitset / meet-in-the-middle speedups',
          summary:
            'Knapsack DP models resource-constrained selection: iterating capacity backward ensures each item is used at most once (0/1 knapsack), while iterating forward allows unlimited copies (unbounded knapsack). When items have a count limit C, binary splitting (1, 2, 4, …) reduces bounded knapsack to O(NW log C). For pure boolean subset-sum problems, std::bitset shifts cut runtime by 64x, and when weights are huge (10^9) but N ≤ 40, meet-in-the-middle splits the array into two halves of size 20.',
          topics: [
            '0/1 knapsack backward loop vs unbounded knapsack forward loop',
            'Bounded knapsack via binary splitting into power-of-two bundles',
            'Swapping DP value and dimension when weights are 10^9 but total value is small',
            'std::bitset<MAXW> subset-sum acceleration (dp |= dp << w)',
            'Meet-in-the-middle for N ≤ 40 subset sum with sorting/two pointers',
          ],
          snippet: {
            lang: 'cpp',
            code: `// 0/1 knapsack in O(N * W) time and O(W) memory
vector<long long> dp(W + 1, 0);
for (auto [weight, value] : items) {
  for (int w = W; w >= weight; --w) { // Backward prevents reusing same item
    dp[w] = max(dp[w], dp[w - weight] + value);
  }
}`,
            caption: 'Space-optimized 0/1 knapsack iterating capacity in reverse',
          },
          practice:
            'Solve AtCoder Educational DP Contest "Knapsack 2" (W ≤ 10^9, N ≤ 100, v_i ≤ 1000) by flipping the DP state to minimum weight needed to achieve exact value V.',
        },
        {
          id: 'interval-and-tree-dp',
          title: 'Interval DP and DP on trees',
          summary:
            'Interval DP computes answers for contiguous subarrays [l, r] in increasing order of length, testing every split point k in [l, r) for problems like optimal polygon triangulation, matrix chain multiplication, and Burst Balloons. Tree DP roots a tree arbitrarily and aggregates children’s results post-order (e.g., maximum independent set or tree matching). When you need the answer as if EVERY node were the root, rerooting DP runs a second top-down DFS pass to push parent contributions down in O(N) total time instead of O(N^2).',
          topics: [
            'Interval DP loop order: length len = 2..N, then l, then split k',
            'Thinking in reverse: "which element is removed LAST?" in Burst Balloons',
            'Post-order subtree DP (dp[u][0/1] for include/exclude)',
            'Tree knapsack O(N^2) amortized bound when capping by subtree sizes',
            'Rerooting DP (all-roots tree distances and subtree aggregates in O(N))',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Maximum weight independent set on a tree
void dfs(int u, int p) {
  dp[u][0] = 0;
  dp[u][1] = weight[u];
  for (int v : adj[u]) {
    if (v == p) continue;
    dfs(v, u);
    dp[u][0] += max(dp[v][0], dp[v][1]);
    dp[u][1] += dp[v][0];
  }
}`,
            caption: 'Post-order tree DP choosing whether to include each vertex',
          },
          practice:
            'Implement rerooting DP to compute, for every vertex v in a tree of 2×10^5 nodes, the sum of distances from v to all other nodes in O(N) time.',
        },
        {
          id: 'bitmask-and-digit-dp',
          title: 'Bitmask DP and digit DP',
          summary:
            'When N ≤ 20, an integer bitmask encodes any subset of visited cities or assigned workers as a single array index, turning O(N!) permutations into O(2^N × N^2) Traveling Salesperson or matching DP—and iterating submasks via sub = (sub - 1) & mask covers all subset partitions in O(3^N). Digit DP counts numbers in [L, R] satisfying digit constraints (such as no adjacent equal digits or digit sum divisible by D) by building the number left-to-right while tracking a tight-bound flag and leading-zero flag. Forgetting the leading-zero state causes subtle off-by-one errors whenever 0 behaves differently from interior zeros.',
          topics: [
            'Bitwise idioms: test, set, clear, __builtin_popcount, lowest set bit',
            'Bitmask DP for Hamiltonian paths, TSP, and SOS (Sum over Subsets)',
            'Submask enumeration loop in O(3^N) total operations',
            'Digit DP state: (pos, tight, started, problem_specific_state)',
            'Computing range [L, R] as solve(R) - solve(L - 1)',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Iterate all non-empty submasks of every mask in O(3^n) total
for (int mask = 1; mask < (1 << n); ++mask) {
  for (int sub = mask; sub > 0; sub = (sub - 1) & mask) {
    int rest = mask ^ sub;
    dp[mask] = min(dp[mask], dp[rest] + cost[sub]);
  }
}`,
            caption: 'O(3^N) submask enumeration for subset-partition bitmask DP',
          },
          practice:
            'Solve CSES "Counting Numbers" using digit DP to count integers in [a, b] (up to 10^18) with no two adjacent equal digits, carefully handling a = 0 and leading zeros.',
        },
        {
          id: 'greedy-and-exchange-arguments',
          title: 'Greedy algorithms and exchange proofs',
          summary:
            'Greedy algorithms make the locally best choice at each step, running fast and cleanly when they work—and failing catastrophically when they don’t. Before trusting a greedy heuristic in a contest, prove it with an exchange argument: show that swapping any two adjacent choices in an optimal solution toward your greedy order never worsens the objective. When a local choice might later turn out suboptimal, "regret greedy" keeps chosen items in a priority queue so you can undo the worst past pick if a better opportunity arrives.',
          topics: [
            'Activity selection (sort by earliest finish time) and interval covering',
            'Exchange argument proofs (e.g., minimizing weighted completion time)',
            'Huffman optimal prefix codes via min-heap merging',
            'Regret greedy (priority queue rollback when exceeding budget/deadline)',
            'Testing greedy conjectures against small brute-force stress tests',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Maximize number of jobs completed by deadlines using regret greedy
sort(jobs.begin(), jobs.end()); // Sorted by (deadline, duration)
priority_queue<int> picked;
long long elapsed = 0;
for (auto [deadline, dur] : jobs) {
  elapsed += dur;
  picked.push(dur);
  if (elapsed > deadline) { elapsed -= picked.top(); picked.pop(); }
}`,
            caption: 'Regret greedy dropping the longest chosen job when a deadline slips',
          },
          practice:
            'Prove via an exchange argument why sorting tasks by (duration / weight) minimizes weighted completion time, then write a stress test comparing your greedy schedule against all permutations for N ≤ 8.',
        },
        {
          id: 'backtracking-and-pruning',
          title: 'Backtracking, constraint propagation, and pruning',
          summary:
            'When a problem is NP-hard (Sudoku, N-Queens, exact cover, combinatorial puzzles) and no polynomial DP exists, recursive backtracking explores the decision tree while undoing state changes on return. Raw backtracking visits billions of dead ends, so practical solvers combine fast bitmask feasibility checks, Most-Constrained-Variable ordering (MRV), symmetry breaking, and lower-bound pruning (branch-and-bound). Always restore every modified state cleanly on backtrack—leaking a single bit or array mutation corrupts sibling branches silently.',
          topics: [
            'Decision-tree recursion: choose, recurse, unchoose (undo)',
            'Bitmask constraint tracking (columns/diagonals in N-Queens, rows/boxes in Sudoku)',
            'Minimum Remaining Values (MRV) heuristic and forward checking',
            'Symmetry breaking and duplicate-element skipping in permutation generation',
            'Branch-and-bound pruning and IDA* iterative deepening',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Fast bitmask N-Queens solver counting valid placements
int solve(int row, int cols, int d1, int d2, int full) {
  if (cols == full) return 1;
  int ans = 0, avail = full & ~(cols | d1 | d2);
  while (avail) {
    int bit = avail & -avail; // Lowest set free column bit
    avail -= bit;
    ans += solve(row + 1, cols | bit, (d1 | bit) << 1, (d2 | bit) >> 1, full);
  }
  return ans;
}`,
            caption: 'Bitmask N-Queens solver using lowest-set-bit isolation',
          },
          practice:
            'Build a Sudoku solver using 9-bit row/col/box masks and Minimum Remaining Values cell selection; benchmark it on hard 17-clue puzzles to confirm sub-millisecond solving.',
        },
      ],
    },
    {
      level: 'expert',
      title: 'Range structures, strings, number theory, and contest craft',
      goal: 'Wield Fenwick/segment trees, linear-time string algorithms, modular number theory, and stress-testing workflows under contest conditions.',
      checkpoint:
        'Build a personal tested algorithm notebook containing lazy segment tree, KMP/Z, double rolling hash, suffix array + LCP, modular combinatorics, and a bash stress-tester, and compete in two virtual Codeforces or AtCoder rounds.',
      lessons: [
        {
          id: 'fenwick-and-segment-trees',
          title: 'Fenwick trees and lazy segment trees',
          summary:
            'Point-update / range-query problems appear in nearly every Div. 1/2 contest. A Fenwick tree (Binary Indexed Tree) uses 10 lines of bitwise index jumps (i += i & -i) to maintain prefix sums and count inversions in O(log N) with tiny constants, whereas a Segment Tree handles any associative monoid (min, max, GCD, matrix product) and extends via lazy propagation to range updates in O(log N). The most common lazy segment tree bugs are forgetting to push lazy tags before descending to children and composing two pending updates in the wrong order.',
          topics: [
            'Fenwick tree (BIT) 1-indexed point add, prefix sum, and binary lifting walk',
            'Iterative bottom-up segment tree (2N memory) vs recursive 4N segment tree',
            'Lazy propagation: tag composition, push-down, and range add + range sum/min',
            'Segment tree binary search (first index ≥ X in O(log N))',
            'Coordinate compression + Fenwick tree for inversion counting',
          ],
          snippet: {
            lang: 'cpp',
            code: `struct BIT {
  int n;
  vector<long long> t;
  BIT(int n) : n(n), t(n + 1, 0) {}
  void add(int i, long long delta) {
    for (; i <= n; i += i & -i) t[i] += delta;
  }
  long long sum(int i) const {
    long long s = 0;
    for (; i > 0; i -= i & -i) s += t[i];
    return s;
  }
};`,
            caption: '1-indexed Fenwick tree (Binary Indexed Tree) for O(log N) prefix sums',
          },
          practice:
            'Implement a recursive Segment Tree with lazy propagation supporting range-assign, range-add, and range-sum queries on 2×10^5 elements, and stress-test it against a naive O(N) array.',
        },
        {
          id: 'sparse-table-euler-and-sqrt',
          title: 'Sparse tables, Euler tours, and square-root decomposition',
          summary:
            'When an array is static and the operation is idempotent (min, max, GCD, bitwise OR), a Sparse Table precomputes power-of-two blocks in O(N log N) and answers queries in true O(1) time. Flattening a tree with an Euler tour (tin[u]..tout[u]) turns subtree updates and queries into contiguous array ranges solvable by a Fenwick or Segment Tree. For complex offline queries without easy merging (like distinct values in [l, r]), Mo’s algorithm sorts queries into √N blocks to achieve O((N + Q)√N).',
          topics: [
            'Sparse Table O(N log N) build and O(1) overlapping RMQ queries',
            'Euler tour subtree flattening (tin[u], tout[u]) for tree-to-array reduction',
            'Heavy-Light Decomposition (HLD) intuition for path queries on trees',
            'Square-root block decomposition and lazy block tags',
            'Mo’s algorithm query sorting (Hilbert/odd-even snake order)',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Euler tour flattening: subtree of u maps to [tin[u], tout[u]]
int timer = 0;
void dfs_euler(int u, int p) {
  tin[u] = ++timer;
  for (int v : adj[u]) if (v != p) dfs_euler(v, u);
  tout[u] = timer;
}`,
            caption: 'Euler tour timestamps mapping every subtree to a contiguous array range',
          },
          practice:
            'Combine an Euler tour with a Fenwick tree to support point value updates on tree nodes and O(log N) subtree-sum queries on 2×10^5 vertices.',
        },
        {
          id: 'kmp-z-and-rolling-hash',
          title: 'String algorithms: KMP, Z-function, and double rolling hash',
          summary:
            'Naive substring matching degrades to O(NM) on repetitive strings like "aaaa…ab". Both KMP’s prefix function π[i] (longest proper prefix also a suffix) and the Z-function z[i] (longest common prefix of s and s[i..]) find all occurrences, periods, and borders in strict O(N + M) linear time. Polynomial rolling hashes compare any two substrings in O(1) after O(N) preprocessing—always use TWO independent large prime moduli (or random bases) so adversarial birthday-paradox tests cannot force a hash collision.',
          topics: [
            'KMP prefix function (π array) and string period / border analysis',
            'Z-algorithm linear-time computation and pattern matching via P + "#" + T',
            'Polynomial rolling hash with prefix powers and O(1) substring extraction',
            'Double-modulus hashing and randomized bases to defeat anti-hash hacks',
            'Manacher’s algorithm for all palindromic radii in O(N)',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Z-function in O(N): z[i] = LCP(s[0..], s[i..])
vector<int> z_func(const string &s) {
  int n = s.size();
  vector<int> z(n, 0);
  for (int i = 1, l = 0, r = 0; i < n; ++i) {
    if (i <= r) z[i] = min(r - i + 1, z[i - l]);
    while (i + z[i] < n && s[z[i]] == s[i + z[i]]) ++z[i];
    if (i + z[i] - 1 > r) { l = i; r = i + z[i] - 1; }
  }
  return z;
}`,
            caption: 'Linear-time Z-function computation in 10 lines of C++',
          },
          practice:
            'Find all occurrences of a pattern in a text using the Z-function, then implement a double-modulus rolling hash to find the longest substring appearing at least twice via binary search on length.',
        },
        {
          id: 'suffix-arrays-and-aho-corasick',
          title: 'Suffix arrays, LCP, and Aho-Corasick',
          summary:
            'A Suffix Array sorts all N suffixes of a string in O(N log N) using prefix-doubling radix sort, letting you search arbitrary patterns by binary search and—paired with Kasai’s O(N) Longest Common Prefix (LCP) array—count distinct substrings or find the longest common substring of multiple texts. When you must simultaneously match thousands of dictionary patterns against one streaming text, Aho-Corasick augments a trie with KMP-style failure links built by BFS to scan the text in O(|Text| + matches).',
          topics: [
            'Suffix array construction via O(N log N) cyclic-shift prefix doubling',
            'Kasai’s O(N) LCP array construction between adjacent sorted suffixes',
            'Distinct substrings formula: N*(N+1)/2 - sum(LCP)',
            'LCP of arbitrary suffixes via Sparse Table RMQ over the LCP array',
            'Aho-Corasick trie automaton with BFS failure links and dictionary links',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Kasai's O(N) LCP array from string s and suffix array sa
vector<int> build_lcp(const string &s, const vector<int> &sa) {
  int n = s.size();
  vector<int> rnk(n), lcp(max(0, n - 1));
  for (int i = 0; i < n; ++i) rnk[sa[i]] = i;
  for (int i = 0, k = 0; i < n; ++i) {
    if (rnk[i] == n - 1) { k = 0; continue; }
    int j = sa[rnk[i] + 1];
    while (i + k < n && j + k < n && s[i + k] == s[j + k]) ++k;
    lcp[rnk[i]] = k;
    if (k) --k;
  }
  return lcp;
}`,
            caption: 'Kasai’s O(N) Longest Common Prefix array builder',
          },
          practice:
            'Build a Suffix Array + Kasai LCP array for a string of length 10^5 and compute both the total number of distinct substrings and the lexicographically k-th distinct substring.',
        },
        {
          id: 'number-theory-and-combinatorics',
          title: 'Number theory, modular arithmetic, and combinatorics',
          summary:
            'Competitive math relies on fast modular arithmetic: binary exponentiation computes a^b mod M in O(log b), Fermat’s Little Theorem gives modular inverses mod prime P as a^(P-2) mod P, and precomputed factorial + inverse-factorial tables answer nCr mod P queries in O(1). For factorization across many queries up to 10^7, a Sieve of Eratosthenes storing each number’s Smallest Prime Factor (SPF) factors any X in O(log X). Always guard against negative remainders after subtraction with ((a - b) % MOD + MOD) % MOD and cast operands to 64-bit before multiplying.',
          topics: [
            'Sieve of Eratosthenes O(N log log N) and Smallest Prime Factor (SPF) factorization',
            'Euclidean GCD, Extended Euclidean algorithm, and linear Diophantine equations',
            'Binary exponentiation and Fermat / extended-GCD modular inverses',
            'Precomputed factorials for O(1) nCr mod 10^9+7, stars and bars, inclusion-exclusion',
            'Euler’s totient function φ(n) and Chinese Remainder Theorem (CRT)',
          ],
          snippet: {
            lang: 'cpp',
            code: `constexpr long long MOD = 1'000'000'007;
long long mod_pow(long long base, long long exp) {
  long long res = 1;
  base %= MOD;
  while (exp > 0) {
    if (exp & 1) res = (res * base) % MOD;
    base = (base * base) % MOD;
    exp >>= 1;
  }
  return res;
}
long long mod_inv(long long a) { return mod_pow(a, MOD - 2); } // Prime MOD`,
            caption: 'Iterative binary exponentiation and prime modular inverse',
          },
          practice:
            'Precompute factorials up to 10^6 modulo 10^9+7 and solve an inclusion-exclusion derangement or grid-paths-with-obstacles problem in O(K^2 + N).',
        },
        {
          id: 'contest-strategy-and-stress-testing',
          title: 'Contest strategy and automated stress testing',
          summary:
            'Strong algorithmic knowledge still drops rating without disciplined contest execution on Codeforces, AtCoder, and ICPC. Spend the first minutes reading cleanly, check corner cases (N=1, all equal, already sorted, max 10^9 overflow) before submitting, and never stare blindly at a Wrong Answer for 30 minutes when a 15-line brute-force generator can hand you a minimal 4-element counterexample in two seconds. After every contest, upsolve at least one problem just above your comfort zone—upsolving is where real rating growth happens.',
          topics: [
            'Pacing and penalty mechanics in Codeforces, AtCoder, and ICPC team contests',
            'Writing random small-case generators (mt19937) and brute-force oracles',
            'Automated bash diff loop to isolate minimal failing counterexamples',
            'Compiling locally with -Wall -Wextra -fsanitize=address,undefined',
            'Upsolving discipline and maintaining a concise bug-pattern journal',
          ],
          snippet: {
            lang: 'bash',
            code: `g++ -O2 -std=c++20 -fsanitize=address,undefined sol.cpp -o sol
g++ -O2 -std=c++20 brute.cpp -o brute
g++ -O2 -std=c++20 gen.cpp -o gen
for ((i=1; i<=1000; i++)); do
  ./gen $i > in.txt
  diff -u <(./brute < in.txt) <(./sol < in.txt) || { echo "Fail on seed $i"; break; }
done`,
            caption: 'Automated stress-testing loop with ASan/UBSan to catch WA and UB',
          },
          practice:
            'Take a problem where you previously got Wrong Answer, write a small random test generator and brute-force oracle, and run the bash stress-testing loop until it surfaces a counterexample.',
        },
      ],
    },
  ],
  cheatsheet: [
    { task: 'N ≤ 10–12', command: 'O(N!) permutations / backtracking' },
    { task: 'N ≤ 20–22', command: 'O(2^N * N) bitmask DP' },
    { task: 'N ≤ 40', command: 'O(2^(N/2)) meet-in-the-middle' },
    { task: 'N ≤ 500', command: 'O(N^3) Floyd-Warshall / interval DP' },
    { task: 'N ≤ 5,000', command: 'O(N^2) 2D DP / pairs' },
    { task: 'N ≤ 200,000', command: 'O(N log N) sorting, segment tree, Dijkstra, binary search' },
    { task: 'N ≤ 2,000,000', command: 'O(N) two pointers, monotonic stack, KMP/Z, linear sieve' },
    { task: 'N ≤ 10^18', command: 'O(log N) binary search, matrix exponentiation, number theory' },
    { task: 'Compile C++ with sanitizers', command: 'g++ -std=c++20 -O2 -Wall -Wextra -fsanitize=address,undefined main.cpp -o main' },
    { task: 'Fast C++ I/O', command: 'ios::sync_with_stdio(false); cin.tie(nullptr);' },
    { task: 'Lowest set bit (BIT)', command: 'lsb = i & -i' },
    { task: 'Count set bits', command: '__builtin_popcount(x)  /  __builtin_popcountll(x)' },
  ],
  projects: [
    {
      id: 'dsa-sorting-benchmark-tui',
      title: 'Terminal Sorting & Complexity Profiler',
      level: 'foundation',
      pitch:
        'Build a CLI tool that runs insertion sort, mergesort, quicksort (median-of-three vs naive pivot), heapsort, and radix sort across random, sorted, reverse, and nearly-sorted inputs. Measuring real comparisons, swaps, and wall-clock time turns abstract Big-O curves into visceral intuition.',
      skills: ['divide and conquer', 'pivot selection', 'radix sort', 'empirical benchmarking'],
      milestones: [
        'Implement five sorting algorithms plus a validator checking sorted order and multiset preservation.',
        'Generate adversarial datasets (sorted, all-equal, organ-pipe, random) from N=10^2 to N=10^6.',
        'Output a Markdown/terminal table comparing operations, runtime, and worst-case quicksort blowups.',
      ],
      stretch: 'Implement Introsort (quicksort switching to heapsort on deep recursion and insertion sort on tiny partitions).',
    },
    {
      id: 'dsa-expression-evaluator',
      title: 'Shunting-Yard Math Expression & Unit Calculator',
      level: 'foundation',
      pitch:
        'Parse and evaluate arbitrary arithmetic expressions with operator precedence, right-associative exponentiation, unary minus, parentheses, and user variables using explicit stacks. It solidifies stack machines and lexical scanning without relying on eval().',
      skills: ['shunting-yard algorithm', 'stacks', 'tokenization', 'error reporting'],
      milestones: [
        'Tokenize numbers, identifiers, functions, and operators while distinguishing unary from binary minus.',
        'Convert infix tokens to Reverse Polish Notation (RPN) using Dijkstra’s shunting-yard stack.',
        'Evaluate RPN with variable bindings and pinpoint syntax errors like mismatched parentheses.',
      ],
      stretch: 'Support user-defined functions and symbolic differentiation on the resulting expression tree.',
    },
    {
      id: 'dsa-lru-lfu-cache',
      title: 'O(1) LRU and LFU Cache Engine',
      level: 'foundation',
      pitch:
        'Implement both Least Recently Used (LRU) and Least Frequently Used (LFU) caches with strict O(1) get and put operations using hash maps wired to intrusive doubly linked lists. This is one of the highest-signal data-structure designs in both interviews and real storage engines.',
      skills: ['hash maps', 'doubly linked lists', 'O(1) eviction', 'stress testing'],
      milestones: [
        'Build an O(1) LRU cache with sentinel head/tail nodes to eliminate null-pointer edge cases.',
        'Extend to an O(1) LFU cache maintaining frequency buckets and minimum-frequency tracking.',
        'Write a randomized differential test comparing 100,000 operations against a simple O(N) reference cache.',
      ],
      stretch: 'Add TTL expiration using a timing wheel or min-heap alongside eviction policies.',
    },
    {
      id: 'dsa-autocomplete-trie',
      title: 'Sub-Millisecond Autocomplete & Fuzzy Spellchecker',
      level: 'core',
      pitch:
        'Index a 100,000-word dictionary in a compact prefix trie ranked by word frequency and combine it with Levenshtein edit-distance DP to suggest top-K completions and typo corrections in under a millisecond. You will compare memory overhead between raw tries and compressed radix trees.',
      skills: ['prefix tries', 'min-heaps', 'edit distance DP', 'memory profiling'],
      milestones: [
        'Load a frequency-weighted word list into a flat-pool trie and return top-10 prefix matches.',
        'Add typo-tolerant search within edit distance ≤ 2 using a DP row carried along trie DFS.',
        'Measure memory consumption and query latency across 10,000 random prefix queries.',
      ],
      stretch: 'Compress single-child chains into a Patricia/radix tree and compare RAM savings.',
    },
    {
      id: 'dsa-road-network-router',
      title: 'OpenStreetMap Shortest-Path & A* Routing Engine',
      level: 'core',
      pitch:
        'Load a real city road graph (tens of thousands of intersections) and compute fastest routes with Dijkstra, bidirectional Dijkstra, and haversine-heuristic A*. Watching A* expand 10x fewer nodes than plain Dijkstra makes heuristic admissibility concrete.',
      skills: ['Dijkstra', 'A* search', 'bidirectional search', 'graph parsing'],
      milestones: [
        'Parse an OSM/DIMACS graph file into a compact CSR (Compressed Sparse Row) adjacency array.',
        'Implement Dijkstra and A* with great-circle distance heuristic and verify identical shortest distances.',
        'Benchmark explored node counts and query times across 200 random city-wide origin-destination pairs.',
      ],
      stretch: 'Implement Contraction Hierarchies preprocessing to drop routing latency below 1 millisecond.',
    },
    {
      id: 'dsa-git-style-diff',
      title: 'Myers O(ND) File Diff & Patch Utility',
      level: 'core',
      pitch:
        'Build a real line-by-line diff tool comparable to diff -u by evolving from classic O(NM) Longest Common Subsequence DP to Eugene Myers’ O((N+M)D) edit-graph shortest-path algorithm. You will see why real version-control systems avoid quadratic DP tables on large source files.',
      skills: ['LCS DP', 'Myers diff algorithm', 'path reconstruction', 'CLI tooling'],
      milestones: [
        'Implement standard LCS DP with backtracking to emit unified diff hunks for small files.',
        'Implement Myers’ greedy forward edit-graph search to run fast when two large files differ in few lines.',
        'Write a patch applier and verify round-trip identity (apply(A, diff(A, B)) == B) across random edits.',
      ],
      stretch: 'Add Hirschberg’s divide-and-conquer linear-space optimization so huge files never blow RAM.',
    },
    {
      id: 'dsa-huffman-lz77-compressor',
      title: 'Huffman + LZ77 File Compressor & Decompressor',
      level: 'core',
      pitch:
        'Combine greedy Huffman prefix coding with a sliding-window LZ77 match finder to compress and losslessly decompress arbitrary binary and text files. It unites priority queues, bit-level I/O, and hash-chain window indexing.',
      skills: ['Huffman coding', 'sliding window hashing', 'bitstream I/O', 'prefix trees'],
      milestones: [
        'Build canonical Huffman encoding/decoding with a clean bit-writer and bit-reader.',
        'Add an LZ77 sliding-window matcher using 3-byte hash chains to emit (distance, length) backreferences.',
        'Verify byte-for-byte lossless round-tripping on text, source code, and random binary files, logging compression ratios.',
      ],
      stretch: 'Compare your compression ratio and speed against gzip on the Silesia or Canterbury corpus.',
    },
    {
      id: 'dsa-2sat-sudoku-solver',
      title: '2-SAT Implication Solver & Bitmask Constraint Engine',
      level: 'advanced',
      pitch:
        'Solve general 2-CNF Boolean satisfiability formulas in strict O(V + E) linear time using Tarjan’s Strongly Connected Components on an implication graph, alongside a bitmask backtracking engine for general scheduling puzzles. You will learn how graph theory reduces seemingly combinatorial logic constraints to linear time.',
      skills: ['Tarjan SCC', '2-SAT modeling', 'topological ordering', 'bitmask backtracking'],
      milestones: [
        'Construct the 2N-vertex implication graph for arbitrary 2-CNF clauses (a OR b <=> !a -> b, !b -> a).',
        'Run Tarjan SCC to detect unsatisfiability (x and !x in the same component) and extract a valid truth assignment.',
        'Encode a real constraint problem (such as two-color circuit layout or exam slot assignment) into 2-SAT and verify output.',
      ],
      stretch: 'Build a mini CDCL (Conflict-Driven Clause Learning) DPLL solver for 3-SAT in DIMACS CNF format.',
    },
    {
      id: 'dsa-game-ai-minimax',
      title: 'Bitboard Connect-4 / Chess Engine with Alpha-Beta & Zobrist Hashing',
      level: 'advanced',
      pitch:
        'Write a tactical board-game AI using 64-bit bitboards, negamax search with alpha-beta pruning, iterative deepening, and a Zobrist-hashed transposition table. Move ordering and transposition caching demonstrate how exponential search trees shrink by orders of magnitude.',
      skills: ['bitboards', 'alpha-beta pruning', 'Zobrist hashing', 'iterative deepening'],
      milestones: [
        'Represent the board in 64-bit bitboards with O(1) win detection via bit-shifts.',
        'Implement negamax + alpha-beta pruning + center-first move ordering and benchmark nodes/second.',
        'Add a Zobrist-hashed transposition table to solve standard 7x6 Connect-4 openings cleanly.',
      ],
      stretch: 'Add a perft (performance test) move-generator validator and a UCI/CLI match harness against random/heuristic bots.',
    },
    {
      id: 'dsa-range-query-library',
      title: 'Persistent & Lazy Segment Tree Benchmark Suite',
      level: 'advanced',
      pitch:
        'Implement a clean, reusable C++ library containing Fenwick trees, iterative segment trees, lazy propagation segment trees, Sparse Tables, and persistent segment trees (answering k-th smallest in a subarray [l, r] in O(log N)). Validate every structure with randomized property-based stress tests.',
      skills: ['lazy segment trees', 'persistent data structures', 'Sparse Tables', 'property testing'],
      milestones: [
        'Implement generic monoid + lazy-tag Segment Tree and verify against brute force over 50,000 random operations.',
        'Build a persistent segment tree supporting historical version queries and static range k-th order statistics.',
        'Benchmark build time, query latency, and memory usage across Fenwick, Sparse Table, and Segment Tree.',
      ],
      stretch: 'Add Heavy-Light Decomposition (HLD) on top of your segment tree to support arbitrary tree path updates and queries.',
    },
    {
      id: 'dsa-fulltext-suffix-index',
      title: 'Full-Text Substring Search Engine with Suffix Array & Aho-Corasick',
      level: 'expert',
      pitch:
        'Index multi-megabyte corpora (such as Wikipedia dumps or genomes) using a Suffix Array paired with Kasai’s LCP array for instant arbitrary substring counts. Combine it with an Aho-Corasick automaton to scan streaming text against 10,000 keywords in a single linear pass.',
      skills: ['Suffix Arrays', 'Kasai LCP', 'Aho-Corasick automaton', 'memory layout'],
      milestones: [
        'Implement O(N log N) Suffix Array + Kasai LCP construction and verify on a 5MB text file.',
        'Support O(M log N) binary-search substring lookup with LCP acceleration and snippet highlighting.',
        'Build an Aho-Corasick multi-pattern scanner and benchmark throughput in MB/s against regex matching.',
      ],
      stretch: 'Implement the FM-Index (Burrows-Wheeler Transform + wavelet tree) to shrink index size below the original text.',
    },
    {
      id: 'dsa-cp-stress-harness',
      title: 'Competitive Programming Stress-Testing & Contest Harness',
      level: 'expert',
      pitch:
        'Build a personal Linux/CLI contest workstation that compiles C++ with ASan/UBSan and generates structured random trees, DAGs, connected graphs, and edge-case arrays. It runs parallel differential tests against brute-force oracles and shrinks failing inputs down to minimal counterexamples automatically.',
      skills: ['graph/tree generators', 'differential testing', 'delta debugging', 'sanitizers'],
      milestones: [
        'Write reusable random generators for Prufer-code trees, simple connected graphs, DAGs, and palindromic strings.',
        'Build a runner that executes solution vs brute force with memory/time limits and stops on first mismatch or sanitizer fault.',
        'Implement automated counterexample shrinking (binary-searching smaller N) to turn a 200-node failure into a 5-node repro.',
      ],
      stretch: 'Add interactive-problem judge piping (two-way FIFOs) to test interactive Codeforces problems locally.',
    },
  ],
  books: [
    {
      title: 'Competitive Programmer’s Handbook',
      kind: 'book',
      author: 'Antti Laaksonen',
      free: true,
      url: 'https://cses.fi/book/book.pdf',
      note: 'Concise, crystal-clear modern bridge from basic C++ to segment trees, flows, and string algorithms.',
    },
    {
      title: 'Competitive Programming 4 (Books 1 & 2)',
      kind: 'book',
      author: 'Steven Halim, Felix Halim & Suhendry Effendy',
      note: 'Encyclopedic ICPC/IOI training manual packed with problem classifications, pitfalls, and real UVa/Kattis exercises.',
    },
    {
      title: 'Introduction to Algorithms (CLRS, 4th Edition)',
      kind: 'book',
      author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest & Clifford Stein',
      note: 'The gold-standard reference for formal correctness proofs, amortized analysis, and graph/flow theory.',
    },
    {
      title: 'The Algorithm Design Manual (3rd Edition)',
      kind: 'book',
      author: 'Steven S. Skiena',
      note: 'Practical algorithm selection guide with war stories and a catalog mapping real problems to known algorithms.',
    },
    {
      title: 'Algorithms (4th Edition)',
      kind: 'book',
      author: 'Robert Sedgewick & Kevin Wayne',
      note: 'Visual, implementation-focused explanations of sorting, balanced search trees, graphs, and string search.',
    },
  ],
  resources: [
    {
      title: 'CP-Algorithms (e-maxx English)',
      kind: 'docs',
      url: 'https://cp-algorithms.com/',
      free: true,
      note: 'Deep, proof-backed explanations and C++ implementations of nearly every competitive programming algorithm.',
    },
    {
      title: 'USACO Guide',
      kind: 'course',
      url: 'https://usaco.guide/',
      free: true,
      note: 'Structured Bronze-to-Platinum curriculum with curated problems, editorial notes, and C++/Python implementations.',
    },
    {
      title: 'CSES Problem Set',
      kind: 'practice',
      url: 'https://cses.fi/problemset/',
      free: true,
      note: '300 clean, canonical problems covering DP, graphs, range queries, trees, strings, and math without fluff.',
    },
    {
      title: 'Codeforces',
      kind: 'practice',
      url: 'https://codeforces.com/',
      free: true,
      note: 'Regular timed rated rounds, hacking phase, virtual contests, and community editorials.',
    },
    {
      title: 'AtCoder (ABC / ARC / Educational DP Contest)',
      kind: 'practice',
      url: 'https://atcoder.jp/',
      free: true,
      note: 'Crisp, mathematically clean weekly contests and the famous 26-problem Educational DP Contest.',
    },
    {
      title: 'KACTL (KTH Algorithm Competition Template Library)',
      kind: 'docs',
      url: 'https://github.com/kth-competitive-programming/kactl',
      free: true,
      note: 'Battle-tested, ultra-compact ICPC reference implementations for advanced data structures, geometry, and flows.',
    },
  ],
}
