# Report: tracer-r2

## What was built

Implemented all 17 assigned algorithm animation tracers in `src/features/algorithms/tracers/`, each running the real algorithm on a small, telling input and recording frames in the 12–32 frame sweet spot:

| ID | Frames | Highlights |
|---|---|---|
| `bellman-ford` | 30 | 6-node planar digraph with two negative edges (`B→A = -3`, `D→C = -1`), showing multi-pass relaxation and early termination on pass 3 (no negative cycle). |
| `floyd-warshall` | 18 | 4-node digraph with negative edge `D→B = -1`, pairing the graph side-by-side with the 4×4 `dist[i][j]` DP grid and dependency arrows. |
| `a-star` | 15 | 7-node weighted graph with admissible, consistent heuristic `h(n)` showing `g+h=f` badges, pruning of wrong-direction node `W`, and relaxing `D` and `G` after reaching `G` suboptimally first. |
| `kruskal` | 17 | 6-node, 9-edge planar weighted graph with sorted edge array, DSU root badges/array, cycle rejections (`A–B`, `B–D`), and early stop at `V − 1` edges (total weight 14). |
| `prim` | 17 | Same 6-node weighted graph from `A` for direct comparison with Kruskal, demonstrating two key-decrease parent switches (`B`: 4→1, `F`: 7→3) to reach the same weight 14. |
| `scc` | 17 | Tarjan's single-pass DFS on a 7-node digraph with 3 SCCs (`{G}`, `{D,E,F}`, `{A,B,C}`), showing `disc/low` badges, stack pops, and an ignored cross-edge (`B→D`) to an already-popped component. |
| `bridges-articulation` | 17 | Tarjan's DFS on a 7-node undirected graph contrasting `low[v] > disc[u]` (bridges `C–D`, `D–G`) against `low[v] >= disc[u]` (articulation point `D` even on cycle edge `D–E`). |
| `max-flow` | 12 | Edmonds-Karp on a 6-node flow network (`S→T`, max flow 5) featuring a BFS augmenting path that uses a backward residual edge (`D→A`) to cancel and reroute flow from `A→D` into `A→C`. |
| `fibonacci-dp` | 18 | Top-down memoisation of `fib(6)` with a live `treeLayout` call tree and `memo[0..6]` array highlighting cache hits (`fib(2)`, `fib(3)`, `fib(4)`). |
| `kadane` | 18 | Classic 9-element array `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` with live subarray range highlight showing restarts, bridging `-1`, and final best `[4, -1, 2, 1]` = 6. |
| `coin-change` | 15 | Coins `[1, 3, 4]` for target `6` where greedy (`4+1+1`) fails, plus `pick[]` walk-back recovering `3 + 3` = 2 coins. |
| `knapsack-01` | 30 | 4 items and capacity `W = 7` (`5×8` DP grid with dependency arrows and item walk-back), where optimal `{B, C}` = 9 beats greedy-by-ratio `{D, A}` = 8. |
| `lis` | 20 | `O(n log n)` patience sorting (`tails` + `prev[]`) on `[5, 8, 3, 4, 7, 5, 6, 2, 9]`, showing how late `2` updates `tails` while `prev[]` still recovers the true LIS `[3, 4, 5, 6, 9]`. |
| `edit-distance` | 27 | `TRACE` → `RATES` (`6×6` DP grid with arrows and walk-back), exercising match, delete (`T`), replace (`C→T`), and insert (`S`) for distance 3. |
| `huffman-coding` | 18 | 6 symbols (`A:20..F:2`), showing the forest merging bottom-up from the min-heap into a prefix-free binary tree and assigning 1-bit to 4-bit codes (97 vs 132 fixed bits). |
| `subsets-permutations` | 31 | Backtracking over `[A, B, C]` with a 15-node `treeLayout` include/exclude decision tree, `path` array, and `out` array collecting all `2³ = 8` subsets. |
| `n-queens` | 32 | 4-Queens on a 4×4 grid showing attacked squares (`·`), conflict pruning (`×` + attacking queen), deep backtracking out of column 0, and the valid placement `(0,1), (1,3), (2,0), (3,2)`. |

## Skipped

None. All 17 assigned IDs were missing and have been created.

## Verification & known issues

- `npx tsx scripts/check-tracers.ts <all 17 ids>`: all 17 pass (`✓`).
- `npx tsc --noEmit -p tsconfig.app.json`: 0 errors.
- `npx oxlint <all 17 files>`: 0 errors, 0 warnings.
- No contract limitations encountered; `trace.ts` and existing examples were not modified.
