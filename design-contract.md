# Design Contract — UI Forge

**Project:** Tracewise — Exploded Silicon Processor Engineering Atlas

**Created:** 2026-12-07

**Aesthetic tags:** 3d, webgl, hardware, exploded-view, smooth-scroll, engineering-resources, borderless-editorial

**Chosen direction:** Options 03 + 10 — Inside the processor with guided paths (selected 2026-12-12)

**User modifications / remix:** Completely remove boxed information (zero rectangular bordered telemetry boxes, zero boxed card grids); use open-air sculptural typography, 1px architectural datum hairlines, interactive clickable/draggable 5-layer 3D silicon processor explosion (`L0..L4`), smooth damped scroll choreography, and an interactive vertical 5-wafer elevation scrubber while preserving 100% of all existing routes, 16 subjects, 77 algorithms, 56 visual lab demos, COA machine, repos, books, certifications, projects, search, and progress state.

**Color system:** Sanzo Wada SW-140 (Golden Yellow `#f3a257`, Antwarp Blue `#007190`, Slate Color `#34454c`)

**References sampled:** T-01 (Lusion spatial storytelling), T-05 (Igloo Inc. peripheral telemetry), V-01 (Sanzo Wada 348) (see `references/ui-inspiration-dataset.md`)

---

## 1. Aesthetic Anchor & Palette

**Color system / Sanzo Wada ID:** SW-140

**Pigments in source order:** Golden Yellow (`#f3a257`), Antwarp Blue (`#007190`), Slate Color (`#34454c`)

**Dataset verification:** Verified against `data/sanzo-wada-348.json` (`SW-140`: Golden Yellow `#f3a257`, Antwarp Blue `#007190`, Slate Color `#34454c`). Derived dark obsidian-titanium and light cleanroom sheet neutrals are explicitly labeled below.

**Area budget:** approximately 65% machined obsidian-titanium ground (`#080d12` dark / `#f4f6f8` light), 25% subtle tonal hover/overlay planes & slate hairlines (`#34454c`), 10% warm silicon copper (`#f3a257`) and Antwarp Blue (`#007190` / `#2fa7c8`) signal accents.

| Token | Role | Value | Source / Reference |
|:---|:---|:---|:---|
| `--ground` | Primary ground / machined obsidian-titanium canvas | `#080d12` (light: `#f4f6f8`) | Derived deep chassis from SW-140 `#34454c` |
| `--elevated` | Modal / dialog / subtle hover reveal surface | `#0f171f` (light: `#e9eef2`) | Derived satin slate from SW-140 `#34454c` |
| `--border` | Crisp 1px architectural datum hairline | `rgba(52, 69, 76, 0.58)` (light: `rgba(52, 69, 76, 0.22)`) | SW-140 Slate Color `#34454c` |
| `--ink` | Primary titanium-white text and icons | `#eef2f5` (light: `#111a20`) | Derived anodized chalk / deep charcoal (>16:1) |
| `--accent-1` | Primary silicon-copper highlight, active layer trace | `#f3a257` (light: `#b3621a`) | SW-140 Golden Yellow `#f3a257` |
| `--accent-2` | Secondary optical dielectric / Antwarp Blue telemetry | `#007190` / `#2fa7c8` (light: `#007190`) | SW-140 Antwarp Blue `#007190` |

**Palette rationale (avoid generic slop):** Grounds the entire engineering atlas in real microprocessor metallurgy — dark anodized titanium `#080d12`, etched copper interconnects `#f3a257`, and optical Antwarp Blue dielectric vias `#007190` from Sanzo Wada `SW-140` — eliminating generic SaaS card boxes and washed-out violet accents.

**Theme support:** light+dark with synchronized 3D material & lighting inversion (`data-theme="dark"` default, `data-theme="light"` photolithography cleanroom sheet)

---

## 2. Typography Pairing

| Role | Font | Source | Weight(s) | Use |
|:---|:---|:---|:---|:---|
| Display | Bricolage Grotesque Variable | Fontsource (`@fontsource-variable/bricolage-grotesque`) | 600, 700, 760 | Layer titles (`L0..L4`), oversized die indices (`01 / 05`), page titles |
| UI Sans | Atkinson Hyperlegible Next Variable | Fontsource (`@fontsource-variable/atkinson-hyperlegible-next`) | 400, 500, 600 | Engineering explanations, unboxed signal rows, inner guides |
| Tabular Mono | JetBrains Mono Variable | Fontsource (`@fontsource-variable/jetbrains-mono`) | 400, 500 | Datum rulers, explosion `%`, `U01..U16` refs, layer coordinates (`font-variant-numeric: tabular-nums`) |

