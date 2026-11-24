# Report: `tracer-r1`

## What was built

Implemented 17 pure algorithm animation tracers under `src/features/algorithms/tracers/`, each running the real algorithm on a small, instructive input and recording frames per `src/features/algorithms/trace.ts`:

| ID | Frames | Visual representation & scenario |
| --- | ---: | --- |
| `dynamic-array` | 20 | Buffer arrays (`buf`, `next` during resize) + `ops`; cap 2 → 4 → 8 doubling copies, O(1) `get[2]`, and `pop` |
| `linked-list` | 16 | Directed chain graph + `ops`; `pushFront`, `pushBack`, `insertAfter` (safe pointer-rewiring order), `find`, and `delete` |
| `stack` | 14 | Capacity-6 backing `stack` array + `ops` + `popped` output; LIFO pushes, `peek`, and pops |
| `queue-deque` | 14 | Capacity-6 circular `ring` buffer (`head`/`tail` wrapping mod 6) + logical `deque` + `ops`; `pushFront`/`pushBack`/`popFront`/`popBack` |
| `hash-table` | 21 | 5-bucket separate-chaining `grid` (`h(k) = k mod 5`) + `ops`; collisions, chain hit, miss, and deletion |
| `binary-heap` | 29 | Synchronized `treeLayout` graph + backing `heap` array (stable item `ids` so swaps slide in both views); 6 pushes with sift-up + 2 `popMin` with sift-down |
| `monotonic-stack` | 30 | Next Greater Element on 7 bars (`a`) + decreasing index `stack` + `next` result array |
| `lru-cache` | 14 | Capacity-3 MRU→LRU recency graph (stable keys) + `map` array + `ops`; puts, hit promotion, LRU eviction, miss, in-place update |
| `tree-traversal` | 25 | 7-node binary tree (`treeLayout`) + `pre`, `in`, `post` output arrays running all three recursive orders on the same tree |
| `bst` | 32 | `treeLayout` graph + `ops`; 7 inserts, hit (`15`), miss (`18`), and two-child deletion (`10` replaced by inorder successor `12`) |
| `avl-tree` | 34 | `treeLayout` graph with balance-factor `badges` + `insert` queue; `[10, 20, 30, 5, 2, 15]` triggering RR left rotation, LL right rotation, and LR double rotation |
| `lca-binary-lifting` | 22 | 10-node rooted tree (`treeLayout`, depth badges) + `up[v][k]` sparse-table `grid` with dependency arrows; table fill and `LCA(9, 8)` with depth equalization + multi-step joint jump |
| `dfs` | 22 | 8-node planar undirected graph with `tin/tout` badges + call `stack` + `order`; tree edges, back-edge skipping, and backtracking |
| `bipartite-check` | 17 | 7-node planar graph using `nodeKind` (`'red' | 'black'`) + `queue` + `color` array; verifies an even 4-cycle before catching an odd 3-cycle conflict (`B–D–E`) |
| `cycle-detection` | 14 | 7-node directed graph with 3-state DFS (`new`/`path`/`done`) + active `path` + `state` array; ignores cross edge to finished node (`D → C`), catches back edge (`F → D`) |
| `topological-sort` | 17 | 7-node left-to-right DAG with live indegree badges + `indeg`, `queue`, `order` arrays (Kahn’s algorithm) |
| `dijkstra` | 24 | 7-node planar positive-weight graph + `dist` + `pq` arrays; four distance-improving relaxations, stale priority-queue entry skip, and final shortest-path tree |

## Verification

- `npx tsx scripts/check-tracers.ts <all 17 ids>`: 17/17 `✓` (frame counts 14–34, all within the 12–80 sweet spot).
- `npx tsc --noEmit -p tsconfig.app.json`: passed with 0 errors.
- `npx oxlint <all 17 tracer files>`: passed with 0 errors and 0 warnings.

## Skipped / known issues

- None skipped; all 17 assigned IDs were created.
- No contract limitations encountered; `trace.ts` and `nodeKind` expressed all 17 algorithms cleanly.
