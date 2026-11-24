# Task Report: `guide-h`

## What was built

Rewrote all 14 assigned language completion guides from scratch in `tasks/guides/guide-h.json` to match `tasks/guides/exemplar-rust.json` and `tasks/guides-brief.md`:

- `lang:ada` (250 h: 40 / 55 / 65 / 75)
- `lang:arm-assembly` (270 h: 45 / 60 / 70 / 80)
- `lang:brainfuck` (165 h: 22 / 35 / 48 / 50)
- `lang:c` (290 h: 45 / 65 / 80 / 85)
- `lang:cobol` (235 h: 38 / 52 / 65 / 70)
- `lang:cuda` (295 h: 45 / 65 / 80 / 90)
- `lang:mojo` (270 h: 40 / 55 / 75 / 85)
- `lang:objective-c` (235 h: 35 / 50 / 65 / 75)
- `lang:ocaml` (255 h: 40 / 55 / 68 / 80)
- `lang:php` (235 h: 35 / 50 / 65 / 75)
- `lang:powershell` (215 h: 30 / 45 / 60 / 70)
- `lang:prolog` (235 h: 35 / 50 / 65 / 75)
- `lang:python` (270 h: 40 / 55 / 75 / 85)
- `lang:racket` (255 h: 40 / 55 / 70 / 75)

### Quality upgrades over rejected `guide-a.json` / `guide-b.json` entries
- **Method & schedule (`approach` / `weekly`):** Each guide explains the language-specific study method (compiler/REPL/debugger/profiler/lab discipline) and specifies a concrete weekly rhythm split across reading/typing, drills/exercises, and spaced review.
- **Specific `learn` links:** 4 specific links per stage across all 56 stages plus 3–4 links per `expert` section (276 total links, 189 unique URLs, 0 missing `part` descriptions). Every URL comes directly from already-verified sources in `src/content/media.json`, `tasks/guides/guide-a.json`, `tasks/guides/guide-b.json`, or `src/content/languages/<id>.ts`.
- **Actionable `steps` & verifiable `doneWhen`:** 5–6 ordered steps per stage explicitly naming the linked `learn` materials, covering the curriculum's lesson practice items, specifying concrete acceptance criteria for the stage's exact checkpoint, and ending with a spaced-retrieval/from-memory review step. Every stage has 4 concrete, checkable `doneWhen` criteria.
- **Concrete `expert` & `pitfalls`:** 6–7 post-curriculum steps (shipped packages, reading core tool/runtime source, real ecosystem PRs, profiling/benchmarking, mentoring/teaching), 5 observable signals, and 4–5 concrete language-specific pitfalls with fixes.

## Verification

- `npx tsx scripts/verify-guides.mts --dry tasks/guides/guide-h.json`: **PASS** (`shape ok: 14 guides, 276 links`).
- URL audit against `src/content/media.json`, `tasks/guides/guide-a.json`, `tasks/guides/guide-b.json`, and `src/content/languages/*.ts`: **0 unknown URLs** out of 276 links (189 unique).
- `npx tsc --noEmit -p tsconfig.app.json`: **PASS** (exit 0).
- `npm run lint`: **PASS** (exit 0; zero errors; existing unrelated warnings only).

## Anything skipped

- None. All 14 requested language keys are complete with 4 curriculum-aligned stages each.
- Did not run the live network link verifier (`verify-guides.mts` without `--dry`) because the offline `--dry` gate is the task gate and writing `src/content/guides.json` belongs to integration.

## Known issues

- A few upstream documentation URLs previously noted as `SOFT` (403/429 bot protection) in `tasks/guides/verify-log.txt` (`aarch64-playground.com/learn`, `developer.arm.com/documentation`, Arm NEON quick-reference blog, `gnucobol.sourceforge.io/doc/gnucobol.html`) are retained where authoritative, and every stage containing one is paired with 2–3 additional clean 200-OK sources so no stage depends on a rate-limited host.
