# Task: missing content, written deep from the start (Antigravity): id `agy-content`

Codex ran out of quota before finishing these. Write them to the full depth standard in `tasks/codex-deepen.md`. Read that file first: it defines what "good" means. The schema is `src/content/schema.ts`; follow the file pattern of the existing files in `src/content/languages/` and `src/content/tracks/`.

## Files you own (write ONLY these)
1. `src/content/tracks/hardware.ts`: `export const hardwareTrack: Track`. See `tasks/codex-tracks.md` item 4 for the full scope. It needs 15+ hackathon-ready projects, each with a `parts` list and milestones.
2. `src/content/tracks/dsa.ts`: `export const dsaTrack: Track`. Covers data structures and algorithms through competitive programming:
   - complexity
   - arrays, strings, hashing
   - two pointers, sliding window
   - stacks, queues, heaps
   - trees, BST, tries, segment and Fenwick trees
   - graphs: BFS/DFS, Dijkstra, Bellman-Ford, Floyd, MST, topological sort, SCC
   - DP (1D/2D, knapsack, intervals, bitmask, digit, on trees)
   - greedy and backtracking
   - number theory
   - string algorithms (KMP, Z, rolling hash, suffix arrays)
   - contest strategy (Codeforces/AtCoder/ICPC)

   Use `visual: 'sorting'`. Snippets in C++ or Python.
3. `src/content/languages/<id>.ts` for: mojo, solidity, verilog, vhdl, systemverilog, webassembly, brainfuck. Each file is `export const language: Language`.
   - Verilog, VHDL and SystemVerilog need projects that run on real FPGAs (UART, VGA, a RISC-V core) and use `visual: 'logic-gates'`.
   - Solidity projects must take security seriously: reentrancy, Foundry tests.

## Gate (must pass)
```
npx tsx scripts/validate-content.ts --only tracks --ids hardware,dsa
npx tsx scripts/validate-content.ts --only languages --ids mojo,solidity,verilog,vhdl,systemverilog,webassembly,brainfuck
```

## Rules
- Follow AGENTS.md: no installs and no git writes.
- Author every file individually, with no template generator scripts.
- Mojo is young: only state facts you are sure of and point to the official Modular docs.
- When done, write `tasks/reports/agy-content.md`.