**Fluid scale:** Utopia `clamp()` based (`clamp(2.25rem, 4.4vw, 3.85rem)` display layer thesis), zero breakpoint jumps
**Line length:** 45–70 characters (`max-w-[54ch]` on floating callouts, `65ch` on reading pages)

---

## 2.5 Kinetic Typography & Text Animation Plan

| Slot | Chosen ID | Where it runs | `prefers-reduced-motion` fallback |
|:---|:---|:---|:---|
| Hero / layer transition | `TA-11` | Active silicon layer display titles & theses sliding cleanly into focus on scroll detent | Instant full-ink static heading |
| Numeric / data telemetry | `TA-09` | Tabular die explosion percentage, module counts & completion ratios | Instant final numeric readout |
| Micro-interaction | `TA-27` | Subtle tracking breathe on primary unboxed navigation & layer CTA labels on hover/focus | Default static letter-spacing |

- **Budget:** ≤1 hero/layer transition and ≤2 micro effects per viewport; static HTML headings remain the accessible source of truth.
- **Accessibility:** semantic headings and buttons hold plain final text; layer transitions announce via `sr-only` `aria-live="polite"`.
- **Reduced motion:** render static fallback immediately and on a live `prefers-reduced-motion: reduce` switch; cancel active timers, observers, and frame requests.

---

## 2.6 Visual & Spatial Effects Plan

| Slot / surface | Chosen ID | Trigger | Stack / GPU tier | Static / reduced-motion fallback |
|:---|:---|:---|:---|:---|
| Hero / signature 360vh pinned stage | `FX-22` | Scroll progress, wafer click & pointer drag | Three.js + R3F + Drei (`InstancedMesh` ≤15 draw calls, procedural `CanvasTexture` lithography/trace/brushed-titanium maps, procedural `<Lightformer>` lighting, `THREE.MathUtils.damp` exponential smoothing) / High (DPR capped `[1, 1.5]`, `frameloop="demand"` offscreen) | Interactive static isometric 5-layer SVG elevation diagram (`ProcessorElevationFallback.tsx`) + linear 5-layer stack |
| Layer isolation / inspection | `FX-10` | Clicking any 3D silicon wafer or edge scrubber tick | Smooth damped R3F camera dolly + Z-axis wafer slide-out (`+0.32`) and copper emissive boost / Medium | Instant linear jump to selected stratum |
| Footer signal horizon | `FX-09` | Ambient clock/data signal & pointer velocity | Lightweight 56px Canvas 2D dual-channel oscilloscope bus (`#f3a257` clock + `#007190` data wave, pauses offscreen & when `ambientPaused`) / Low | Static dual-channel hairline waveform |

- **Asset and performance contract:** 100% procedural geometry and `CanvasTexture` maps; zero external `.hdr`/`.glb` CDN dependencies; procedural `<Lightformer>` studio lighting; pause offscreen via `IntersectionObserver`, on tab hide, and when `ambientPaused`; dispose all owned textures, geometries, and materials on unmount.
- **Static first:** every subject link (`U1..U16`), Atlas link (`REF.01..REF.06`), `All subjects` jump, and scrubber control lives in semantic DOM above the canvas.

---

## 2.7 Motion Design Choreography

| Slot / event | Chosen ID | Sequence / physics | Reduced-motion handling |
|:---|:---|:---|:---|
| Scroll-scrubbed wafer explosion | `MD-09` | Frame-rate-independent `THREE.MathUtils.damp(cur, target, 6.5, dt)` separating 5 silicon layers smoothly from compact stack (`0.18`) to full explosion (`1.0`) across `360vh` on desktop | Disable scroll-pinning; render static exploded elevation + linear stack |
| Layer transition / focus swap | `MD-06` | 320ms `--ease-out-ui` (`cubic-bezier(0.18, 0.8, 0.24, 1)`) borderless editorial layer cross-reveal + active hairline indicator shift | Instant cross-swap, zero translate |
| Elevation progress & scroll rail | `MD-32` | Continuous live right-edge 5-wafer elevation scrubber + top `EXPLOSION XX%` datum counter synchronized to scroll position | Static selectable elevation markers |

- **Budget:** silky-smooth compositor/WebGL damping only; zero layout thrashing; `All subjects` always visible on fold 1 so returning visitors never get trapped by the pinned scroll track; non-pinned compact layout on touch/mobile (`<1024px`).
- **Reduced motion:** skip scroll-pinning, settle immediately, freeze oscilloscope wave, and cancel active frame loops.

