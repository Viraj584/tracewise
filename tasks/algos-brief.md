# Brief: algorithm atlas write-ups

You write one JSON file per algorithm at `src/content/algorithms/<id>.json`, matching the `AlgoDetail` type at the end of `src/content/schema.ts`. The ids, names, categories and levels come from `src/content/algorithms/catalog.ts`; do not edit the catalog.

**The quality bar is `src/content/algorithms/binary-search.json`. Read it first and match it.**

## Rules
- `intuition`: the insight a good teacher gives at a whiteboard, not a definition. 2–4 sentences.
- `whenToUse`: problem shapes and constraint hints that should make a reader think of this algorithm.
- `steps`: the procedure as full sentences a reader can follow with pencil and paper.
- `code`: six COMPLETE PROGRAMS (python, cpp, java, javascript, go, rust). Each defines the algorithm as a function/struct, then a `main` (or top-level code) that runs it on the SAME small example and prints the SAME output, byte for byte after trimming. Idiomatic per language, commented where the logic is subtle, standard library only. Java class must be `public class Main`. Booleans print as `True`/`False`; lists print as space-separated values unless you print them the same way in every language. No randomness, no input reading.
- `langNotes`: one line per language about the idiomatic library helper or the language-specific trap.
- `learn`: 4–6 links, most useful first. Prefer CP-Algorithms, USACO Guide, the CSES book, VisuAlgo / USFCA visualisations (https://www.cs.usfca.edu/~galles/visualization/Algorithms.html), MIT OCW 6.006, Princeton Algorithms (algs4.cs.princeton.edu), GeeksforGeeks only when nothing better exists, and 1–2 YouTube videos from reputable channels (Abdul Bari, William Fiset, Errichto, NeetCode, MIT OCW, Back To Back SWE, Reducible, take U forward). Every URL must be one you are confident exists; the gate checks each one live and removes dead links. `part` says exactly which part to use.
- `practice`: 4–7 problems easiest first from LeetCode, CSES, Codeforces, AtCoder, SPOJ or Kattis, with real URLs. CSES problem URLs look like https://cses.fi/problemset/task/1620.
- `pitfalls`: concrete bugs people actually write.
- `related`: other catalog ids only.

## Gate (run it, fix every ✗, repeat)
`npx tsx scripts/verify-algos.mts <your ids...> --no-links`
It compiles and runs your Python, JavaScript and C++ and requires identical output. Java, Go and Rust are not compiled here, so be careful with them.

No installs, no git writes, no scripts that generate text from templates. Write only your own `<id>.json` files and `tasks/reports/<task-id>.md`. Do not stop to ask questions.

## Deepening pass (task ids algo-deep-*)
The listed files were written quickly and are correct but thin. Rewrite each one IN PLACE to the binary-search.json standard:
- `code`: the standard textbook implementation a learner should memorise (Dijkstra with a binary heap and stale-entry skip, not the O(V²) matrix scan; KMP with the prefix function; segment tree with build/update/query; etc.), with comments on the subtle lines, and a meaningful example of 5–10 elements that exercises the interesting case. Use each language's idiomatic library pieces (heapq, priority_queue, PriorityQueue, container/heap, BinaryHeap). Same output in all six.
- `steps`: describe the algorithm in general terms, not the example's numbers.
- `intuition`: 3–4 sentences of real insight.
- `whenToUse`: include the constraint hints (n ≤ 10^5 → O(n log n), etc.).
- `learn`: keep the verified links, make sure there is at least one good YouTube video, and that every `part` says exactly what to read or watch.
- `practice`: 5–7 problems easiest first.
- `pitfalls`: 4–5 concrete bugs.
Run the gate after each file.
