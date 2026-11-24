# Report: algo-deep-3

## What was built

Deepened all 13 assigned algorithm write-ups in `src/content/algorithms/` in place to match the `binary-search.json` quality bar:

- `quick-sort.json`: Upgraded to 3-way (Dutch National Flag) Quicksort with overflow-safe median-of-three pivot selection across all 6 languages on a 9-element array with duplicates and negatives (`-1 2 3 3 3 5 6 8 9`).
- `radix-sort.json`: Replaced 2-digit string buckets with textbook LSD base-10 integer radix sort using stable right-to-left counting sort and reusable output buffer on `[170, 45, 75, 90, 802, 24, 2, 66]`.
- `segment-tree.json`: Rewrote to the textbook recursive `SegmentTree` (`build`, point `update`, range-minimum `query` over inclusive `[l, r]`) on an 8-element array exercising multiple queries and updates.
- `shell-sort.json`: Upgraded from Shell's O(n²) halving gaps to Knuth's `3h + 1` gap sequence (`O(n^(3/2))` worst case) on a 10-element array.
- `sieve.json`: Rewrote `sieve(n)` to return the `is_prime` table for O(1) primality lookups, demonstrated on primes up to 30, prime-square checks (`25`, `29`), and total prime count up to 100 (`25`).
- `sparse-table.json`: Deepened to a structured `SparseTable` with precomputed floor-log table and O(1) overlapping inclusive RMQ on a 9-element array across 6 varied ranges.
- `sqrt-decomposition.json`: Upgraded Mo's offline distinct-value implementation with serpentine (alternating even/odd block) sorting and explicit `add`/`remove` helpers on a 9-element array with 6 queries.
- `stack.json`: Expanded bracket validation to handle arbitrary expression text alongside `()`, `[]`, `{}` across 6 edge cases (nested, sequential, crossed, empty-stack closer, unclosed openers, empty string) using each language's idiomatic LIFO container.
- `suffix-array.json`: Upgraded from O(n log² n) comparison sort to textbook O(n log n) prefix-doubling counting sort (with sentinel byte) plus O(n) Kasai's LCP array and distinct-substring counting.
- `topological-sort.json`: Upgraded Kahn's algorithm to take an edge list (`n, edges`), demonstrating both a 6-vertex multi-source diamond DAG and explicit cycle detection on a 3-vertex cycle.
- `tree-dp.json`: Replaced the pre-sorted parent-array shortcut with textbook post-order DFS Tree DP over an undirected adjacency list solving Maximum Weight Independent Set on an 8-node weighted tree where alternating-level greedies are suboptimal.
- `trie.json`: Upgraded to textbook `Trie` with `insert`, `search`, `starts_with`, and `count_prefix` (`pass_count` augmentation) over a 6-word dictionary.
- `union-find.json`: Upgraded `DSU` with path halving, union by size, boolean-returning `unite`, `connected`, `component_size`, and active `components` count on a 7-vertex graph with a redundant cycle edge.

For all 13 files:
- Rewrote `intuition` to 3–4 sentences of whiteboard-level insight.
- Generalized `steps` so none depend on example numbers.
- Expanded `whenToUse` with concrete constraint hints, `pitfalls` to 5 concrete bugs each, `practice` to 5–6 real problems ordered easiest first, and polished `langNotes` and `learn` `part` guidance while preserving all previously verified `learn` URLs.

## Verification

- `npx tsx scripts/verify-algos.mts quick-sort radix-sort segment-tree shell-sort sieve sparse-table sqrt-decomposition stack suffix-array topological-sort tree-dp trie union-find --no-links`: **13 files, 0 catalog ids without a file, 13 run** (0 failures; Python, JavaScript, and C++ all compiled and matched output byte-for-byte).
- `npx tsc --noEmit -p tsconfig.app.json`: passed with exit code 0.
- `npm run lint`: passed with exit code 0 (no errors or warnings in touched paths).

## Skipped / Notes

- Java (`javac`), Go (`go`), and Rust (`rustc`) toolchains are not installed in this environment; all 13 implementations in those languages were manually audited for imports, types, borrow rules, integer overflow guards, and byte-identical output formatting.
- Live link checking was skipped (`--no-links`) in the offline sandbox; all existing verified `learn` links were retained intact, and newly added `practice` links use standard canonical LeetCode, CSES, and Codeforces URLs.

## Known issues

None.
