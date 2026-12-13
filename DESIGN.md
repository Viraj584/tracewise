# DESIGN.md — Tracewise (Exploded Silicon Processor Atlas)

> Portable visual and interaction specification. Read this file before creating or modifying any UI component, page, or stylesheet.

**Design School / Reference Base:** Custom (Options 03 + 10 — Exploded processor and guided paths with Glacial `SW-139` and Silicon `SW-140` + Zero-Box Datum Architecture)
**Contract Reference:** `./design-contract.md`
**Last Updated:** 2026-12-12

---

## First visit and return visits

Lead with a direct path into computer engineering. Let learners inspect the five processor layers in any order. The compact view uses a shorter, unpinned scene. Preserve the Glacial default and all five selectable palettes. The table below describes the Silicon and Cleanroom variants.

The path finder starts with four binary switches or a pinned goal. Learners can choose a field and starting level. Show the next lesson first, keep prior skills available for review and expose the full graph on demand. Level changes leave completion records alone. The index groups destinations into Subjects, Practice, Resources and My study.

## Visual Direction & Atmosphere

- **Core intent:** Structure Tracewise as a precision 5-layer Exploded Silicon Processor (`L0..L4`) floating in open anodized obsidian-titanium space, with zero boxed cards or telemetry boxes — pure open-air typography, 1px hairline datum rules, interactive 3D wafer inspection, and smooth damped scroll choreography.
- **Primary mode:** Dark-first (`data-theme="dark"` default) with full light-mode cleanroom photolithography parity (`data-theme="light"`).
- **Surface philosophy:** Open ground (`#080d12`) structured strictly by 1px slate datum hairlines (`rgba(52,69,76,0.58)`), copper-gold active traces (`#f3a257`), and Antwarp Blue optical accents (`#007190` / `#2fa7c8`). Never wrap content in bordered card boxes unless rendering a floating modal dialog (`CommandPalette`, `AtlasIndexDrawer`).
- **Density target:** Spacious cinematic 360vh pinned 3D scroll showcase on desktop `/` (non-pinned compact interactive viewer on `<1024px` mobile); crisp unboxed editorial hairline ledgers on inner pages.
- **Hard bans:** Zero boxed information cards on landing or inner headers, zero violet/neon AI gradients, zero external `.hdr`/`.glb` CDN dependencies, zero scroll-wheel hijacking, zero loss of Tracewise content or routes.

## Color Tokens & Surface Elevation

| Token | Role | Light hex | Dark hex | Contrast / usage notes |
| :--- | :--- | :--- | :--- | :--- |
| `--mask` / `--ground` | Machined canvas (65% area) | `#f4f6f8` | `#080d12` | Open anodized obsidian-titanium / cleanroom sheet |
| `--mask-raised` / `--elevated` | Modal / dialog / subtle hover tint | `#e9eef2` | `#0f171f` | Modals and subtle row hover only (not boxed cards) |
| `--mask-sunken` | Recessed code block / search focus | `#e1e7ec` | `#05090d` | Code wells and active command rows |
| `--line` / `--border` | Structural `1px` datum hairlines | `rgba(52,69,76,0.22)` | `rgba(52,69,76,0.58)` | Derived from `SW-140` Slate `#34454c` |
| `--line-strong` | Input underlines, active rails | `rgba(52,69,76,0.45)` | `rgba(104,132,144,0.55)` | >=3:1 UI component contrast |
| `--silk` / `--ink` | Headings, primary copy, active icons | `#111a20` | `#eef2f5` | >16:1 primary contrast |
| `--silk-dim` | Descriptions, metadata, captions | `#34454c` | `#93a5b1` | >7:1 secondary contrast |
| `--copper` / `--accent-1` | Silicon copper traces, active wafer | `#b3621a` | `#f3a257` | `SW-140` Golden Yellow (dark) / AA copper (light) |
| `--copper-bright` | Specular edge highlight, hover CTA | `#964c0c` | `#ffbe7d` | Crisp warm metallic accent |
| `--tin` / `--signal` | Optical dielectric / Antwarp Blue | `#007190` | `#2fa7c8` (`#007190` 3D) | `SW-140` Antwarp Blue |
| `--ok` | Completed unit / verified state | `#1a7f52` | `#4fd495` | Paired with text/symbol |
| `--led` | Error / alert indicator | `#c8372d` | `#e0584d` | Never color-only |

