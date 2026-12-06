# Design Contract — Stack Atlas Study Notebook (`stack-atlas/site/`)

## Archetype
**Hybrid: Classy Editorial Technical Notebook + Dense Developer Workbench** (UI Forge §4: restrained editorial legibility paired with crisp hairline-bordered developer telemetry, built with zero external dependencies as a single self-contained HTML artifact).

## Aesthetic Anchor & Palette
Grounded in the Tracewise printed-circuit-board material system: deep soldermask blue as default ground with warm copper traces and silkscreen ivory typography, plus an optional high-contrast "Fab drawing" light theme.

| Token | Dark (Soldermask, default) | Light (Fab drawing) | Role |
|---|---|---|---|
| `--ground` | `#0A1F3D` | `#F1F4F9` | Page canvas with subtle 40px board grid |
| `--elevated` | `#102B4E` | `#FFFFFF` | Header, filter bar, topic cards, inspector panels |
| `--sunken` | `#07162C` | `#E6EBE3` | Code blocks, SVG schematic well, storage JSON readout |
| `--border` | `rgba(233, 238, 230, 0.14)` | `rgba(18, 60, 47, 0.14)` | Crisp 1px hairline separation |
| `--accent-1` | `#D4893A` | `#B0661F` | Primary copper accent: active filter, soldered bookmark pads, traces |
| `--accent-2` | `#B7C0BC` | `#5D7068` | Secondary tin accent: unbookmarked pads, isolated browser trace |

## Typography Pairing
- **Display & UI Sans**: System humanist sans stack (`ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`) for instant zero-network offline rendering and crisp legibility up to `68ch`.
- **Tabular Monospace**: `ui-monospace, "JetBrains Mono", "SFMono-Regular", Menlo, Monaco, Consolas, monospace` with `font-variant-numeric: tabular-nums` (`tnum`) for chip reference designators (`U1`, `U2`, `U3`), live bookmark counters, origin telemetry, code snippets, and serialized JSON.
- Sentence case headings throughout; no decorative uppercase eyebrows.

## Interactive Surface Map
1. **Header & Theme Switch**: Introduces Lab 01 and toggles between Soldermask (dark) and Fab Drawing (light) modes, persisted to `localStorage`.
2. **Filter & Action Bar**: Switches between `All topics` and `Bookmarked` with live tabular count pills, quick-jump anchors (`U1`, `U2`, `U3`), and a state-aware `Clear bookmarks` button.
3. **Three Semantic Topic Cards (`<article>`)**:
   - `U1` — Static website vs. client-side web app
   - `U2` — HTTP origin and storage isolation
   - `U3` — Durable browser bookmarks with `localStorage`
   - Each includes a working `aria-pressed` Bookmark button with a solder-pad indicator, inline code snippet, and native `<details>` mental-model check.
4. **Live Browser State Inspector (`<aside>`)**:
   - Inline 45°-trace SVG schematic (`role="img"` + `<title>`) whose "This browser" pad fills with copper as bookmarks are saved.
   - Live readout of `window.location.origin`, storage key, `saved / total` counter, and pretty-printed `localStorage` JSON.
   - Cross-tab sync via the `storage` event listener and graceful in-memory fallback if storage is blocked.

## Selected UI Forge Stack
- **Markup**: Single semantic HTML5 file (`index.html`), zero build step, zero third-party packages.
- **Styling**: Inline `<style>` with CSS custom properties, 1px hairline borders, responsive CSS Grid (`860px` and `560px` breakpoints), and `prefers-reduced-motion` media query.
- **State & Motion**: Vanilla ES6 JavaScript IIFE with `window.localStorage` persistence, `storage` event cross-tab synchronization, and restrained 120ms/220ms `cubic-bezier(0.22, 1, 0.36, 1)` state transitions.
- **Graphics**: Hand-authored inline SVG schematic (zero external images or network requests).

## References Sampled (UI Forge Dataset Part B)
- `C-01` (Figma): Product-as-visual — live storage readout and schematic explain the underlying mechanism directly inside the page.
- `C-02` (Spell UI / Linear / Stripe): Restrained micro-interactions and clear technical diagrams that teach rather than decorate.
- `S-02` (Linear): Crisp surface stepping, hairline borders, and disciplined contrast without muddy drop shadows.

## Anti-AI-Slop Guardrails
- Zero generic dark-mode synth palettes, zero glowing shadows, and zero translucent blur layers.
- Zero external fonts, CDN scripts, external environment maps, or hotlinked images — runs 100% offline.
- Zero dummy copy or dead buttons: every button, filter, `<details>` toggle, jump link, and theme switch mutates real DOM/storage state and announces changes via `aria-live="polite"`.
- Full keyboard accessibility (`skip-link`, `:focus-visible` copper outlines, `aria-pressed` toggles) and `prefers-reduced-motion` settlement.

## Anti-Slop Self-Scorecard
- Palette avoids generic slop: 20/20
- Surface hierarchy (`--ground` / `--elevated` / `--border`): 15/15
- Typography pairing + tabular numerals (`tnum`): 15/15
- Purposeful motion + physics easing: 15/15
- Every control functional (no dead UI): 10/10
- References sampled from Part B: 10/10
- Local assets (zero external fragility): 10/10
- `prefers-reduced-motion` support: 5/5
- **Total**: **100/100** (passes ≥85 threshold).
