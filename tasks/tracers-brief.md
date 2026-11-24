# Brief: algorithm animation tracers

Each algorithm in `src/content/algorithms/catalog.ts` gets an animation. You do NOT draw anything: you write a
**tracer**, a pure TypeScript function that runs the algorithm on a small fixed input and records frames. The lead's
Stage component renders every frame (arrays as cells or bars, DP grids, graphs/trees) and animates between them.

Read `src/features/algorithms/trace.ts` (the contract and helpers) and the four examples in
`src/features/algorithms/tracers/`: `binary-search.ts` (array + pointers), `insertion-sort.ts` (bars with stable ids so
they slide), `bfs.ts` (graph + queue array), `lcs.ts` (DP grid + strings + walk-back). Match their quality.

## One file per id: `src/features/algorithms/tracers/<id>.ts`, exporting `export const trace: Tracer`

## What makes a good trace
- The algorithm really runs; frames are recorded from its actual state, never hand-typed sequences.
- Small but telling input: 6–10 array items, 6–10 graph nodes, grids up to about 8×8. Choose an input that shows the interesting case (a swap, a relaxation that improves a distance, a rotation, a fallback in KMP, a pruned branch).
- 12–80 frames is the sweet spot (hard limit 400).
- Every `note` is one plain sentence that says what happens AND why, using the actual values ("23 ≥ 16, so the answer is in the right half"). Avoid "Step 3", avoid jargon nobody defined.
- `line` highlights the pseudocode line being executed; `pseudo` is 5–14 short lines.
- Use tones consistently: active = working on now, compare = being read, swap = being written/moved, frontier = queued/on stack/candidate, visited = processed, done = final position, found = the answer, muted = discarded.
- Use `vars` for the loop variables and running values a learner would write on paper.
- The last frame states the final result.
- Pick the representation that teaches: trees via `treeLayout()` (BST, heap, AVL rotations, segment tree, trie, union-find forests, recursion trees for subsets/n-queens are fine as grids instead), graphs with hand-placed coordinates that do not cross needlessly, DP as `grid`, strings as arrays of characters with `pointers`, data structures (stack, queue, hash table buckets as a grid, linked list as a graph with a chain layout) whichever reads best. Combine layers (e.g. heap = graph tree view + array view).
- For structures (stack, queue, hash table, heap, LRU, trie, DSU, BST, AVL, red-black, Fenwick, segment tree, sparse table) trace a short scripted sequence of operations, e.g. insert 5, 3, 8, then query.
- Ids must be stable: `edgeTones` keys are exactly `${from}-${to}` as written in `edges`.

## Gate (run it, fix every ✗, repeat)
`npx tsx scripts/check-tracers.ts <your ids...>` and `npx tsc --noEmit -p tsconfig.app.json`

No installs, no git writes. Write only your own tracer files and `tasks/reports/<task-id>.md`. Do not edit trace.ts or the examples; if the contract truly cannot express something, write it in your report. Do not stop to ask questions.
