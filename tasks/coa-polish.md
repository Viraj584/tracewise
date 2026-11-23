# Task: make the COA simulators visual (id `coa-polish`)

The COA simulators in `src/features/coa/lab/*` compute correctly: `npx tsx src/features/coa/lab/__checks__.ts` passes. Their presentation, though, is a plain form plus a key/value table. Make each one show the hardware it simulates, in the board/instrument language from BRIEF.md: copper, pads, chip-black registers and silkscreen labels. All logic and correctness checks must stay exactly as they are.

## Per simulator
- **Booth / division:**
  - Draw AC, QR (and M) as rows of bit cells, with Qn+1 as a separate flip-flop.
  - On an arithmetic right shift, bits physically slide one cell right (motion layout animation) and the sign bit copies in.
  - On add/subtract, the changed cells flash copper.
- **IEEE 754:** a 32/64-cell strip coloured by field (sign / exponent / mantissa). Clicking a cell toggles it, and the decoded value updates live with the formula `(-1)^s × 1.m × 2^(e-bias)` filled in.
- **Base converter:** show the repeated-division ladder as it is built, with the remainders read bottom-up into the result.
- **Logic gates:** real gate symbols (IEEE distinctive shapes) wired with traces. High wires glow copper and low wires stay dim; the truth table row highlights live.
- **Cache mapping:**
  - The address is split into coloured tag | index | offset bit-fields.
  - The cache is drawn as a grid of sets × ways, with valid/tag/LRU age per line.
  - Each access animates a lookup: the index selects a set, then tags are compared, then the result is HIT (tin) or MISS (the line fills from a memory column).
  - Keep a running hit-ratio gauge.
- **Paging + TLB:** the virtual address splits into page number and offset, then a TLB lookup, then a page-table walk, then a frame in a physical memory column. Page faults flash `--led`.
- **Pipeline:** a classic space-time diagram (instructions × cycles) with IF/ID/EX/MEM/WB cells.
  - Stalls are drawn as bubbles.
  - Forwarding paths are drawn as copper arcs when enabled.
  - A branch flush crosses out the squashed instructions.
- **8086 addressing:** segment << 4 plus offset, drawn as a shifted-binary addition, landing on a 1 MB memory strip.
- **Interleaved memory / I/O:** banks as columns lighting up per access; a timeline comparing CPU busy-time under programmed I/O, interrupts and DMA.

## Rules
- Write only inside `src/features/coa/**`. Use tokens only, no raw hex.
- Use `motion/react` for state-driven animation.
- Respect `prefers-reduced-motion`.
- Keep the inputs panel, but make it compact.
- Keep the `__checks__` passing and `npx tsc --noEmit -p tsconfig.app.json` clean for your files.
- When done, write `tasks/reports/coa-polish.md`.
