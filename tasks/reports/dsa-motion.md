# Precision lab delivery

Tracewise now uses the same player for all 77 algorithm walkthroughs and shares the drawing stage with Algorithm Race. Open `/dsa/algorithms` to filter by name, topic, level or local favorites. Start with `/dsa/algorithms/bubble-sort` and advance twice to see a comparison followed by a swap. Digit DP at step 7 shows five outgoing dependencies.

## Learning and motion

Playback starts paused, with looping off. Use the arrows to step, K to play or pause, and Home or End to jump while the player has focus. The slider, active line, variable changes and explanation follow a single recorded step. Executed lines cycle through their occurrences. The 17 editable algorithms support presets, random values and validated input. The remaining lessons use their prepared examples.

One lazy, demand-driven orthographic canvas renders instanced wafers and circular nodes per stage. Text and diagram edges stay in DOM and SVG. Flat mode retains the controls. Reduced motion pauses automatic playback and switches the renderer. Algorithm fixes cover search bounds, unreachable windows, duplicate values, queue identity, sequence explanations and missing code highlights.

The Tripo preview showed a hinged computer in place of the original blank tile. The user could not export it. The local model uses the silver tile reference, with a bevel and recessed seam. [Reusable GLB](../media/dsa-motion/tracewise-wafer.glb) has 188 triangles, one mesh, 6,816 bytes and a 10 × 10 × 1 footprint and thickness. Three.js loaded the export and verified the proportions. The site generates this geometry locally so no model download or Tripo key is required.

## Verification

- UI Forge preflight, app type check, production build, scoped lint and git diff whitespace checks passed. Project lint has 41 warnings outside the changed files. Vite warns about the shared Three.js chunk size.
- `node --import tsx scripts/check-tracers.ts` passed all 77 catalog entries. `node --import tsx scripts/check-dsa-inputs.ts` passed 1,655 default steps and 314 custom cases. All default steps have a nonblank linked pseudocode line.
- The production server-rendered flat view emitted all 31,374 expected pieces across the 1,655 frames. This covers DOM output only.
- The local browser test is `node scripts/check-dsa.mjs` after a production build. It checks playback, editing, favorites, five viewport sizes, mixed diagrams, themes, race mode and fallbacks. Chromium startup and a loopback preview server were blocked in the workspace sandbox, so visual placement, runtime interactions and frame rate remain unverified.

## Review

One-Brain assigned the host and 14 external reviewers. Nine external reviews completed. Antigravity lacked credits, Kiro lacked a login, and Vibe, Kilo and Aider timed out. The later independent Cursor audit could not open its local socket. Three local agents worked on the library, surface rendering and trace validation. No dependency changes, publication or Git history changes were made.
