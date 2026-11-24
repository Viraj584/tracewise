# Report: `guide-g`

## What was built
Rewrote all 14 assigned language completion guides from scratch to the `tasks/guides/exemplar-rust.json` standard in `tasks/guides/guide-g.json` (268 links across 14 guides):

- `lang:apl`
- `lang:bash`
- `lang:c-sharp`
- `lang:clojure`
- `lang:common-lisp`
- `lang:cpp`
- `lang:crystal`
- `lang:dart`
- `lang:elixir`
- `lang:elm`
- `lang:matlab`
- `lang:nim`
- `lang:pascal`
- `lang:perl`

Each guide matches its corresponding curriculum in `src/content/languages/<id>.ts` (exact 4-stage alignment: `foundation`, `core`, `advanced`, `expert`), with:
- A 3-sentence `approach` naming concrete study habits and language-specific toolchain checks (`shellcheck`, `crystal tool expand`, `elm-review`, `fpc -gl -gh -Cr -Co`, `sbcl`/`disassemble`, `]runtime -compare`, `BenchmarkDotNet`/`SharpLab`, `nim --expandArc`, `Devel::NYTProf`, etc.).
- A concrete `weekly` schedule specifying hours and what each session is for.
- 3–4 specific `learn` links per stage (with `part` and `by`), all sourced exclusively from verified URLs in `src/content/media.json`, `tasks/guides/guide-a.json`, `tasks/guides/guide-b.json`, and `src/content/languages/*.ts`.
- 6 ordered `steps` per stage explicitly referencing the stage's `learn` materials, lesson practice items, exact curriculum checkpoint acceptance criteria, and a spaced-recall review step.
- 4 verifiable `doneWhen` exit criteria per stage.
- Concrete `expert` sections (6–7 post-curriculum steps, 5 observable signals, 3–4 advanced links) and 5 language-specific `pitfalls` with actionable fixes.

## Verification
- `npx tsx scripts/verify-guides.mts --dry tasks/guides/guide-g.json`: passed (`shape ok: 14 guides, 268 links`).
- Audited all 268 URLs against the verified repo URL pool (`media.json`, `guide-a.json`, `guide-b.json`, `src/content/languages/*.ts`): 0 unverified URLs, 0 missing `part`/`by` fields.
- `npx tsc --noEmit -p tsconfig.app.json`: passed with 0 errors.

## Anything skipped
- Live HTTP link checking (`verify-guides.mts` without `--dry`) was not run because the sandbox is offline and the lead merges verified guides into `src/content/guides.json`.

## Known issues
- Several MathWorks documentation URLs in `lang:matlab` (reused from `guide-b.json` and `matlab.ts`) are known to return HTTP 403 (`SOFT`) to automated headless fetchers as logged in `tasks/guides/verify-log.txt`, though they are live official MathWorks pages and are retained by `verify-guides.mts`.