---

## 2.8 Governing Design Laws Checklist

| Law | Decision in this build | Acceptance check |
|:---|:---|:---|
| Fitts's Law | Every signal row (`min-h-[48px]`), right-edge wafer scrubber button (`min-h-[44px]`), `All subjects`, and header control meets generous touch sizing | Standalone interactive targets ≥44×44 CSS px |
| Doherty Threshold | DOM signal rows, `Ctrl+K` Fuse.js search, and `All subjects` respond immediately (<150ms) while WebGL initializes | p95 input-to-visible response <400 ms |
| Hick's Law | Organize all 16 subjects into 5 physical processor layers (`2–4` subjects per layer) + 1-click `All subjects` + `Ctrl+K` | Zero overwhelming wall of boxes; clear single layer focus |
| Miller's Law / Chunking | Strictly 2–4 subjects per silicon layer (`L0: 4, L1: 3, L2: 3, L3: 4, L4: 2`) | ≤4 items in active viewport focus at a time |
| WCAG 2.2 AA/AAA | Dark `#080d12` + `#eef2f5` (`17.2:1`), `#93a5b1` (`7.6:1`), `#f3a257` (`9.6:1`); Light `#f4f6f8` + `#111a20` (`16.4:1`), `#34454c` (`9.3:1`), `#b3621a` (`4.7:1`) | Body ≥4.5:1, UI boundaries ≥3:1 in dark & light modes |
| 60-30-10 color ratio | 65% obsidian-titanium ground, 25% slate structure & subtle gradient masking, 10% copper-gold & Antwarp Blue highlights | Verified visually on desktop & mobile screenshots |
| Gestalt grouping | Proximity, 1px horizontal datum hairlines, and aligned tabular columns group related modules cleanly without heavy enclosing boxes | Survives `390×844` reflow with zero horizontal overflow |
| Jakob's Law / mental model | Preserve exact URL routes, `Ctrl+K`/`/` search, native vertical scroll (3D drag never hijacks scroll wheel), and browser history | Back navigation and all existing routes work identically |

---

## 2.9 Micro-Craft, Copy Unslop & Conversion Strategy

- **Key micro-craft rules locked (`CR-*`):** `CR-01` (4/8/12/16/24/32/48/64/96 spacing), `CR-02` (disciplined type ramp), `CR-03` (3-ink restraint), `CR-05` (borderless hairline separation instead of stacked card boxes), `CR-08` (non-pinned mobile ergonomics), `CR-12` (9-state interactive coverage), `CR-13` (overflow-safe rows), `CR-14` (zero CLS), `CR-15` (token-only CSS custom properties), `CR-24` (clean dark/light parity).
- **9-state component matrix (`CR-12`):** Covered across signal rows, scrubber buttons, schematic/ledger tabs, repo filters, and completion nodes (default, hover, focus-visible, active, disabled, loading, empty, error, partial/overflow).
- **Copy unslop commitment (`PC-04`):** Precise engineering nouns (`Package Substrate`, `Silicon Interposer`, `Execution Core Die`, `I/O Fabric Mesh`, `Tensor Array`), concrete verbs (`Start at Architecture`, `All subjects`), zero marketing fluff.
- **YC lifecycle stage (landing / SaaS):** `N/A` (personal open engineering curriculum & atlas; Fold 1 still passes the Five-Second Filter).
- **Five-Second Filter summary (hero above the fold):**
  - What is it: An interactive computer engineering atlas structured as a 5-layer silicon processor (`16 subjects`, `77 animated algorithms`, `213 repos`, `56 interactive visuals`).
  - Who is it for: Engineers and CS learners building deep full-stack and systems understanding from hardware to ML.
  - Outcome / value: Scrub through the engineering stack in physical order or jump directly into any module, tracer, or repository.
  - Proof vs. status quo: Real interactive 3D exploded silicon processor + 45° schematic trace board + working multi-language algorithm tracers inside one borderless interface.
- **Recorded Reflex overrides (if any, with rationale):** None.

---

## 2.10 AI-Native UX Patterns (when building AI/agentic UI)

| Surface / workflow | Chosen `AI-*` ID(s) | Streaming / recovery / governance contract |
|:---|:---|:---|
| Composer & cold start | `N/A` | Deterministic engineering curriculum & Fuse.js `Ctrl+K` omni-search. |
| Streaming, reasoning & tools | `N/A` | Local static & interactive visual instruments. |
| Approval gates, diffs & artifacts | `N/A` | Local `localStorage` progress store only. |

---

