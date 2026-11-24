# Task report: tracer-r3

## Built
Implemented all 15 assigned algorithm tracers under `src/features/algorithms/tracers/`, each running the real algorithm on a small, telling input and verified with `npx tsx scripts/check-tracers.ts`, `npx tsc --noEmit -p tsconfig.app.json`, and `oxlint`:

1. `sudoku-solver.ts` (24 frames) — 4×4 mini-Sudoku (2×2 boxes, 11 clues) showing row/column/box conflict detection, placement, a genuine dead end at `(0, 2)`, and backtracking to the unique solution.
2. `rabin-karp.ts` (17 frames) — Rolling hash on `"ABACDBCAB"` for `"CAB"` (A=1..D=4, base 10, mod 11), demonstrating O(1) hash rolling, a spurious hash collision at index 1 (`"BAC"`), and the true match at index 6.
3. `kmp.ts` (17 frames) — Two-phase KMP on `text = "ABABABCB"`, `pattern = "ABABC"`, building `lps = [0, 0, 1, 2, 0]` (with fallback) and scanning with a non-zero `j ← lps[j - 1]` fallback before matching at index 2.
4. `z-function.ts` (21 frames) — Linear-time Z-algorithm on `"abaababa"`, showing outside-box matching, O(1) mirror reuse strictly inside the Z-box `[l, r]`, and boundary-capped extension pushing `r` rightward.
5. `manacher.ts` (22 frames) — Manacher's algorithm on `"abbaba"` (`"#a#b#b#a#b#a#"`), covering both even (`"abba"`) and odd (`"bab"`, `"aba"`) palindromes, mirror symmetry reuse, and boundary expansion.
6. `aho-corasick.ts` (22 frames) — Multi-pattern automaton for `["he", "she", "his", "hers"]` scanning `"ushers"`: trie construction, BFS failure links (drawn as directed dashed edges) with inherited dictionary outputs, and single-pass scanning with failure jump and dual output (`"she"` and `"he"`).
7. `suffix-array.ts` (16 frames) — Prefix doubling on `"banana$"` (animated `sa` slides with stable IDs and early termination when ranks become distinct) followed by Kasai's O(n) LCP construction showing `h` reuse.
8. `gcd.ts` (14 frames) — Euclidean GCD on `(186, 114)` combining proportional bars for `(a, b, r)` and a division trace table (`a = q·b + r`) down to `gcd = 6`.
9. `sieve.ts` (28 frames) — Sieve of Eratosthenes on 1..30 (5×6 grid), starting each prime sweep at `p²`, skipping already-marked composites (`p = 4`), noting overlaps, and stopping at `p² > 30`.
10. `fast-power.ts` (12 frames) — Modular binary exponentiation `3^22 mod 97` (`22 = 10110₂`), pairing the binary bits of `e` with squared powers `3^(2^k) mod 97` and a step table.
11. `modular-inverse.ts` (12 frames) — Extended Euclidean Algorithm for `11⁻¹ mod 26` (composite modulus), maintaining the Bézout invariant `11·s + 26·t = r`, normalizing negative `s = -7` to `19`, and verifying `11 × 19 ≡ 1 (mod 26)`.
12. `matrix-exponentiation.ts` (13 frames) — Computing `F(13) = 233` via `[[1, 1], [1, 0]]^13` (`13 = 1101₂`), displaying `res` and `base` side by side with binary bits and extracted Fibonacci pair.
13. `sparse-table.ts` (19 frames) — Building `st[k][i]` for RMQ on `[7, 2, 5, 4, 8, 3, 6, 1]` with DP dependency arrows, then answering two non-power-of-two queries (`[1, 6]` and `[2, 7]`) via overlapping `2^k` blocks in O(1).
14. `sqrt-decomposition.ts` (19 frames) — Block size `B = 3` on a 9-element array: building block sums, querying `[1, 7]` (partial tails + O(1) whole-block jump), O(1) point update `a[4] ← 9`, and re-querying `[2, 6]`.
15. `convex-hull.ts` (27 frames) — Andrew's monotone chain on 8 points in the 2D plane, showing lower and upper hull sweeps, cross-product right-turn pops (including a double pop), and the final 6-vertex hull enclosing interior points `D` and `F`.

## Skipped
None — all 15 assigned IDs were implemented.

## Known issues
None. All 15 tracers pass `scripts/check-tracers.ts`, `oxlint`, and `tsc --noEmit -p tsconfig.app.json` cleanly with zero errors or warnings.
