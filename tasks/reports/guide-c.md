# Task Report: `guide-c` (All 27 Roadmaps)

## What was built
- Wrote [`tasks/guides/guide-c.json`](../guides/guide-c.json) containing complete, hand-crafted `SubjectGuide` entries for all **27** roadmap keys (`roadmap:<id>`) corresponding to every file in `src/content/roadmaps/`:
  - `roadmap:ai-engineering`, `roadmap:backend`, `roadmap:blockchain`, `roadmap:cloud`, `roadmap:compilers`
  - `roadmap:cybersecurity-defensive`, `roadmap:cybersecurity-offensive`, `roadmap:data-engineering`, `roadmap:data-science`, `roadmap:databases`
  - `roadmap:devops`, `roadmap:embedded-iot`, `roadmap:frontend`, `roadmap:fullstack`, `roadmap:game-dev`
  - `roadmap:gpu-hpc`, `roadmap:machine-learning`, `roadmap:mlops`, `roadmap:mobile`
  - `roadmap:networking`, `roadmap:os-internals`, `roadmap:qa-testing`, `roadmap:quantum-computing`
  - `roadmap:robotics`, `roadmap:sre`, `roadmap:systems-programming`, `roadmap:vlsi-digital-design`
- Each guide matches the depth, specificity, and tone of `tasks/guides/exemplar-rust.json`:
  - Domain-specific `approach`, realistic `weekly` schedule, and honest `totalHours` (stage sum + review/integration buffer).
  - **5 dependency-ordered `phases`** per roadmap covering every node ID in that roadmap's DAG exactly once, verified to have **zero topological violations** (no node depends on a node in a later phase).
  - One `StageGuide` per phase with 3–4 specific `learn` links (every link specifies `kind`, `title`, `part`, `url`, and `by`), concrete ordered `steps` referencing the phase's `learn` materials and roadmap projects/checkpoints, and 4 verifiable `doneWhen` exit criteria.
  - Concrete `expert` sections covering real-world proof (shipped work, OSS contributions to named projects, reading core tool source, teaching/mentoring, and hiring-relevant certifications only where they genuinely matter), plus 5 specific `pitfalls` with fixes.
- **640 total `GuideLink` entries** (including 34 YouTube links): 100% of URLs are exact `https://` links drawn from `src/content/media.json` (already live-verified via YouTube oEmbed / HTTP) and `src/content/roadmaps/*.ts` curated resources (0 unverified/invented URLs).

## Verification run
- `npx tsx scripts/verify-guides.mts --dry tasks/guides/guide-c.json`: **passed** (`shape ok: 27 guides, 640 links`).
- Custom DAG & metadata check across all 27 roadmaps: **passed** (27/27 roadmaps present, 0 missing/duplicate nodes, 0 forward-phase dependency violations, all 34 YouTube links present in `src/content/media.json`, 0 URLs outside repo-known link set).
- `npx tsc --noEmit -p tsconfig.app.json` and `npm run lint`: **passed** (exit code 0, zero errors).

## Anything skipped
- None. All 27 roadmaps are complete. Live HTTP verification (`verify-guides.mts` without `--dry`) is left to the lead/integration run outside the offline sandbox.

## Known issues
- None in `tasks/guides/guide-c.json`. During live link verification, a small number of third-party documentation URLs sourced from `src/content/roadmaps/*.ts` (such as sites behind bot protection) may return soft-pass HTTP 403/429 responses as handled by `scripts/link-check.mts`.
