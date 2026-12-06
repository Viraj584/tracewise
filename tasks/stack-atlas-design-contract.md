# Design Contract — Tracewise Interactive Stack Atlas (`/stacks`)

## Archetype
**Dense Developer Workbench + Interactive PCB Architecture Atlas** (UI Forge §4 + Tracewise `BRIEF.md`: soldermask PCB ground, copper signal traces, silkscreen typography, tabular numbers, zero generic gradients).

## Aesthetic Anchor & Palette
Strictly bound to Tracewise's existing CSS custom properties in `src/styles/tokens.css` (supporting all 7 soldermask + light fab drawing themes without raw hex hardcoding):

| UI Forge Role | Tracewise Token | Default Soldermask Dark | Light Fab Blueprint | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `--ground` | `var(--mask)` | `#081a34` | `#eff3f8` | Page canvas and PCB board background |
| `--elevated` | `var(--mask-raised)` | `#0f274a` | `#e2e9f2` | Stack cards, comparator columns, wizard panel, detail drawer |
| `--sunken` | `var(--mask-sunken)` | `#051225` | `#ffffff` | Pipeline schematic wells, starter CLI blocks, folder trees, filter inputs |
| `--border` | `var(--line)` / `var(--line-strong)` | `rgba(232,238,247,0.12)` | `rgba(15,46,92,0.14)` | Crisp 1px hairlines and structural separators |
| `--accent-1` | `var(--copper)` / `var(--copper-bright)` | `#d98c3b` | `#994f0d` | Active tabs, 45-degree signal traces, primary CTAs, focus rings |
| `--accent-2` | `var(--tin)` / `var(--ok)` | `#bcc6c2` / `#4fd08a` | `#76847e` / `#157340` | Studied/soldered completion pads, golden-pair indicators |

## Typography Pairing
- **Display**: `Bricolage Grotesque Variable` (`--font-display`, condensed width + bold tracking) for section and stack headings in sentence case.
- **Body**: `Atkinson Hyperlegible Next Variable` (`--font-body`, 16–17px, `1.6` line-height, max `72ch`) for architectural tradeoffs, decision guidance, and explanations.
- **Tabular Monospace**: `JetBrains Mono Variable` (`--font-mono`, `tabular-nums` / `tnum`) strictly for PCB reference codes (`S01`, `W04`, `M01`), latency/score readouts, starter CLI commands, and directory trees.

## Interactive Surface Map
1. **Board Header & Telemetry Strip**: Summarizes total stacks, 8 target categories, 7 runnable repo labs, compatibility rules, and the user's soldered study progress across stacks (persisted via Tracewise `useProgress`).
2. **Mode Switcher Bar** (4 genuine interactive workspaces):
   - **Explore Matrix**: Search + multi-facet filter by category (8 domains), team scale (`Solo`, `Startup`, `Enterprise`), difficulty, offline support, and cost profile; renders stack IC cards with ref codes, live signal pipeline preview, compare pin toggle, and study-complete solder pad.
   - **Decision Wizard ("What should I build?")**: 5-step interactive architecture selector (Target Platform -> Offline/Sync Need -> Team Language -> Scale/Traffic -> Hosting Model) that live-scores and ranks the top matching stacks with clear rationale and instant jump into the blueprint inspector.
   - **Side-by-Side Comparator**: Pin up to 3 stacks from anywhere and compare them layer-by-layer (Client, Server, DB, Auth, Hosting, 5-axis score bars, Choose Because, Switch When, Avoid If, and starter commands).
   - **Compatibility & Learning Path**: Golden pairings vs. broken anti-pattern warnings (filterable by verdict), the 9-layer anatomy glossary, and the 6-stage learning progression roadmap linking directly to the runnable `stack-atlas/` labs.
3. **Interactive Stack Blueprint Inspector (Slide-over / Split Panel)**:
   - Custom inline 45-degree PCB SVG **Signal-Flow Schematic** (`role="img"` + `<title>`) visualizing the selected stack's exact layers from Client to Runtime/Host with animated copper current pulse (honoring `prefers-reduced-motion`).
   - Step-by-step **Follow-a-Write Request Trace**, **Starter Folder Tree**, one-click copy **Bootstrap Commands**, verified official docs links, and Tracewise progress solder toggle.

## Selected UI Forge Stack
- **Framework**: React 19 + TypeScript + React Router (existing Tracewise stack — zero new dependencies installed per `AGENTS.md`).
- **Styling**: Tailwind CSS v4 utilities mapped to `src/styles/tokens.css` variables + Tracewise `BoardPanel` / `SectionRule` primitives.
- **Motion**: `motion/react` for restrained panel transitions and score-bar updates (`--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`), strictly honoring `prefers-reduced-motion`.
- **Icons & Graphics**: `lucide-react` icons + hand-authored 45-degree PCB SVG signal-flow diagram.

## References Sampled (UI Forge Dataset Part B)
- `S-02` (Linear): Dense developer-tool filter ergonomics, hairline surfaces, keyboard-friendly navigation, crisp tabular density.
- `C-01` (Figma): Product-as-visual interactive schematics where the diagram teaches the architecture directly.
- `C-02` (Stripe / Spell UI): Restrained technical documentation layout with copyable starter recipes and structured tradeoffs.

## Anti-AI-Slop Guardrails
- Uses ONLY Tracewise soldermask/copper/silkscreen CSS tokens — zero raw hex colors, zero artificial glow shadows, zero translucent blur overlays.
- Every single filter, wizard choice, compare toggle, copy command button, and study-solder checkbox mutates real state with accessible labels and visible `:focus-visible` copper rings.
- Zero external runtime assets or unverified URLs; all docs links point to real canonical documentation domains.
- Respects `prefers-reduced-motion` across all transitions and SVG trace pulses.
