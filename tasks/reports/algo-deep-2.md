# Report: algo-deep-2

## What was built

Deepened all 15 assigned algorithm write-ups in `src/content/algorithms/` in place to match the `binary-search.json` quality bar:

- `fibonacci-dp.json`: Rewrote with top-down memoisation, bottom-up tabulation, and O(1) rolling-variable forms across 6 inputs (`0, 1, 7, 10, 30, 50`, exercising 32-bit overflow boundaries), general steps, constraint hints, 5 pitfalls, and 6 practice problems.
- `gcd.json`: Expanded to cover iterative Euclidean GCD, overflow-safe LCM, array-fold GCD (6 elements), and iterative Extended Euclidean Bézout coefficients (`240x + 46y = 2`), general steps, 5 pitfalls, and 6 practice problems.
- `heap-sort.json`: Replaced C++ STL-only shortcut with the full textbook `siftDown` + Floyd bottom-up heapify + sortdown in all 6 languages on a 9-element array with duplicates and negatives, 5 pitfalls, and 6 practice problems.
- `kadane.json`: Upgraded to return `(bestSum, start, end)` index bounds and exercise both a 9-element mixed array and an all-negative array, general steps, 5 pitfalls, and 6 practice problems.
- `knapsack-01.json`: Added both O(W)-space reverse-scan value DP and O(nW) 2D item-reconstruction DP on a 6-item capacity-11 instance specifically chosen to defeat greedy value/weight ordering, 5 pitfalls, and 6 practice problems.
- `lca-binary-lifting.json`: Upgraded from pre-ordered parent arrays to arbitrary undirected edge lists rooted via iterative BFS, exposing `kthAncestor`, `lca`, and `distance` on a 9-node tree, 5 pitfalls, and 6 practice problems.
- `lcs.json`: Expanded with two 6–7 character classic alignment pairs with unique optimal subsequences (`AGGTAB`/`GXTXAYB` and `XMJYAUZ`/`MZJAWXU`), general steps, 5 pitfalls, and 6 practice problems.
- `linked-list.json`: Upgraded from a 3-node reverse snippet to a complete singly linked list toolkit (`fromList`, tortoise-and-hare `findMiddle`, sentinel `removeValue` tested on both head and middle deletion, and iterative 3-pointer `reverse`) on a 7-node list, 5 pitfalls, and 6 practice problems.
- `lis.json`: Upgraded O(n log n) patience-sorting LIS to include full predecessor-pointer subsequence reconstruction on a 9-element input where `tails` differs from the actual LIS (`[10, 9, 2, 5, 3, 7, 101, 18, 1]`), 5 pitfalls, and 6 practice problems.
- `manacher.json`: Upgraded with sentinel preprocessing (`^`, `#`, `$`), returning both the longest palindromic substring and total palindromic substring count on two 9-character strings exercising odd and even centers, 5 pitfalls, and 5 practice problems.
- `matrix-chain.json`: Upgraded to the 6-matrix CLRS instance (`[30, 35, 15, 5, 10, 20, 25]`) plus a 3-matrix chain, reconstructing the optimal parenthesisation via `split[i][j]`, 5 pitfalls, and 6 practice problems.
- `matrix-exponentiation.json`: Replaced hardcoded 2×2 Fibonacci with general `d × d` modular `matMul` and `matPow`, demonstrated on both `F(10^12) mod (10^9 + 7)` (2×2) and length-10 graph walks on a 3-vertex directed graph (3×3), 5 pitfalls, and 6 practice problems.
- `merge-sort.json`: Upgraded to textbook top-down merge sort using half-open `[lo, hi)` bounds, a single pre-allocated auxiliary buffer `aux`, and explicit stable `<=` merge in all 6 languages on a 9-element array with duplicates and negatives, 5 pitfalls, and 6 practice problems.
- `modular-inverse.json`: Implemented both Extended Euclidean inverse (composite and negative inputs, non-coprime detection) and Fermat's Little Theorem (`a^(p-2) mod p` on `10^9 + 7`), 5 pitfalls, and 5 practice problems.
- `queue-deque.json`: Implemented a resizable circular-array `RingDeque` (testing wrap-around and grow-while-wrapped) alongside O(n) monotonic-deque `slidingWindowMax` using each language's idiomatic deque (`collections.deque`, `std::deque`, `ArrayDeque`, `VecDeque`, or `RingDeque`), 5 pitfalls, and 6 practice problems.

## Verification

- `npx tsx scripts/verify-algos.mts <all 15 ids> --no-links`: passed (`15 files, 0 catalog ids without a file, 15 run`, 0 failures; Python, JavaScript, and C++ compiled and produced identical output for every file).
- `npx tsc --noEmit -p tsconfig.app.json`: passed with 0 errors.
- `npm run lint`: passed with 0 errors (and 0 warnings in touched paths).

## Anything skipped

- Live URL verification (`--no-links` was used as instructed in `tasks/algos-brief.md` and sandbox has no network access). Existing verified `learn` and `practice` links were preserved and only well-known official LeetCode/CSES/CP-Algorithms URLs were added.
- Java, Go, and Rust compilers are not installed in this environment, so those implementations were manually audited line-by-line for syntax, types, imports, edge cases, and output parity with the verified Python, JS, and C++ runs.

## Known issues

- None observed.
