# Task report: `ui-tools-agy`

## What I built
- Created `tasks/repos/ui-tools.json` with **6 sections** (all `"group": "design"`) and **40 verified GitHub repositories** for the "UI craft and motion" group on the Repositories page:
  1. `motion` — Motion and interaction (8): `juliangarnier/anime`, `motiondivision/motion`, `greensock/GSAP`, `darkroomengineering/lenis`, `pmndrs/react-spring`, `formkit/auto-animate`, `tsparticles/tsparticles`, `barbajs/barba`
  2. `ui-components` — Component libraries (8): `shadcn-ui/ui`, `magicuidesign/magicui`, `kokonutui/kokonutui`, `ibelick/motion-primitives`, `nolly-studio/cult-ui`, `origin-space/originui`, `ekmas/neobrutalism-components`, `heroui-inc/heroui`
  3. `charts` — Charts and data visualization (6): `bklit/bklit-ui`, `recharts/recharts`, `tremorlabs/tremor`, `plouc/nivo`, `airbnb/visx`, `d3/d3`
  4. `canvas-3d` — Canvas, WebGL and 3D (6): `mrdoob/three.js`, `pmndrs/react-three-fiber`, `pmndrs/drei`, `oframe/ogl`, `pixijs/pixijs`, `theatre-js/theatre`
  5. `type-icons` — Type, icons and CSS primitives (6): `lucide-icons/lucide`, `tabler/tabler-icons`, `phosphor-icons/phosphor-icons`, `iconify/iconify`, `fontsource/fontsource`, `argyleink/open-props`
  6. `design-tooling` — Design and quality tooling (6): `storybookjs/storybook`, `microsoft/playwright`, `dequelabs/axe-core`, `GoogleChrome/lighthouse`, `svg/svgo`, `amzn/style-dictionary`

## Verification
- **40 / 40 repositories verified** live with `git ls-remote --exit-code https://github.com/<owner>/<name> HEAD` (all exited `0`).
- **0 repositories dropped.**
- Inspected each repository's live `package.json`, `README.md`, and (where applicable) `registry.json` to ensure component names, package names, and CLI commands match current upstream releases.
- Validated JSON syntax, exact section ordering and IDs, 1-to-1 repo mapping, `howToUse` length (2–3 steps), `highlights` length (3–4 items), and absence of hype adjectives with `node -e`.

## Notes on upstream changes and omitted fields
- **GitHub redirects / rebrands (kept exact requested `repo` slugs):**
  - `origin-space/originui` is now the **coss.com/ui** monorepo (Cal.com Design System, built on Base UI + Tailwind CSS, keeping legacy Origin UI under `apps/origin/`). The entry reflects its current identity (`coss ui (formerly Origin UI)`).
  - `phosphor-icons/phosphor-icons` redirects on GitHub to `phosphor-icons/web` and publishes `@phosphor-icons/web` (the legacy `phosphor-icons` package is deprecated).
  - `amzn/style-dictionary` redirects on GitHub to `style-dictionary/style-dictionary` (v5.8.0).
  - `tremorlabs/tremor` is now **Tremor Raw** (copy-and-paste components built on Tailwind CSS, Radix UI, and Recharts rather than the older `@tremor/react` npm package).
  - `juliangarnier/anime` is now on v5 (`animejs`), `greensock/GSAP` is 100% free including previously club-only plugins, and `heroui-inc/heroui` is v3 (`@heroui/styles @heroui/react`, React Aria + Tailwind v4, no `<Provider>` required).
- **`install` field intentionally omitted for 9 repos** where there is no single unambiguous npm package or standalone registry command documented in the repo README:
  - `tsparticles/tsparticles` (v4 splits into modular `@tsparticles/*` engine, preset, and framework packages)
  - `magicuidesign/magicui`, `ibelick/motion-primitives`, `origin-space/originui`, `ekmas/neobrutalism-components` (shadcn registries / copy-paste collections whose READMEs defer exact CLI install syntax to their docs sites)
  - `tremorlabs/tremor` (copy-and-paste Tremor Raw components; no single npm package)
  - `iconify/iconify` (monorepo with separate web component, framework wrapper, and CSS packages)
  - `fontsource/fontsource` (one npm package per typeface, e.g. `@fontsource/inter`, `@fontsource-variable/*`)
- **Registry prerequisite note:** `kokonutui/kokonutui` (`npx shadcn@latest add @kokonutui/ai-tool-approval`) and `bklit/bklit-ui` (`npx shadcn@latest add @bklit/line-chart`) use the exact commands from their READMEs; both note in `howToUse` that the registry namespace must be configured in `components.json` first.

## Anything skipped / known issues
- Nothing skipped. No app code was modified; only `tasks/repos/ui-tools.json` and `tasks/reports/ui-tools-agy.md` were written.
- Note: `shadcn-ui/ui` already appears in `src/content/repos.json` under the `design-frontend-skills` section (AI group); the lead should be aware when merging if duplicate `repo` slugs across groups are handled or deduplicated.
