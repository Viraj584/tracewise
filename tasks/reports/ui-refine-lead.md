# Report: UI refinement + UI-craft repo catalog (lead)

## What was built

### Fabrication surface system
- `src/styles/tokens.css`: added fabrication tokens for both themes — substrate depth (`--mask-deep`), raised-panel highlight, faint silkscreen, deep/soft copper, glow, tin highlight, bevels, drill dots, etch lines, panel shadow.
- `src/index.css`: global substrate (copper pour at the top edge + 22px drill grid, fixed attachment), thin themed scrollbar, and reusable surface classes (`.board-panel`, `.board-drill`, `.board-hatch`, `.copper-bus`, `.tw-page-in`). All motion respects `prefers-reduced-motion`.
- New `src/components/ui/board.tsx`: `BoardPanel` (raised panel, drill field, corner vias, copper bus), `SectionRule` (copper trace ending in a via), `Via`, `LegendRow`.
- `src/components/ui/page.tsx`: `PageHeader` rewritten as a silkscreen legend plate with a copper trace under the text; every page that uses it is decorated in one place.
- `src/app/Shell.tsx`: copper bus hairline on the header, active nav gets a copper underline plus a via sitting on the bus, page transition is the only page-level motion.
- `src/features/board/HomePage.tsx`: hero is now a board panel with a live legend (`start at`, `subjects`, `pads soldered`, `board rev`).
- `src/content/repos.ts` + `src/features/repos/ReposPage.tsx`: new `design` group, "UI craft and motion", with a group lede and tag.

### Delegated work
- **Codex** refined `CertificationsPage`, `LibraryPage` and `ProjectsPage` onto the new primitives (section rules, framed table, hover rails, active via, filtered counts). See `tasks/reports/ui-refine-codex.md`.
- **agy** wrote and verified `tasks/repos/ui-tools.json`: 6 sections, 40 repositories, each checked with `git ls-remote --exit-code`. See `tasks/reports/ui-tools-agy.md`. The lead merged it into `src/content/repos.json` (sections inserted between the learn and AI groups).

### Catalog size
- Repos: 173 → 213 entries (40 new), 28 sections, no orphaned section ids. One intentional duplicate: `shadcn-ui/ui` appears once as a component library and once as an official agent skill, with different guidance.

## Mobile fixes found during QA
- Repos, Projects, Library and Algorithms used a single implicit grid column on phones; long unbreakable content stretched the track and the page. Set `grid-cols-[minmax(0,1fr)]` explicitly before the `lg:` template (matching the existing Languages page fix).
- Project filter button groups now wrap instead of overflowing 10px.
- Inline `code` in `Rich` and repo highlight chips now break long commands instead of widening the card.
- Repos/Projects/Algorithms: horizontal overflow at 390px reduced from 2375 / 10 / 1173 px to 0.

## Verification (real output)
- `npx tsc --noEmit -p tsconfig.app.json` → pass.
- `npm run lint` → exit 0, warnings only, none in the changed decoration files.
- `npm run build` → pass in 2.28s (existing chunk-size warning unchanged).
- Playwright audit of 13 routes at 1440×1000 and 390×844: one `h1` per page, 0 horizontal overflow, 0 console/page errors.
- A11y heuristics on the same routes: no duplicate ids, no unnamed buttons/links, no missing `img alt`.
- Both themes checked at runtime: panel gradients, via fills and the copper bus resolve in dark and light; reduced-motion disables the page-in animation.
- All 40 new repos verified to exist (40/40), JSON parses, 6 design sections, 213 entries, no unresolved section references.

## Screenshots
`tasks/media/ui-refine/`: home (dark/light), repos (dark/light), library, certifications, projects, languages, mobile home and mobile repos.

## Known issues / notes
- I cannot view images in this session; layout was verified through the DOM (overflow, headings, console, computed styles), so the screenshots are there for a human eye pass.
- `vite build` still warns about chunks over 500 kB (guides ~1.73 MB, index ~5.37 MB). Pre-existing, unrelated to this change.
- New copy avoids invented numbers except catalog facts taken from each project's README (e.g. Tabler 6,898 icons, Iconify 250,000 icons / 200+ sets, Anime.js v5, HeroUI v3, Tremor Raw). `amzn/style-dictionary` and `phosphor-icons/phosphor-icons` were rewritten to their current upstream slugs; `origin-space/originui` is presented as coss ui with the legacy name kept for recognisability.
- No dependencies installed or removed; no git history/index commands run.
