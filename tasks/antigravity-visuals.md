# Task: animated explainer visuals (Antigravity) — id `agy-visuals`

You own `src/visuals/**`. Build one custom-animated explainer component per `VisualId` in `src/content/schema.ts` (`VISUAL_IDS`, 56 of them). Each visual shows the mechanism of the concept, not decoration:
- `git-graph`: commits appear, a branch forks, a merge commit joins them, then a rebase replays commits.
- `tls-handshake`: ClientHello/ServerHello/cert/key exchange packets travelling between two hosts.
- `linux-boot`: firmware → bootloader → kernel → initramfs → systemd → login.
- `event-loop`: call stack, Web APIs, microtask and macrotask queues with tasks moving.
- `neural-net`: activations flowing forward, then gradients flowing back.
- `cache-hit`: an address splits into tag/index/offset, a lookup, a hit or a miss with a fill from memory.

## Contract
- `src/visuals/types.ts`:
  ```ts
  export interface VisualProps { playing?: boolean; compact?: boolean; className?: string }
  ```
- `src/visuals/<visual-id>.tsx`: `export default function X(props: VisualProps)`.
- `src/visuals/registry.ts`: `export const visuals: Record<VisualId, React.LazyExoticComponent<React.ComponentType<VisualProps>>>` using `React.lazy(() => import('./<id>'))`. Every id in `VISUAL_IDS` must be present.
- `src/visuals/VisualFrame.tsx`: the "instrument" panel wrapper with title slot, play/pause, step/restart controls and a caption area that narrates the current step.
- Size: fill the parent's width, aspect ratio around 4:3, and keep working at 280px wide (`compact`).

## Style (read `BRIEF.md` and `.agents/skills/frontend-design`, `.agents/skills/impeccable`, `.agents/skills/gsap-react`)
- The visual language is **circuit-board / instrument**:
  - copper traces with 45° bends
  - pads and vias
  - silkscreen labels in JetBrains Mono
  - current shown as bright copper pulses travelling along traces
  - soldermask-green backgrounds from the tokens
- Each visual still has its own personality fitting its subject. Avoid generic boxes-and-arrows and floating glowing orbs.
- Use CSS variables only (`var(--copper)` etc.), so light and dark themes both work.
- Animation: GSAP timelines via `useGSAP` from `@gsap/react` for sequenced explainers; `motion/react` for interactive bits; SVG first; canvas for particle-heavy cases; React Three Fiber only where 3D explains something (e.g. `qubit` Bloch sphere, `cache-hit` hierarchy optional).
- Loop seamlessly when `playing`. Pause when `playing === false` or when off-screen (IntersectionObserver).
- `prefers-reduced-motion`: render a static labelled end state; step buttons still work.
- Each visual narrates its steps via captions (e.g. "3/6 — the server sends its certificate").
- Performance: no layout thrash, transform/opacity only, no more than ~200 DOM nodes per visual, and clean up on unmount.

## Gallery
Also build `src/visuals/Gallery.tsx` (default export): a page showing every visual in a grid. The lead will mount it at `/lab/visuals`. Use it to check your work: run `npm run dev` and take screenshots if you can.

## Done when
- All 56 visuals exist and are registered.
- `npx tsc --noEmit -p tsconfig.app.json` passes.
- Report written to `tasks/reports/agy-visuals.md`.
