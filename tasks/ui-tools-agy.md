# Task: UI-craft repository catalog (Antigravity)

Produce the data for a new "UI craft and motion" group on the Repositories page. This is research plus structured data, not app code.

## Files you may write (nothing else)

- `tasks/repos/ui-tools.json`
- `tasks/reports/ui-tools-agy.md`

Do not edit `src/content/repos.json`, `src/features/**`, `src/styles/**`, `package.json`, or configs. The lead merges the JSON.

## Output shape

`tasks/repos/ui-tools.json` must be a single JSON object:

```json
{
  "sections": [
    { "id": "motion", "label": "Motion and interaction", "blurb": "…", "group": "design" }
  ],
  "repos": [
    {
      "repo": "owner/name",
      "name": "Short display name",
      "section": "motion",
      "what": "One or two plain sentences on what it is.",
      "howToUse": ["Concrete step, with `command` in backticks.", "Second step.", "Third step."],
      "bestFor": "Who gets the most from it.",
      "highlights": ["real, notable feature or component", "another one"],
      "install": "optional; only when it is an npm package or a documented registry command"
    }
  ]
}
```

Rules:

- Exactly these six sections, in this order, all with `"group": "design"`:
  1. `motion` — Motion and interaction
  2. `ui-components` — Component libraries
  3. `charts` — Charts and data visualization
  4. `canvas-3d` — Canvas, WebGL and 3D
  5. `type-icons` — Type, icons and CSS primitives
  6. `design-tooling` — Design and quality tooling
- Write a one-sentence `blurb` per section in the voice of the existing app: concrete, no marketing adjectives.
- Every `repo` must be verified to exist before it goes in. Run
  `git ls-remote --exit-code https://github.com/<owner>/<name> HEAD`
  and drop anything that fails.
- Never invent stars, download counts, licences, URLs, component names, CLI flags or package names. If you are not certain of an exact command, point at the README instead ("follow the install section of the repo README") rather than guessing.
- `howToUse` is 2–3 steps, each one action, and must be true for the repo today.
- `highlights` is optional but preferred: 2–4 real, named features or components. Omit rather than guess.
- `install` only when certain: an npm package (`npm i motion`) or a documented shadcn registry item. Otherwise omit the field.

## Repos (assign each to the section shown)

motion:
- juliangarnier/anime
- motiondivision/motion
- greensock/GSAP
- darkroomengineering/lenis
- pmndrs/react-spring
- formkit/auto-animate
- tsparticles/tsparticles
- barbajs/barba

ui-components:
- shadcn-ui/ui
- magicuidesign/magicui
- kokonutui/kokonutui
- ibelick/motion-primitives
- nolly-studio/cult-ui
- origin-space/originui
- ekmas/neobrutalism-components
- heroui-inc/heroui

charts:
- bklit/bklit-ui
- recharts/recharts
- tremorlabs/tremor
- plouc/nivo
- airbnb/visx
- d3/d3

canvas-3d:
- mrdoob/three.js
- pmndrs/react-three-fiber
- pmndrs/drei
- oframe/ogl
- pixijs/pixijs
- theatre-js/theatre

type-icons:
- lucide-icons/lucide
- tabler/tabler-icons
- phosphor-icons/phosphor-icons
- iconify/iconify
- fontsource/fontsource
- argyleink/open-props

design-tooling:
- storybookjs/storybook
- microsoft/playwright
- dequelabs/axe-core
- GoogleChrome/lighthouse
- svg/svgo
- amzn/style-dictionary

All 40 must appear exactly once. Validate the JSON parses (`node -e "JSON.parse(require('fs').readFileSync('tasks/repos/ui-tools.json','utf8'))"`).

## Acceptance

- Every `repo` verified with `git ls-remote --exit-code`; the report lists the count verified.
- JSON parses; 6 sections; 40 entries; no entry references a section that does not exist.
- Report at `tasks/reports/ui-tools-agy.md`: repos verified, any dropped and why, and any field you were unsure about.
