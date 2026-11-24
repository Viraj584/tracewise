# Report: `scenes-a` — 3D hardware kit, ExplorerPage, and Part 2 scenes (first 6)

## What was built

### Shared 3D hardware kit (`src/features/coa/scenes/kit/`)
- `tokens.ts`: Reads CSS variables (`--mask`, `--mask-raised`, `--mask-sunken`, `--silk`, `--silk-dim`, `--copper`, `--copper-bright`, `--tin`, `--led`, `--chip`, `--chip-edge`, `--chip-ink`) from `document.documentElement` via `useSceneTheme()` with a `MutationObserver` on `data-theme` so light/dark switches propagate immediately to Three.js materials. Also provides physical metal finish constants (`METALS`), `useReducedMotionPref()`, `useInViewport()`, and `isWebglAvailable()`.
- `lighting.tsx`: 100% offline procedural workbench lighting (`<Environment resolution={256} frames={1}>` with `<Lightformer>` panels, directional key/fill/rim lights, and single-frame baked `<ContactShadows>`). Zero remote HDRI downloads.
- `CameraRig.tsx`: Clamped `OrbitControls` with cubic ease-out fly-to between steps or inspected components; cancels cleanly on pointer drag and cuts immediately under `prefers-reduced-motion`.
- `hardware.tsx`: Reusable procedural PBR hardware components — `PcbBoard` (clearcoat soldermask + FR-4 fiberglass core + corner mounting vias), `ChipPackage` (matte epoxy body, chamfered rim, optional nickel IHS, pin-1 dot, instanced QFP/BGA pins), `TraceBus` (45°-routed copper lanes + endpoint vias + instanced animated travelling packets), `DimmModule` (DDR5 stick with keyed gold edge fingers, 8 DRAM ICs, PMIC), `Heatsink` (finned aluminum), `SmdArray` (instanced ceramic MLCCs with solder end-caps), `ViaPad`, and `SilkLabel` (100% offline high-DPI `CanvasTexture` rendered in `JetBrains Mono Variable` — avoids `troika-three-text`'s CDN font fetch and `.woff2` rejection).
- `SceneShell.tsx`: Shared stepped-explainer shell with responsive framing (`aspect-[4/5]` below 640px, `aspect-video` on desktop, compact mode support), viewport-gated autoplay & `frameloop` (`always` when visible and motion enabled, `demand` offscreen or under `prefers-reduced-motion`), keyboard Left/Right stepping, Play/Pause/Prev/Next/step-dot controls, accessible HTML captions below the canvas, `role="img"` + `aria-label`, and `WebglErrorBoundary` + `SceneStaticFallback`.
- `MotherboardAssembly.tsx`: Shared procedural ATX motherboard used by both `motherboard.tsx` and `ExplorerPage.tsx`.
- `index.ts`: Barrel exports consumed by both `scenes-a` and `scenes-b`.

### Interactive explorer (`src/features/coa/scenes/ExplorerPage.tsx`)
- Default-exported page served at `/coa/explore` using `PageHeader`.
- Full-width interactive 3D motherboard with clamped orbit/zoom, hover highlight readout pill, click-to-focus smooth camera fly-to, keyboard-accessible component focus buttons, and side inspector panel showing a description, 3 honest hardware facts, and links to all Part 2 chapters.
- "Run a journey" live bus packet traces for **Key press**, **Opening a file**, and **Rendering a frame**, plus Reset view and WebGL fallback.

### Six stepped 3D scenes (`src/features/coa/scenes/`)
1. **`motherboard.tsx`** (6 steps): Exploded topology lifting CPU/DIMMs/GPU/M.2/chipset heatsink off their sockets (revealing gold LGA pins and connectors), VRM 12 V → ~1.1 V power planes, dual-channel DDR5 bus, direct PCIe x16 GPU link, M.2 NVMe PCIe x4 link, and chipset DMI / rear I/O fabric.
2. **`cpu-die.tsx`** (6 steps): Packaged processor on LGA substrate with SMD decoupling caps; nickel IHS slides aside to reveal the bare silicon die with 8 symmetric cores (`C0–C7`), private L1/L2 SRAM blocks, 4 shared L3 slices on an animated bidirectional ring interconnect, dual DDR5 IMC, and PCIe I/O complex.
3. **`ooo-core.tsx`** (7 steps): Full out-of-order superscalar core floorplan — Fetch + branch predictor, 4-wide Decode vs µop cache shortcut, Register Rename (RAT), instanced 24-slot Reorder Buffer (ROB) showing in-flight vs retired entries, Scheduler/IQ, 6 parallel execution ports (`P0–P5`) with non-sequential activity pulses, bypass forwarding loop, and in-order Retire.
4. **`cache-hierarchy.tsx`** (6 steps): Physical latency-spaced corridor from Registers (~0.3 ns) → L1 (~1 ns) → L2 (~4 ns) → L3 (~12 ns) on silicon die across the motherboard bus to DDR5 DRAM (~70–100 ns); animates a load missing down to DRAM, a 64-byte cache-line burst filling back through L3/L2/L1, and a warm L1 hit via spatial locality.
5. **`dram-bank.tsx`** (6 steps): Instanced 8 × 12 1T1C trench capacitor grid with dynamic charge height, Row Decoder driving 8 horizontal wordlines, 12 vertical bitlines feeding 12 differential sense amplifiers, Column Mux, and DQ data bus — animating destructive row activate (`ACT`), sense-amp latch & restore, `CAS` column burst, `PRE` equalization, and periodic refresh waves.
6. **`virtual-memory.tsx`** (6 steps): Segmented 48-bit virtual address bar (`9+9+9+9+12`), TLB hit fast path straight to physical RAM, TLB miss triggering `CR3` → 4-level terraced page walk (`PML4 → PDPT → PD → PT`), physical 4 KB frame resolution & TLB fill, and `#PF` trap LED loading a missing page from the NVMe SSD swap module.

## Verification
- `npx tsc --noEmit -p tsconfig.app.json`: passed cleanly (0 errors).
- `npx oxlint` on all `scenes-a` files: 0 errors (only 2 `jsx-a11y(prefer-tag-over-role)` warnings for `role="img"` on `<Canvas>`, which is explicitly required by the task brief).
- `npx vite build`: succeeded cleanly.
- Playwright headless Chromium (SwiftShader WebGL) render tests: verified `/coa/explore` (overview, Key press journey, CPU focus) and all 6 scenes (`motherboard`, `cpu-die`, `ooo-core`, `cache-hierarchy`, `dram-bank`, `virtual-memory`) — all rendered cleanly with `0` console/page errors and `0` external network requests.

## Known issues / notes for lead
- **`SceneSlot.tsx` + `registry.ts` nested `React.lazy` issue (lead-owned files, untouched):** When loading a lesson route with a `SceneSlot` (e.g. `/coa/machine-map/board-map`), React 19 throws error `#306` (`Element type is invalid ... got: object`) because `registry.ts` wraps each scene with `lazy(load)` and `SceneSlot.tsx` wraps that `LazyExoticComponent` inside a second `lazy(async () => ({ default: S }))`. Changing `SceneSlot.tsx` line 19 to return a thin wrapper component (e.g. `return { default: S ? (p: SceneProps) => <S {...p} /> : () => <Fallback id={id} /> }`) or storing loader functions in `registry.ts` will resolve this across all Part 2 lesson pages immediately.
- **`SilkLabel` implementation note:** `@react-three/drei`'s `<Text>` (`troika-three-text`) does not support `.woff2` font files and otherwise fetches fonts from a remote CDN. `SilkLabel` uses synchronous high-DPI `CanvasTexture` decals rendered in the bundled `JetBrains Mono Variable` font so every label stays crisp, zero-Suspense, and 100% offline.
