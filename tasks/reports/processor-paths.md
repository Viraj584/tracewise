# Tracewise · Processor and guided paths

The selected UI Forge directions combine 03 and 10. The code-first implementation uses existing React, React Router and Three.js dependencies. All work is local to the existing checkout at commit `cbd8d7a`. Previous edits are preserved. No packages or Git history changed.

## What changed

- The home scene separates five processor layers over 360 viewport heights on desktop. The camera fits the active stack to the available space. Its animation and particle phases follow frame time. The renderer uses beveled silicon, plated contacts, etched chips, local studio lighting and a lower render budget on phones. Selecting a subject highlights its bank of contacts.
- A direct path finder bypasses the scene. Users who are new to computing get a four-switch binary exercise and three fundamentals lessons. The 27 roadmaps have four starting levels, prerequisite review, lesson suggestions, pinning and a next step on the home page. Skipping ahead never marks work complete.
- The index groups existing destinations by what the learner wants to do. Extra reading, reference material, project details and the complete graph stay accessible on demand. Each skill shows a suggested learning resource. The new exercise links are searchable by title and activity.
- The 66 new exercises cover all roadmaps plus architecture, hardware, Linux, Git, algorithms and languages. Each subject gets a first exercise and an expert challenge. See [source links and activities](../../src/content/domain-resources.ts).
- The original procedural processor was extended locally. No Tripo assets, account access or billable generation were required.

## Checks

- TypeScript, Vite production build, content validator, UI Forge preflight and whitespace checks passed. Lint exited successfully with 44 warnings. Vite flagged the Three.js chunk at 1,030.56 kB before gzip.
- `node --import tsx scripts/check-planner.ts` verified 108 roadmap and level combinations, progress, optional prerequisites, 27 catalog sequences and 66 distinct HTTPS resources. This checks link structure and placement. It does not monitor external sites.
- `node scripts/check-processor.mjs` ran against a local production preview in Chromium at 1440×900, 1280×800, 768×1024, 390×844 and 320×568. All 29 captures passed viewport width checks. No browser or HTTP errors were recorded. Coverage includes keyboard inspection, X-ray, the practice index, binary exercise, expert preview, roadmap and lesson views, deep links, reduced motion, saved goals and offline navigation after a visit.
- The first mock-host test could not register a service worker. The real loopback preview fixed that test limitation. The final native radio input refactor and clearing of hover state were typechecked, linted and built after those captures. Physical-device frame rates and every palette were not measured.

## Coordination

One-Brain recorded the read-only review plan in `.one-brain/tracewise-next.json`. Host run `tw-host-review` completed six external reviews (Cursor/Grok, Copilot, Qwen, OpenCode, Kilo and Aider). The other eight workers hit quotas, availability, timeout or handoff errors. Three in-session specialists handled design and planner logic, resource research and 3D rendering. The lead integrated the changes and performed the checks.

Browser artifacts are in `.one-brain/processor-check/`. The production output is in `dist/`. No remote publication was attempted.
