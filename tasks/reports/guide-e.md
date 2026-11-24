# Task Report: `guide-e` (14 Languages)

## What was built
- Wrote [`tasks/guides/guide-e.json`](../guides/guide-e.json) containing complete, hand-authored `SubjectGuide` entries for all **14** assigned language keys:
  - `lang:erlang`, `lang:f-sharp`, `lang:fortran`, `lang:gleam`, `lang:go`, `lang:groovy`, `lang:haskell`, `lang:java`, `lang:javascript`, `lang:julia`, `lang:kotlin`, `lang:lua`, `lang:r`, `lang:ruby`
- Every guide matches the structure, depth, and tone of [`tasks/guides/exemplar-rust.json`](../guides/exemplar-rust.json) and aligns 1-to-1 with each language's four curriculum stages (`foundation`, `core`, `advanced`, `expert`) in `src/content/languages/<id>.ts`:
  - Language-specific `approach`, realistic `weekly` cadence, and `totalHours` (sum of stage hours plus review/integration buffer).
  - Four `StageGuide` entries per language, each with honest `hours`, 4 specific `learn` links (`kind`, `title`, `part`, `url`, `by`), 6 ordered actionable `steps` naming the linked materials, lesson practice items, exact curriculum checkpoints, and spaced-review/teach-back steps, plus 4 verifiable `doneWhen` criteria.
  - Concrete `expert` sections covering real-world shipped artifacts, OSS contributions to named ecosystem repositories, reading core runtime/stdlib source, profiling/diagnostics, teaching/mentoring (and noting certifications only where relevant, such as optional Oracle OCP for enterprise Java), plus 5 language-specific `pitfalls` with fixes.
- **280 total `GuideLink` entries** (including 40 YouTube links):
  - All 40 YouTube links are reused verbatim from `src/content/media.json`.
  - 274 of 280 link occurrences come directly from `src/content/media.json` and `src/content/languages/*.ts`; the remaining 6 occurrences reference 3 canonical official documentation pages (`https://go.dev/doc/gc-guide`, `https://go.dev/ref/mem`, and `https://learn.microsoft.com/en-us/dotnet/core/diagnostics/`).

## Verification run
- `npx tsx scripts/verify-guides.mts --dry tasks/guides/guide-e.json`: **passed** (`shape ok: 14 guides, 280 links`).
- Custom audit across all 14 keys: **passed** (exact 14/14 keys, 4 stages each, `totalHours > sum(stage.hours)` for all 14 guides, 40/40 YouTube links verified in `src/content/media.json`).
- `npx tsc --noEmit -p tsconfig.app.json`: **passed** (exit code 0).
- `npm run lint`: **passed** (exit code 0, zero errors).

## Anything skipped
- None. All 14 languages are complete. Live HTTP link checking and merging (`scripts/verify-guides.mts` without `--dry`) is left to the lead outside the offline sandbox.

## Known issues
- None in `tasks/guides/guide-e.json`. No other repository files were modified.
