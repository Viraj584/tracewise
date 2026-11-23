# Task: deepen the content (Codex): ids `deepen-<n>`

The first pass produced accurate but **far too shallow** content. Rust, for example, had 16 lessons with two topics each, and that does not take a student from "never programmed" to senior-engineer level. Your job is to rewrite the files you are given so they pass the quality gate and genuinely teach.

## The gate (it must pass for your ids)
```
npx tsx scripts/validate-content.ts --only <languages|roadmaps|tracks|distros> --ids <your,ids>
```
Hard minimums the gate enforces:
- **Languages:** 4 stages × ≥ 6 lessons. Every lesson needs:
  - a summary of ≥ 2 sentences and ≥ 220 characters
  - ≥ 4 concrete topics
  - a `practice` exercise
  - a snippet on ≥ 60% of lessons

  Each language also needs ≥ 10 projects covering all 4 levels, each with a pitch of ≥ 2 sentences, ≥ 3 milestones and ≥ 3 skills.
- **Roadmaps:** ≥ 20 nodes, each with a summary of ≥ 2 sentences and ≥ 4 topics plus ≥ 1 resource; ≥ 8 projects; ≥ 4 books.
- **Tracks and distros:** as the gate reports.

## What "good" means. The gate can't check this, but the lead will review it.
- **Real progression.**
  - Foundation assumes zero knowledge.
  - Core covers everything needed to build real programs.
  - Advanced covers the language's hard parts: Rust's lifetimes, trait objects, async/Pin, macros; C's memory model, UB, linkers; Haskell's type classes, monad transformers, laziness and space leaks; Python's data model, descriptors, metaclasses, asyncio, C extensions.
  - Expert covers internals, performance, tooling, ecosystem architecture and how the language is implemented: compilers, runtimes, GC, the ABI.
- **Name the real things.** Real APIs, tools, flags and crate/package names (`cargo flamegraph`, `perf`, `valgrind --tool=massif`, `asyncio.TaskGroup`, `-fsanitize=address`).
- **Write summaries that teach.** Say what the concept is and why it matters, plus the common mistake.
- **Make every snippet correct, idiomatic and runnable**, demonstrating the lesson in ≤ 15 lines.
- **Make projects specific and exciting**, fitted to the language's strengths: e.g. an Lisp interpreter, an HTTP/1.1 server from raw sockets, a Game Boy emulator, a Raft KV store, a ray tracer, a regex engine, a TUI app, a compiler for a toy language, a SQLite clone with a B-tree pager.
- Keep existing correct content where it is good. Rewrite or extend the rest.

## Rules
- **Do not generate content with template or generator scripts** that stamp the same structure across ids. The first pass did this, and every roadmap ended up with identical gaps. Author each file individually, with subject-specific substance.
- Edit only the files for your ids. Follow AGENTS.md.
- Process one id at a time. Run the gate for that id before moving on.
- Finish with the gate passing for all your ids, then write `tasks/reports/<task-id>.md`.
