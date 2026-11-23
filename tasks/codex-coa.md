# Task: Computer Organisation & Architecture module (Codex) — id `codex-coa`

The source material is `tasks/coa-source.txt`, the user's university COA study guide with 6 chapters. Build the definitive, deeper-than-the-syllabus COA module, so the user truly understands what happens inside a computer.

## Your paths
- Write ONLY inside `src/features/coa/**`.
- Export from `src/features/coa/index.ts`:
  - `export const coaRoutes: RouteObject[]` (react-router v7), mounted by the lead at `/coa`. Pages:
    - `/coa`: the chapter map
    - `/coa/:chapterId`: chapter
    - `/coa/:chapterId/:sectionId`: section
    - `/coa/lab/:simId`: simulator
  - `export const coaMeta = { lessons: number }` for progress counting.
- Use shared UI from `src/components/ui/*`, the tokens from `src/styles/tokens.css`, and the hooks from `src/lib/progress.ts` (`useProgress()` with `isDone(key)` and `toggle(key)`; progress key format `coa:<chapter>:<section>`).

## Content
- Cover every section of the source guide (chapters 1–6), rewritten clearly and extended with modern context. Examples:
  - Booth's algorithm, then how modern multipliers work
  - 80386, then the modern x86-64 / ARM / RISC-V comparison
  - cache mapping, then MESI and modern L1/L2/L3 numbers
  - pipelining, then superscalar, out-of-order, branch prediction and speculative execution (Spectre)
- Keep the exam markers from the source (e.g. "Jun 26 Q1A") as small exam tags on sections. They tell the user what has been asked in past papers.
- Each section gets: explanation, key formulas/tables, a worked example, and the practice questions from the source.
- Add a 7th "Beyond the syllabus" chapter: GPUs, SIMD/AVX, NUMA, the memory wall, RISC-V, chiplets, and how an actual CPU executes `a = b + c` end to end.

## Interactive simulators (`src/features/coa/lab/*`)
These are real, correct, step-through simulators, not static images. Each needs input fields, step forward/back, play/pause and a register/state table that animates changes (use `motion/react`). They must also be correct on edge cases, so write unit-style assertions in `src/features/coa/lab/__checks__.ts` and run them with `npx tsx`.
1. Number base converter, including fractions, with the working shown (repeated division / multiplication).
2. Signed representations: sign-magnitude, 1's and 2's complement side by side, with range.
3. Booth's multiplication: the AC/QR/Qn+1/count table step by step.
4. Restoring and non-restoring division.
5. IEEE 754 single/double: encode and decode, with sign/exponent/mantissa bit fields you can click to toggle.
6. Logic gate playground: toggle inputs, see the truth table, and get a half/full adder demo.
7. Cache mapping simulator: direct / fully associative / set-associative with LRU/FIFO, an address breakdown into tag/index/offset, hit/miss log and hit ratio.
8. Virtual memory: paging address translation with a TLB and page faults.
9. Instruction pipeline: a 5-stage diagram with data hazards, forwarding toggle, stalls and branch flush.
10. 8086 addressing modes: compute EA and physical address from segment:offset inputs.
11. Interleaved memory and DMA vs interrupt vs programmed-I/O timeline comparison.

## Done when
- All the source content is covered.
- The simulators work and the checks pass.
- `npx tsc --noEmit -p tsconfig.app.json` passes.
- Report written to `tasks/reports/codex-coa.md`.
