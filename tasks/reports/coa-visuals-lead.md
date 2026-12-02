# Report: COA 3D explainers + resource-first curriculum

## What was built

### 1. The COA landing page now leads with the machine, not a chapter list
`src/features/coa/MachineShowcase.tsx` (new) sits directly under the page header on `/coa`.
It is a six-question, stepped 3D explainer:

| Tab | Scene | Question |
| --- | --- | --- |
| Power on | `boot-sequence` | How does the operating system start? |
| Open an app | `syscall-journey` | What happens when a program asks the kernel for something? |
| Run an instruction | `ooo-core` | How does a CPU core execute one instruction? |
| Read memory | `cache-hierarchy` | How far does a memory read travel? |
| Translate an address | `virtual-memory` | Where does a virtual address actually go? |
| Draw a frame | `gpu-sm` | How does a GPU draw a frame? |

Each tab renders one real three.js scene (only the active one is mounted), three short takeaways, a "Go deeper" link to the exact lesson, and a "Watch on the board" deep link into the full explorer.

### 2. Every Part 2 chapter opens with its best scene
`src/features/coa/pages.tsx` maps each working-machine chapter to one scene:
map → `motherboard`, CPU → `ooo-core`, memory → `dram-bank`, storage → `ssd-nand`,
GPU → `gpu-sm`, I/O → `pcie-dma`, software → `boot-sequence`, journeys → `keypress-to-pixel`.
The chapter page renders a compact 3D walkthrough above the sections, and section rows with a scene carry a `3D scene` tag. Lesson pages keep their full scene as before.

### 3. The board explorer covers the full story
`src/features/coa/scenes/ExplorerPage.tsx`:
- Added three journeys: **Boot the OS**, **Launch an app**, **Read memory** (alongside key press, file open, render frame).
- `?journey=boot|launch|memory|keypress|open-file|render-frame` now preloads a journey, so the COA explainer can hand off to the correct animation.

### 4. The curriculum block is now a resource deck, not a wall of prose
Shared `src/features/curriculum/Guide.tsx`:
- **Where to learn it** is a card deck. Each card shows the kind (read / watch / practise / course), title, provider, exactly which part to use, the host, and an external-link affordance. The first card is marked **Start here**.
- **How to finish this stage** is split into:
  - **Do this, in order** — the concrete actions, numbered.
  - **Don't do this** — subject pitfalls, collapsed by default with a visible `3 traps` summary so it stays scannable.
  - **Done when** — the tickable exit checks.
- Applied through the shared components, so it reaches language pages, roadmap pages and every COA chapter page at once. `Curriculum.tsx` and `RoadmapPage.tsx` now pass the guide's pitfalls through; COA passes them per chapter.

## Verification (real output)

- `npx tsc --noEmit -p tsconfig.app.json` → exit 0.
- `npm run lint` → exit 0; warnings only, none introduced by the new files. The only touched-file warning is the pre-existing `canvas role="img"` hint in `ExplorerPage.tsx`.
- `npm run build` → pass in 2.26 s. The existing >500 kB chunk warning is unchanged.
- `scripts/audit-coa.mjs` (new) checked 11 routes at 1440×1000 and 390×844:
  - one `h1` per route, zero horizontal overflow, zero console/page errors;
  - all six explainer tabs render a live `<canvas>`;
  - the boot deep link opens the explorer with the boot journey running;
  - `/coa/machine-*` chapters render the 3D block, the resource deck and the finish block;
  - `/languages/c` and `/roadmaps/frontend` render the new curriculum decks.
- Reduced-motion run: autoplay button is disabled and the scene still renders.
- A11y spot check on the changed routes: no duplicate ids, no unnamed buttons/links, no missing `img alt`.
- Screenshots: `tasks/media/coa-visual/` (COA desktop/phone, explorer + boot deep link, machine-software chapter, curriculum deck).

## Known issues / notes

- The **Open an app** tab uses the `syscall-journey` scene, which visualises a `read()` / NVMe path. The copy says explicitly that `execve` uses the same trap and page-fault machinery and links to the execve lesson; there is no separate ELF-loader geometry yet. A dedicated `elf-load` scene would be the next visual step.
- The "Don't do this" list is subject-level, not stage-specific. It is shown once per stage (collapsed), so it is relevant but not individually tailored. Stage-level pitfalls would need a schema/content pass across the guide data.
- I cannot view images in this session; layout confidence comes from the DOM/layout audit. The screenshots are there for a human eye pass.
- No dependencies installed or removed; no config files or git history/index commands touched.
