# Task: library and certification write-ups (Codex): id `codex-library`

Edit ONLY `src/content/books.ts` and `src/content/certifications.ts`.

- **Every book's `why`:** 2–3 sentences (≥ 80 chars). Cover what the book teaches that others don't, who it's for, and which chapters matter most.
- **Every certification's `why`:** ≥ 100 chars, written as an honest assessment. Cover:
  - what the exam actually tests and its format
  - how employers treat it
  - whether a student should take it, and when

  Fix `value` where it is wrong. For example, AWS Solutions Architect Associate, CKA, Security+ (for security roles), RHCSA and CCNA are widely treated as essential for their roles. Note any retired or renamed certification, and fill `prerequisites` and `format`.
- Keep ids unchanged, because roadmaps reference them.
- Gate: `npx tsx scripts/validate-content.ts --only books` and `--only certs` must pass.
- Follow the AGENTS.md rules. Write `tasks/reports/codex-library.md`.
