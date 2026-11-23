# Task report: `agy-visuals` (Animated Explainer Visuals)

## Summary
Built the complete animated explainer visual subsystem under `src/visuals/` for Tracewise, implementing all **55** `VisualId` entries defined in `src/content/schema.ts` (`VISUAL_IDS`), along with the shared GSAP/PCB instrument engine, `VisualFrame` wrapper, lazy-loaded `registry.ts`, and interactive `Gallery.tsx` lab page.

> Note on count: `tasks/antigravity-visuals.md` referenced "56 of them", while `VISUAL_IDS` in `src/content/schema.ts` contains **55** entries (`10 + 8 + 8 + 5 + 5 + 4 + 9 + 6`). Every single entry in `VISUAL_IDS` is implemented and strictly type-checked via `Record<VisualId, ...>` in `src/visuals/registry.ts` and `src/visuals/meta.ts`.

## What was built

### Core engine & instrument chrome (`src/visuals/`)
- `types.ts` — `VisualProps` (`playing?: boolean; compact?: boolean; className?: string`), `VisualController`, and `VisualCategory`.
- `meta.ts` — PCB reference designators (`U01`–`U55`), sentence-case titles, categories, and concise summaries for every `VisualId`.
- `context.ts` — `VisualFrameContext` synchronizing playback state, compact mode, step navigation, and narrated captions between `VisualFrame` and child visuals (compatible with both `<VisualFrame id="..." />` and `<VisualFrame title="..."><Visual /></VisualFrame>`, matching `src/features/curriculum/Instrument.tsx`).
- `useVisualTimeline.ts` — GSAP timeline hook built on `@gsap/react` (`useGSAP`) with automatic scoped cleanup, `IntersectionObserver` off-screen pausing, reactive `prefers-reduced-motion` support (renders a static labelled end state while keeping Prev/Next/Restart stepping functional), seamless looping, and live `N/M — ...` step narration.
- `pcb.tsx` — Reusable 4:3 (`480×360`) PCB SVG primitives (`PcbStage`, `IcBox`, `Trace`, `Via`, `trace45`, `pulseTrace`) using CSS variables only (`--mask`, `--mask-raised`, `--mask-sunken`, `--silk`, `--silk-dim`, `--copper`, `--copper-bright`, `--tin`, `--led`, `--line`, `--line-strong`), unique pattern IDs via `useId()`, `role="img"`, and `<title>` on every SVG.
- `VisualFrame.tsx` — PCB instrument panel wrapper with reference designator badge, title slot (`ReactNode`), Play/Pause, Previous Step, Next Step, Restart controls, clickable step progress rail, keyboard focus rings, and `aria-live="polite"` caption readout. Exported as both named `VisualFrame` and default export.
- `registry.ts` — `visuals: Record<VisualId, React.LazyExoticComponent<React.ComponentType<VisualProps>>>` lazy-loading all 55 visual modules.
- `Gallery.tsx` — Default-exported lab page (`/lab/visuals`) with category filter tabs, search by name/id/designator, Play/Pause all toggle, Standard vs 280px Compact width preview toggle, and Dark Soldermask vs Light Fab Drawing theme toggle.

### All 55 animated explainer visuals (`src/visuals/<visual-id>.tsx`)
- **Languages & runtimes (10):** `compile-pipeline`, `memory-stack-heap`, `event-loop`, `garbage-collector`, `ownership-borrow`, `concurrency-threads`, `vm-bytecode`, `type-checker`, `recursion-stack`, `functional-pipeline`
- **Linux & Git (8):** `linux-boot`, `filesystem-tree`, `process-scheduler`, `shell-pipes`, `permissions-bits`, `git-graph`, `git-three-trees`, `git-rebase`
- **Web & backend (8):** `dom-render`, `http-lifecycle`, `rest-vs-graphql`, `database-btree`, `sql-join`, `cache-layers`, `load-balancer`, `message-queue`
- **Data & AI (5):** `neural-net`, `gradient-descent`, `data-pipeline`, `clustering`, `attention`
- **Security & networks (5):** `tls-handshake`, `packet-journey`, `hash-function`, `attack-chain`, `firewall-rules`
- **DevOps & cloud (4):** `container-layers`, `ci-pipeline`, `kubernetes-pods`, `cloud-regions`
- **Hardware & architecture (9):** `logic-gates`, `binary-counter`, `breadboard-blink`, `oscilloscope`, `i2c-bus`, `cpu-pipeline`, `cache-hit`, `von-neumann`, `alu-adder`
- **Algorithms & systems (6):** `sorting`, `graph-traversal`, `game-loop`, `blockchain-chain`, `mobile-lifecycle`, `qubit` (3D Bloch sphere powered by React Three Fiber + Drei, with live dark/light CSS-variable palette syncing, probability meters, and an automatic 2D orthographic SVG fallback if WebGL is unavailable).

## Verification
- `npx tsc --noEmit -p tsconfig.app.json`: **passed** (0 errors).
- `npx oxlint src/visuals`: **passed** (0 errors; 2 benign `react/only-export-components` fast-refresh warnings on `pcb.tsx` helper exports `trace45` and `pulseTrace`).
- `npm run build` (`tsc -b && vite build`): **passed** cleanly; all visuals code-split into lazy chunks (including `qubit` isolating Three.js out of the main bundle).
- Raw hex audit (`grep -rnE '#[0-9a-fA-F]{3,8}\b' src/visuals/`): **0 raw hex colors** (only literal inode `#4821` and block `#101`–`#103` labels).

## Anything skipped / known issues
- **Count discrepancy:** `VISUAL_IDS` in `src/content/schema.ts` has 55 IDs rather than 56; all 55 are implemented and registered.
- **Browser screenshot inspection:** Headless browser capture was not executed in the sandboxed terminal; visuals were verified via full TypeScript compilation, oxlint, and Vite production build, and designed strictly within the `480×360` `viewBox` with responsive sizing down to 280px (`compact`).
- **Three.js chunk size:** `qubit` produces a lazy-loaded chunk (`~251 kB` gzip) because it bundles `@react-three/fiber` + `three`, which only loads when the `qubit` visual is rendered.
