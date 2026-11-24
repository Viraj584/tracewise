# Report: `guide-f`

## What I built
Wrote handcrafted `SubjectGuide` entries in `tasks/guides/guide-f.json` for all 13 assigned languages, aligned 1-to-1 with each language's four-stage curriculum (`src/content/languages/<id>.ts`) and matching the depth, structure, and specificity of `tasks/guides/exemplar-rust.json`:

- `lang:scala` (4 stages, 310 h total, 20 links)
- `lang:smalltalk` (4 stages, 225 h total, 17 links)
- `lang:solidity` (4 stages, 325 h total, 20 links)
- `lang:sql` (4 stages, 235 h total, 19 links)
- `lang:swift` (4 stages, 310 h total, 18 links)
- `lang:systemverilog` (4 stages, 330 h total, 20 links)
- `lang:typescript` (4 stages, 240 h total, 19 links)
- `lang:verilog` (4 stages, 325 h total, 19 links)
- `lang:vhdl` (4 stages, 325 h total, 18 links)
- `lang:visual-basic` (4 stages, 230 h total, 19 links)
- `lang:webassembly` (4 stages, 290 h total, 18 links)
- `lang:x86-assembly` (4 stages, 310 h total, 20 links)
- `lang:zig` (4 stages, 295 h total, 20 links)

Each guide specifies a concrete study `approach`, a sustainable `weekly` rhythm, realistic per-stage and total hour budgets, 3–4 specific `learn` links per stage (with `part` and `by`), 6 ordered actionable `steps` referencing the linked materials, lesson practice items, and stage checkpoint, 4 checkable `doneWhen` criteria, an `expert` section (`meaning`, 6 `steps`, 5 `signals`, 3–4 advanced `learn` links), and 5 language-specific `pitfalls` with fixes.

All 247 links (156 unique `https://` URLs) reuse verified URLs from `src/content/media.json`, official documentation/tool URLs from `src/content/languages/*.ts`, and canonical upstream documentation/GitHub repositories.

## Verification
- `npx tsx scripts/verify-guides.mts --dry tasks/guides/guide-f.json` → `shape ok: 13 guides, 247 links`
- `npx tsc --noEmit -p tsconfig.app.json` → passed with 0 errors
- `npm run lint` → passed with 0 errors

## Anything skipped
- Nothing skipped from the assigned 13 keys.
- Live HTTP link verification (`scripts/verify-guides.mts` without `--dry`) was not run because the sandbox is offline and writing to `src/content/guides.json` is outside this task's file scope.

## Known issues
- None in `tasks/guides/guide-f.json`. One URL in `src/content/languages/verilog.ts` (`http://www.sunburst-design.com/papers/`) uses plain HTTP and was intentionally omitted so every link in `guide-f.json` uses `https://`.
- Some third-party sites (for example Intel SDM or university pages) can occasionally return soft/bot-filtered responses when checked by automated HTTP verifiers; the live merge pass by the lead will verify and log any soft responses.
