# COA: one working machine, and curriculum that follows the reader

## What changed

### The COA section
- Removed the separate syllabus/Part 1 framing. The section is now one ten-chapter working-machine path:
  1. The machine on your desk
  2. Electricity, transistors and logic
  3. Inside a modern CPU core
  4. RAM and the memory system
  5. Storage, flash and filesystems
  6. Buses and I/O
  7. Inside a GPU
  8. Where software meets hardware
  9. From source code to a running process
  10. Six journeys through the machine
- Added `machine-electrical` (transistor, CMOS gates, SRAM/DRAM storage cells, clocking, signal integrity, power/thermal) and `machine-runtime` (compiler, linker, loader, allocator, namespaces/cgroups, measurement).
- Rewrote the COA map as four acts instead of ten equal blocks, with a whole-machine progress bar and a “start/continue” entry point.
- Rewrote `guides.json` for the ten chapters. Every study link in that guide was fetched and returns HTTP 200; authors/issuers are named, no invented resources. Total planned hours is derived from the stage hours (224).
- The old `coaMeta` counts and `__checks__` now assert 10 chapters and 63 lessons, and the checks run again under `npx tsx` because `guide/index.ts` uses explicit imports instead of `import.meta.glob`.

### 3D models
- New `cmos-logic` scene: pMOS/nMOS switch, CMOS inverter, 4-transistor NAND, 6T SRAM cell, PLL/clock tree and supply rails.
- New `toolchain` scene: source → front end → IR → back end → object file → linker → ELF → loader → process address space.
- Every chapter now names the model above it with a sentence explaining what it shows.
- Compact scenes always render the current step title, its real metric and a “What to look for” caption. Previously compact mode hid all of that text.
- Section-scoped 3D scenes are kept where they exist. Lessons without a dedicated 3D scene now get a topic-matched flat explainer instead of an unrelated fallback model.
- New scenes honour `prefers-reduced-motion`; the transistor indicator LEDs are steady, not pulsing.

### Curriculum (all subjects)
- Lesson lists come first. “Study resources” and “Finish this stage” are now collapsed `<details>` decks, so a first-time reader sees lessons rather than a wall of cards and checkboxes.
- Added a numbered stage jump bar and previous/next stage links.
- Chapter pages have “Lessons in this chapter”, previous/next chapter navigation, and the resource/finish decks below the lessons.
- The live explainer now follows the stage being read (`visualForStage`), and roadmap explainers follow the node you hover or select (`visualForNode`).
- The stage→visual rules were hardened with word boundaries. Before, “parser-blocking” matched `lock` and produced the threading animation on a “How the web works” node; now HTML/CSS/browser nodes get the browser-rendering explainer.
- Fixed a 156 px horizontal overflow on subject pages at 390 px (the visual column needed `min-w-0`).

## Verification
- `npx tsc --noEmit -p tsconfig.app.json` — clean.
- `npm run lint` — warnings only, no errors.
- `npm run build` — succeeds.
- `npx tsx scripts/check-machine.ts` — passes.
- `npx tsx src/features/coa/lab/__checks__.ts` — passes all COA guide and simulator assertions.
- `node scripts/audit-coa.mjs` — 0 failures at 1440×1000 and 390×844; no overflow, no console/page errors, no missing scenes, every chapter page has both curriculum decks.
- Checked interactively: chapter scenes, tab explanations, lesson topic visuals, language stage visuals changing with scroll, roadmap visual changing with node hover.

## Skipped / trade-offs
- Not every lesson got a bespoke 3D scene. Building and annotating ~60 unique 3D models would be a separate project; lessons use the closest existing 3D scene or a topic-matched animated explainer.
- No dependency or config changes.

## Known issues
- A compact 3D scene is still ~700 px tall including controls and caption, so on a 1000 px-tall laptop the caption starts near the fold. The model and its labels are visible first; scrolling a little reveals the full caption.
- Some subject-level explainers are still approximations (for example security content uses the browser/HTTP explainer, because the visual registry has no dedicated security animation).
- The top navigation remains horizontally scrollable on phones, as before.