## Typography Scale & Pairing

- **Display font:** `Bricolage Grotesque Variable` — weights `600, 700, 760`, tracking `-0.03em`, `text-wrap: balance`
- **UI Sans font:** `Atkinson Hyperlegible Next Variable` — weights `400, 500, 600`, `text-wrap: pretty`, max measure `54ch–65ch`
- **Tabular Mono font:** `JetBrains Mono Variable` — weights `400, 500`, uppercase `+0.08em` datum indices & `tabular-nums` for layer codes, explosion `%`, and progress ratios

## Component Patterns (Zero-Box Grammar)

- **Header (`Shell`):** `56px` translucent top rail with single bottom hairline; borderless icon+label controls separated by `1px` vertical dividers (`h-4 w-px bg-line`).
- **Page Headers (`PageHeader`) & Bands (`BoardPanel`):** Open full-width architectural datum bands (`border-y border-line`, zero side borders, zero rounded card backgrounds, zero drop shadows) with a leading copper-gold segment and Antwarp Blue diamond registration tick.
- **Signal Index Rows (`HomePage`, `ReposPage`, `AlgorithmsPage`):** Full-width horizontal hairline rows (`border-b border-line`, `min-h-[48px]`), flush `2px` bottom progress filaments, left hover copper accent tick — zero rectangular card borders.
- **Interactive 3D Processor (`ProcessorWorld`):** 5 clickable silicon wafers (`L0..L4`), pointer-drag inspection (`±0.55 rad` yaw, `±0.30 rad` pitch, zero wheel hijack), right-edge 5-wafer elevation scrubber, and `All subjects` direct jump.

## Depth & Motion Grammar

- **3D Smoothing:** Frame-rate-independent `THREE.MathUtils.damp(cur, target, 6.5, Math.min(dt, 0.05))` inside `useFrame` reading zero-rerender `worldMotion`.
- **Sticky Safety:** Zero `overflow: hidden/auto/scroll` or lingering `transform` on ancestors of sticky scroll stages (`tw-page-in` animates `opacity` only).
- **Reduced Motion:** Instant static interactive SVG `ProcessorElevationFallback` + linear 5-layer open-air stack; frozen footer oscilloscope.

## Learned Taste Rules

- **[2026-12-07] Home & Overall UI Architecture:** Never wrap landing-page telemetry, subject indices, or inner page headers/catalogs in bordered rectangular boxes or card grids. Use Option 03 (Exploded Processor Scroll UI) with a smooth, interactive 5-layer 3D silicon processor, open-air typography, 1px hairline datum rules, and hairline-separated horizontal signal rows. *Why:* User explicitly rejected boxed cards/telemetry and requested the Exploded Processor Scroll UI.
- **[2026-12-07] Navigation & Scroll-Reveal Interaction:** Remove the 11-link horizontal tab strip from the top bar completely. Keep the top HUD strictly minimal (logo, theme palette picker, Index drawer, Search, Pause 3D). On `/`, scrolling orbits and explodes the 3D processor with quiet minimal layer indices, revealing detailed module lists ONLY when the user interacts (clicks 3D wafer, clicks Inspect trigger, or selects a layer). *Why:* User explicitly requested Igloo.inc-style interaction-gated detail reveals without top tab clutter.
- **[2026-12-07] Physics, Particles & Multi-Palette Themes:** Drive the 3D exploded CPU with inertia-smoothed scroll + spring-mass wafer physics + click shockwave ripples + custom GLSL GPU particle streams, and expose 5 switchable Sanzo Wada engineering palettes (`silicon` SW-140, `glacial` SW-139, `wafer` SW-149, `blueprint` SW-155, `cleanroom` SW-140 Light) synchronized across CSS tokens and 3D materials. *Why:* User requested smoother exploding CPU, particle animation, object physics, multi-palette themes, and decorative consistency across all pages.

## Precision lab

Use a fixed orthographic view for algorithm lessons. Thin rounded wafers and circular nodes carry upright DOM or SVG labels. The blank face and recessed seam follow the user's silver tile reference. Use the active palette for state changes. Limit height changes to the pieces being worked on. Keep the diagram, narrated step, active pseudocode line and variable changes in sync. Playback starts paused and stops at the result by default. Reduced motion and missing WebGL use the same interactive lesson in a flat view.
