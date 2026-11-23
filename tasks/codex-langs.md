# Task: language curricula (Codex) — ids `codex-langs-a` and `codex-langs-b`

You write typed content data for programming languages. The schema is `src/content/schema.ts` (type `Language`).

## Your paths
- Write ONLY `src/content/languages/<id>.ts`, one file per language, for the languages in your batch.
- Each file: `import type { Language } from '../schema'; export const language: Language = { ... };`
- Do NOT write `src/content/languages/index.ts`. The lead generates it.

## Batch A (`codex-langs-a`)
c, cpp, rust, go, zig, x86-assembly, arm-assembly, python, javascript, typescript, java, kotlin, c-sharp,
swift, dart, php, ruby, bash, powershell, sql, r, julia, matlab, lua, perl, scala, haskell, cuda

## Batch B (`codex-langs-b`)
elixir, erlang, gleam, clojure, common-lisp, racket, ocaml, f-sharp, elm, prolog, fortran, cobol, ada,
pascal, objective-c, groovy, visual-basic, smalltalk, apl, nim, crystal, mojo, solidity, verilog, vhdl,
systemverilog, webassembly, brainfuck

## Depth requirements, per language
- `stages`: exactly 4 (foundation, core, advanced, expert).
  - Each stage has 4–7 lessons, so the curriculum runs from "never programmed" to building complex production systems in that language.
  - The expert stage covers internals, performance, tooling, ecosystem and idiomatic architecture.
  - Lessons are specific to the language. Rust gets ownership, lifetimes, traits, async and unsafe. Haskell gets type classes, monads, laziness and GHC extensions. No generic filler such as "Variables" repeated across every language without language-specific detail.
  - At least half the lessons get a short, correct, idiomatic `snippet` (≤ 15 lines).
- `projects`: 8–12 ideas across all levels, ending in at least two portfolio-grade projects. Make them specific and interesting:
  - Not: "todo app", "calculator", "weather app"
  - Instead: "a Redis-compatible key-value server", "a ray tracer that renders to PPM", "a Game Boy CPU emulator", "a TUI git client".
  - Pick projects that fit where the language is actually strong.
  - Give each project milestones.
- `books`: 2–5 real, expert-recommended books (e.g. *The Rust Programming Language*, Klabnik & Nichols).
- `resources`: official docs, plus a well-known free course or exercise site (Exercism, etc.) where one exists.
- `visual`: choose the best-fitting `VisualId` (e.g. rust → `ownership-borrow`, javascript → `event-loop`, go → `concurrency-threads`, java → `vm-bytecode`, haskell → `functional-pipeline`, verilog → `logic-gates`, sql → `sql-join`, cuda → `concurrency-threads`, assembly → `cpu-pipeline`).
- Snippets must be valid code. Escape backticks inside template strings properly.

## Done when
- One file per language in your batch, and `npx tsc --noEmit -p tsconfig.app.json` passes.
- Report written to `tasks/reports/<task-id>.md`.
