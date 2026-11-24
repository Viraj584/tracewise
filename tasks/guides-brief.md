# Task: "How to complete it" guides (ids `guide-a` … `guide-d`)

The user's feedback: every subject has a curriculum, but no way of knowing **how to complete it**, **where to learn each part** and **how to reach expert level**. You write a `SubjectGuide` (type in `src/content/schema.ts`) for each subject you are assigned.

## Output
`tasks/guides/<task-id>.json` shaped `{ "<key>": SubjectGuide }`. Keys: `lang:<id>`, `track:<id>`, `distro:<id>`, `roadmap:<id>`, `coa`.

## Quality standard
`tasks/guides/exemplar-rust.json` is the bar. Match its depth, specificity and tone for every subject:
- `approach` explains the *method* for this subject in 2–4 sentences (how to study, how to use the compiler/terminal/lab, the habit that matters most).
- `weekly` is an actual schedule (hours and what each session is for).
- `steps` name the materials from `learn` ("Read X ch. 3–4 and type every example", "Do Rustlings up to …"), then the lesson practice items, then the checkpoint with concrete acceptance details, then a spaced review step.
- `doneWhen` items are checkable by the student today.
- `expert` covers real-world proof: shipped work, accepted contributions to known projects, reading the source of core tools, teaching, and certifications only where they matter in hiring for this subject.
A guide that reads like terse lab notes, or whose steps never mention where to learn, will be rejected.

## Rules
- Read the subject's content file first. `stages[i]` must correspond to the subject's curriculum `stages[i]` (same count, same order; for a distro: stage 0 = `install`, then `mastery[0..2]`). For the `coa` key use one stage per chapter in `src/features/coa/guide/index.ts` order (7 syllabus chapters then the 8 `machine-*` chapters = 15). For roadmaps, group the nodes into 4–6 `phases` following the dependency order (every node id exactly once) and write one `StageGuide` per phase.
- `learn` links must be **specific**: the exact chapter/section/lecture/playlist/exercise set, with `part` saying which part (e.g. The Rust Book ch. 4 "Understanding Ownership", MIT 6.006 lectures 1–4, Exercism Rust track first 15 exercises, CS:APP ch. 6). Prefer free, authoritative sources: official docs/books, university courses (MIT OCW, CMU, Stanford, CS50), well-known YouTube lectures, Exercism, Advent of Code, Codecrafters, OverTheWire, TryHackMe, Nand2Tetris, Missing Semester. Use real URLs only — a verifier fetches every one and drops dead links. You may reuse links from `src/content/media.json` (already verified).
- `steps`: ordered and actionable — "Read X ch. 3–4, typing every example", "Do each lesson's practice item before moving on", "Build the checkpoint: …", "Explain Y aloud without notes / write a 300-word summary", "Re-do the hardest practice item from memory a week later".
- `doneWhen`: verifiable — "You can …", "Your checkpoint program passes …", "You can explain … without notes", "You solved N exercises in …". No vague items like "understand X".
- `hours`: honest estimates for a student. `totalHours` = sum + a little.
- `expert`: be concrete about what expert means for THIS subject (e.g. Rust: reads std/tokio source comfortably, writes sound unsafe with Miri, contributes accepted PRs; Linux: debugs a boot failure from initramfs, writes systemd units and SELinux policy, kernel bug triage). `steps` = 5–8 things to do after the curriculum (projects, open-source contributions, reading source, teaching, certifications where they genuinely matter). `signals` = 4–6 observable signs. `learn` = 2–4 advanced links.
- `pitfalls`: 3–5 real ways people stall, each with its fix.
- Plain, direct English. No marketing language.

## Gate
- `npx tsx scripts/verify-guides.mts --dry tasks/guides/<task-id>.json` (offline shape check: stage counts, phase coverage, field minimums).
- Write `tasks/reports/<task-id>.md`.