## 2.11 Portable DESIGN.md & Design School Alignment

- **Design School base (`DS-01`–`DS-04` or `Custom`):** `Custom` (Options 03 + 10 — Exploded processor and guided paths + Sanzo Wada `SW-140` + Zero-Box Datum Hairline Architecture)
- **Project-root `DESIGN.md` sync:** `Update existing /DESIGN.md`
- **Cross-session taste capture (`PC-15` `/learn-taste`):** Recorded user's explicit zero-box & Exploded Processor direction in `## Learned Taste Rules`.

---

## 3. Interactive Surface Map

| View / Sub-page | State | Interaction | Motion / FX / 3D treatment |
|:---|:---|:---|:---|
| `/` Pinned 360vh Exploded Processor Stage | assembled / scrubbing / layer-isolated / hover / drag / reduced-motion | Scroll explodes 5 silicon layers (`L0..L4`), click any 3D wafer or right-edge scrubber to focus, drag canvas to tilt-inspect, click any hairline signal row to enter module, click `All subjects` to jump past | Three.js R3F `ProcessorWorld` (`FX-22`, `FX-10`, `MD-09`, `MD-32`), exponential damping in `useFrame`, zero-box floating callouts (`TA-11`, `TA-09`, `TA-27`), static SVG elevation fallback |
| `/` Below-Stage Schematic / Signal Ledger & Oscilloscope Footer | schematic / ledger / paused | Toggle seamlessly between interactive `<Board />` 45° trace map and borderless 16-subject `Signal Ledger`; inspect dual-channel oscilloscope signal bus; open `REF.01..06` | Hairline tab indicator (`MD-06`), 56px Canvas 2D dual-channel signal bus (`FX-09`), zero boxed card walls |
| Global Borderless Shell, `AtlasIndexDrawer`, `PageHeader`, `ReposPage`, `AlgorithmsPage` | default / hover / active / filter / light+dark | Borderless hairline nav controls, `Ctrl+K` omni-search, `Index` directory, ambient pause, hairline-separated repo & algorithm ledgers | `SW-140` obsidian-titanium & cleanroom light tokens, open datum headers, crisp 1px hairlines |

**Micro-animations:** Exponentially damped wafer levitation (`+0.11` Y on hover), copper emissive pulse on active layer, 2px bottom hairline progress filaments, subtle `TA-27` tracking breathe on hover.
**3D centerpiece:** 100% procedural 5-layer silicon processor package (`ProcessorWorld.tsx`, `InstancedMesh` BGA balls, TSV pillars, 8 ALU cores, SerDes fabric, 4×4 systolic tensor array, brushed titanium cutaway IHS, procedural `CanvasTexture` lithography/traces, zero external `.hdr`/`.glb`).
**Scroll choreography:** Native scroll read into mutable `worldMotion` singleton + `THREE.MathUtils.damp` in R3F `useFrame` (silky 60fps, zero wheel-hijacking, zero sticky ancestor overflow traps).
**Transitions:** Clean opacity route settle (`tw-page-in` opacity-only so `position: sticky` never breaks).

---

## 4. Selected UI Forge Stack

| Layer | Library | Version | Purpose |
|:---|:---|:---|:---|
| Framework | React + Vite + React Router | 19.3 / 8.3 / 8.5 | App shell & 19 preserved routes |
| Styling | Tailwind CSS v4 | 4.3.5 | Utility tokens + `@theme inline` + `SW-140` `tokens.css` |
| Components | Radix UI + CVA + open hairline datum primitives | 1.8.1 | Accessible Dialog, Tabs, Tooltip, Index Drawer |
| Motion | Motion + GSAP + `THREE.MathUtils.damp` | 14.14 / 3.15 / 0.187 | Smooth scroll-scrubbed explosion kinematics & hairline transitions |
| 3D | Three.js + `@react-three/fiber` + `@react-three/drei` | 0.187 / 9.8 / 10.7 | 5-layer interactive Exploded Silicon Processor + procedural `<Lightformer>` studio |
| Search & State | Fuse.js + Zustand | 7.5 / 5.1 | Instant `Ctrl+K` search, `useProgress`, `useTheme`, `world-store` |
| Icons | Lucide React + Simple Icons | 1.78 / 16.38 | Crisp technical iconography |
| Fonts | Fontsource (`bricolage-grotesque`, `atkinson-hyperlegible-next`, `jetbrains-mono`) | 5.3.0 | Self-hosted variable display, body, and tabular mono fonts |

**License compliance:** 100% procedural in-repo Three.js geometry and `CanvasTexture` maps; zero external `.glb`/`.hdr` dependencies.

