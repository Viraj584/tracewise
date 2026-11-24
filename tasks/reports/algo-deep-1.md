# Task Report: `algo-deep-1`

## What was built

Rewrote all 15 assigned algorithm atlas write-ups in place under `src/content/algorithms/` to match the `binary-search.json` quality bar and the Deepening Pass requirements in `tasks/algos-brief.md`:

1. **`aho-corasick.json`** — Upgraded from binary-only count to full 26-letter lowercase ASCII `AhoCorasick` automaton with completed DFA transitions and compressed dictionary/output links (`dict_link`) counting overlapping matches across 6 patterns (`he`, `she`, `his`, `hers`, `sh`, `ash`) in `"ushershishershash"`.
2. **`bfs.json`** — Upgraded to textbook BFS computing both shortest distances and predecessor (`parent`) pointers plus `reconstruct_path` on an 8-vertex undirected graph with multiple routes and an isolated vertex.
3. **`bipartite-check.json`** — Upgraded to return the full 2-colouring (or conflict) across disconnected components, tested on a bipartite 2-component graph (4-cycle + edge) and a non-bipartite 2-component graph (edge + odd 5-cycle).
4. **`bitmask-dp.json`** — Upgraded Held-Karp TSP to a 5-city asymmetric cost matrix (where greedy nearest-neighbour fails) with `parent[mask][u]` tour reconstruction printing optimal cost (`22`) and tour (`0 2 4 3 1 0`).
5. **`coin-change.json`** — Upgraded to bottom-up minimum coin change with `first[a]` reconstruction of chosen coins on 5 denominations (`[1, 5, 6, 9, 12]`) exercising greedy-breaking targets (`11`, `15`) and an unreachable target (`[3, 5, 7]`, `4`).
6. **`convex-hull.json`** — Upgraded Andrew's Monotone Chain example to 10 points with negative coordinates, interior points, collinear boundary points, and a duplicate, with notes on strict (`<= 0`) vs collinear-retaining (`< 0`) turn tests.
7. **`counting-sort.json`** — Upgraded from frequency-only scalar reconstruction to textbook **stable** counting sort with negative-key offset, cumulative prefix sums, and right-to-left placement over 8 `(key, label)` records proving stability visually.
8. **`cycle-detection.json`** — Upgraded 3-colour DFS to reconstruct and print the actual closed cycle via `parent` pointers, tested on both a 6-vertex diamond DAG (`False`) and a 6-vertex graph with a diamond plus a 3-cycle (`True 3 4 5 3`).
9. **`dfs.json`** — Upgraded to full multi-component DFS computing connected component count, preorder traversal, and entry/exit timestamps (`tin`, `tout`) on a 7-vertex, 2-component graph with a cycle and diamond.
10. **`digit-dp.json`** — Upgraded to textbook top-down memoized Digit DP solving inclusive range queries `[L, R]` (`F(R) - F(L - 1)`) for integers with no adjacent equal digits (handling `tight` and leading-zero state `prev == 10`) up to `10^12`.
11. **`dijkstra.json`** — Replaced the `O(V^2)` matrix scan with textbook sparse binary-heap Dijkstra (`heapq`, `priority_queue`, `PriorityQueue`, custom `MinHeap` in JS, `container/heap`, `BinaryHeap<Reverse<...>>`) with lazy stale-entry skipping and shortest-path reconstruction on a 7-vertex graph featuring multiple relaxations, a 0-weight edge, and an unreachable vertex.
12. **`dynamic-array.json`** — Upgraded to a complete `DynamicArray` with `push` (2× growth), `pop` (0.5× shrink at ≤25% occupancy to prevent boundary thrashing), `get`, and `set` with bounds checks, tested across 9 pushes and 5 pops.
13. **`edit-distance.json`** — Upgraded to full 2D Levenshtein DP with deterministic traceback reconstructing the optimal edit script (`sub`/`del`/`ins`) on `"kitten" -> "sitting"`, plus `"intention" -> "execution"` and `"algorithm" -> "altruistic"`.
14. **`fast-power.json`** — Upgraded to iterative bitwise binary exponentiation (`exp & 1`, `exp >>= 1`) exercising small powers, `2^(10^18) mod (10^9 + 7)`, the `mod == 1` edge case, and Fermat modular inverse verification.
15. **`fenwick-tree.json`** — Upgraded to a 1-indexed `FenwickTree` with `O(n)` linear build, `add`, `prefix_sum`, `range_sum`, and `O(log n)` binary-lifting `lower_bound` on an 8-element array before and after updates.

Across all 15 files:
- Rewrote `intuition` to 3–4 whiteboard sentences, `whenToUse` to 4 items with explicit constraint hints, `steps` to 6–7 general algorithm steps (without hardcoded example numbers), `pitfalls` to 5 concrete bugs, and `langNotes` for all 6 languages.
- Preserved all previously verified `learn` links (every file has 4–5 links with at least 1 YouTube video and concrete `part` guidance) and expanded `practice` to 6 problems ordered easiest first.

## Verification

- `npx tsx scripts/verify-algos.mts aho-corasick bfs bipartite-check bitmask-dp coin-change convex-hull counting-sort cycle-detection dfs digit-dp dijkstra dynamic-array edit-distance fast-power fenwick-tree --no-links`: passed (`15 files, 0 catalog ids without a file, 15 run`, zero `✗`).
- `npx tsc --noEmit -p tsconfig.app.json`: passed with 0 errors.
- `npm run lint`: exited 0 with no errors in modified files.

## Skipped / Known issues

- Live URL verification (`verify-algos.mts` without `--no-links`) was not run because the environment is offline/sandboxed; all existing verified `learn` and `practice` URLs were retained, and newly added `practice` URLs are canonical LeetCode, CSES, Codeforces, SPOJ, and Kattis links.
- `javac`, `go`, and `rustc` are not installed in this environment, so Java, Go, and Rust programs were carefully audited by hand for syntax, types, imports, and exact output parity with the verified Python, C++, and JavaScript runs.
