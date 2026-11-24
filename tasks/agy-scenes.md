# Task: rendered 3D scenes for "Part 2: The working machine" (ids `scenes-a`, `scenes-b`)

The Architecture section is getting a Part 2 that explains how a real computer works: how the CPU, RAM, SSD and GPU work internally and how they talk to each other. Every major idea gets a **real-time rendered 3D scene** (three.js via @react-three/fiber + @react-three/drei, already installed; `gsap` and `motion` also available). This is the showpiece of the app — it must look hand-crafted, not like a demo of primitives.

Read first: `BRIEF.md` (design language), `AGENTS.md`, `.design-skills/skills/react-three-fiber/SKILL.md`, `src/visuals/qubit.tsx` (existing R3F visual: in-viewport gating, reduced-motion, error boundary), `src/features/coa/SceneSlot.tsx` (how scenes are hosted), `src/features/coa/scenes/ids.ts` (the scene list with what each must show).

## Files you own
- `src/features/coa/scenes/<scene-id>.tsx` — one file per scene, `export default function Scene(props: SceneProps)` (import `SceneProps` type from `../SceneSlot`). File name = scene id exactly. The registry picks files up by glob; do NOT edit `registry.ts`, `ids.ts` or `SceneSlot.tsx`.
- `src/features/coa/scenes/kit/*` — shared 3D building blocks (materials, PCB substrate, chip package, DIMM, trace/bus with travelling data packets, labels, camera rig, playback controls, step captions). scenes-a creates the kit first; scenes-b reuses and may add files to it (new files only — don't rewrite kit files scenes-a made; coordinate by adding).
- `src/features/coa/scenes/ExplorerPage.tsx` (scenes-a only) — default-exported page served at `/coa/explore`: a full-width interactive 3D motherboard. Orbit/zoom (clamped), hover highlights a component with its name, click focuses the camera on it (smooth fly-to) and shows a side panel: what it is, 3 key facts, and links to the Part 2 chapters (`/coa/machine-cpu`, `/coa/machine-memory`, `/coa/machine-storage`, `/coa/machine-gpu`, `/coa/machine-io`, `/coa/machine-software`, `/coa/machine-map`, `/coa/machine-journeys`). A "Run a journey" control animates data packets along the real buses for: key press, opening a file, rendering a frame. Use `PageHeader` from `@/components/ui/page`.

## Split
- scenes-a: kit, ExplorerPage, `motherboard`, `cpu-die`, `ooo-core`, `cache-hierarchy`, `dram-bank`, `virtual-memory`.
- scenes-b: `ssd-nand`, `gpu-sm`, `pcie-dma`, `boot-sequence`, `syscall-journey`, `keypress-to-pixel`. Wait for `kit/` to exist (poll the filesystem; meanwhile design your scenes) or build any piece you need as a new kit file.

## Every scene must
- Be a **stepped explainer**: 4–8 named steps with a caption each (what is physically happening, with real numbers where honest), play/pause, previous/next, step dots, and autoplay when in viewport. Caption text is real HTML below/over the canvas (accessible), and the canvas has `role="img"` + `aria-label` summarising the scene.
- Animate the actual mechanism — data packets/charges moving along buses, rows activating, NAND cells charging, warps issuing — not just rotating objects. Camera moves between steps (smooth eased fly-to) to frame what matters.
- Look like hardware: PBR materials (`meshStandardMaterial`/`meshPhysicalMaterial`), blue soldermask substrate, copper/gold traces, black epoxy packages with silkscreen-like labels (drei `Text`), solder balls/pins where seen, soft environment lighting (drei `Environment` with a built-in preset is fine, or lightformers), contact shadows. Glow for live signals via emissive copper (`--copper`-like) — optional bloom only if it stays cheap.
- Read colours from CSS tokens at mount (`getComputedStyle(document.documentElement).getPropertyValue('--copper')` etc.) so the light/dark theme and the blue board apply. No other raw hex except metal/gold material constants.
- Performance: `frameloop="demand"` or pause rendering when out of viewport (see `useInViewport` in `src/visuals/useVisualTimeline.ts`); `dpr={[1, 1.75]}`; instanced meshes for repeated cells (DRAM, NAND, SM lanes); no external model/texture downloads (procedural geometry only); keep each scene file ≤ ~600 lines.
- `prefers-reduced-motion`: no autoplay, no camera flights (cut instead), static step states still fully explanatory.
- Responsive: 16:9 on desktop, taller (4:5) under 640px; `compact` prop = smaller, no side text.
- Never crash: guard WebGL unavailability with a static fallback (the step captions as a list).

## Gate
- `npx tsc --noEmit -p tsconfig.app.json` and `npx oxlint src/features/coa/scenes` clean for your files.
- Load each scene in the running dev server (`http://localhost:5199/coa/...`) if you can; otherwise, at minimum, render-test via `npm run build`.
- Write `tasks/reports/<task-id>.md` with what each scene shows and any limitations.
