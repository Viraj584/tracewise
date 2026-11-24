# Report: `media-c` (Roadmaps media candidates)

## What was built

Created `tasks/media/media-c.json` with verified candidate courses and YouTube videos/playlists for all 27 roadmaps in `src/content/roadmaps/` (`roadmap:<id>`).

- **Keys covered:** 27 / 27 roadmaps
- **Total links:** 243 (4 courses + 5 videos/playlists per roadmap)
- **Spread per key:** 4 structured courses (free/official/university prioritized; paid options marked `free: false`) and 5 YouTube candidates spanning beginner full courses, short conceptual overviews, and deep university lectures, conference talks, or specialist channels.

### Counts per key

| Key | Courses | Videos | Playlists | Total |
|---|---:|---:|---:|---:|
| `roadmap:ai-engineering` | 4 | 5 | 0 | 9 |
| `roadmap:backend` | 4 | 5 | 0 | 9 |
| `roadmap:blockchain` | 4 | 4 | 1 | 9 |
| `roadmap:cloud` | 4 | 5 | 0 | 9 |
| `roadmap:compilers` | 4 | 5 | 0 | 9 |
| `roadmap:cybersecurity-defensive` | 4 | 4 | 1 | 9 |
| `roadmap:cybersecurity-offensive` | 4 | 4 | 1 | 9 |
| `roadmap:data-engineering` | 4 | 4 | 1 | 9 |
| `roadmap:data-science` | 4 | 3 | 2 | 9 |
| `roadmap:databases` | 4 | 4 | 1 | 9 |
| `roadmap:devops` | 4 | 5 | 0 | 9 |
| `roadmap:embedded-iot` | 4 | 3 | 2 | 9 |
| `roadmap:frontend` | 4 | 5 | 0 | 9 |
| `roadmap:fullstack` | 4 | 4 | 1 | 9 |
| `roadmap:game-dev` | 4 | 5 | 0 | 9 |
| `roadmap:gpu-hpc` | 4 | 4 | 1 | 9 |
| `roadmap:machine-learning` | 4 | 3 | 2 | 9 |
| `roadmap:mlops` | 4 | 4 | 1 | 9 |
| `roadmap:mobile` | 4 | 4 | 1 | 9 |
| `roadmap:networking` | 4 | 2 | 3 | 9 |
| `roadmap:os-internals` | 4 | 3 | 2 | 9 |
| `roadmap:qa-testing` | 4 | 5 | 0 | 9 |
| `roadmap:quantum-computing` | 4 | 4 | 1 | 9 |
| `roadmap:robotics` | 4 | 2 | 3 | 9 |
| `roadmap:sre` | 4 | 5 | 0 | 9 |
| `roadmap:systems-programming` | 4 | 4 | 1 | 9 |
| `roadmap:vlsi-digital-design` | 4 | 2 | 3 | 9 |

## Validation

- Ran `npx tsx scripts/verify-media.mts --dry tasks/media/media-c.json`: passed (`shape ok: 27 keys, 243 links`).
- Verified 1-to-1 key parity against all 27 files in `src/content/roadmaps/`, unique URLs per key, valid canonical YouTube `watch?v=` (11-char ID) and `playlist?list=` URLs, and all required `MediaLink` fields.
- Ran `npx tsc --noEmit -p tsconfig.app.json` and `npm run lint` to confirm no regressions.

## Skipped

- Nothing skipped; all 27 roadmaps are populated with 4 courses and 5 video/playlist candidates.
- Did not run `scripts/verify-media.mts` in live mode (without `--dry`) so `src/content/media.json` and `tasks/media/verify-log.txt` remain untouched for the lead.

## Known issues

- Some third-party course hosts (e.g., Coursera, edX, Brilliant, KodeKloud, TryHackMe, Hack The Box) may return HTTP 403/429 to automated `fetch` requests in `scripts/verify-media.mts`, which the verifier already logs under `SOFT` and keeps for review.
- YouTube `playlist?list=` URLs are included alongside at least 2 `watch?v=` videos per key so every roadmap stays well above the verifier's thin threshold even if any playlist disables oEmbed.