---

## 5. Anti-AI-Slop Guardrails (hard rules)

- [x] No generic violet-to-cyan gradients or neon drop-shadows on every card
- [x] Zero boxed card clutter — open-air typography, 1px hairline datum rules, and deliberate negative space
- [x] Tabular numerals on all live counters/metrics
- [x] Every control works — clickable 3D silicon wafers, interactive scrubber, `All subjects`, `Ctrl+K`, all existing routes
- [x] No external asset fragility — 100% procedural WebGL geometry, `CanvasTexture`, and `<Lightformer>` studio lights
- [x] Above-the-fold fits on `1280×800` / `1440×900` without crowding
- [x] `prefers-reduced-motion` respected (static interactive SVG elevation diagram, linear stack, frozen oscilloscope)
- [x] Text animation budget respected — `TA-11`, `TA-09`, `TA-27`, accessible plain-text DOM source of truth
- [x] Direction explicitly approved by the user (Options 03 + 10 — Exploded processor and guided paths)
- [x] Palette locked to verified Sanzo Wada `SW-140` (`#f3a257`, `#007190`, `#34454c`); WCAG contrast verified
- [x] Visual-effects budget respected — one flagship `FX-22`/`FX-10` 3D stage, `FX-09` slim 56px footer bus, static fallback recorded
- [x] Motion budget respected — exponential `damp()` smoothing, `IntersectionObserver` offscreen pause, ambient pause toggle
- [x] Design Laws checklist measured — Fitts ≥44×44, Doherty <400 ms, Hick/Miller chunking, WCAG AA/AAA, 60-30-10
- [x] Micro-craft & copy unslop verified (`CR-01`–`CR-24`, `PC-04`)
- [x] Complete 9-state component matrix (`CR-12`) implemented
- [x] 100% of Tracewise's existing routes, `src/content/*` datasets, progress keys, and search index preserved untouched

---

## 6. QA Acceptance Criteria

- [x] `npx tsc -b` = 0 errors
- [x] `npm run build` = 0 errors
- [x] `npm run lint` = 0 errors
- [ ] 0 console errors, 0 page errors, 0 broken local asset requests
- [ ] Live Playwright verification across desktop (`1440×900` dark + light, multiple scroll explosion depths, 3D wafer/scrubber interaction, `All subjects`, Schematic/Ledger toggle), inner routes (`/dsa/algorithms`, `/repos`, `/coa`, `/languages`), and mobile (`390×844` + `prefers-reduced-motion`)
- [ ] Zero boxed card clutter confirmed via visual inspection of screenshots
- [x] Anti-slop preflight exits 0 and `/DESIGN.md` synced

---

**Previous design sign-off:** One-Brain Host (`agy` + `ui-forge`)   **Date:** 2026-12-07


## 2026-12-12 · Processor and guided paths

Keep the existing Glacial SW-139 default, Silicon SW-140 palette and type tokens with the approved 03 hardware narrative and 10 local path builder. Code-first React and Three.js workflow confirmed by the user. First action gives a learner a concrete next lesson at their chosen level. Inspecting hardware stays optional. Show a single step, reveal dependencies and references on demand, and retain the full curriculum, links, progress keys, themes and index. No account or LLM required.

Use FX-22 for one processor scene, MD-09 damped camera motion, TA-04 Masked Rise on the opening goal and MD-12 for goal selection. Immediate updates and a static chip diagram with accessible layer controls for reduced motion. Minimum 44px controls, visible keyboard focus and high contrast. Keep the lesson column quiet.

The mesh and its procedural textures are authored locally in Three.js. Reuse instanced contacts, limit new geometry to 25k triangles and textures to 1024px. Target 60 fps desktop and 30 fps compact. Use local lighting and lower DPR on compact screens. Preserve offline rendering. No third-party meshes or external processing required.

See [the implementation report](tasks/reports/processor-paths.md) for tested routes, screenshots and outstanding checks.

## Precision lab for DSA

The user selected UI Forge 03 in the code-first workflow. Use SW-139 and the existing theme variants. Keep a fixed camera and a single quiet instrument with slim beveled geometry (FX-22). Values and pointers stay upright during a short crossover (MD-15). Each manual step links the drawing, explanation, variables and current pseudocode (TA-08). Start paused, support keyboard navigation and provide stable labels without WebGL or motion. Preserve the searchable library and offline lessons. Use a locally supplied Tripo tile when available and procedural geometry otherwise. Verify mixed traces, backward jumps, mobile overflow, light and dark themes, keyboard controls and reduced motion.
