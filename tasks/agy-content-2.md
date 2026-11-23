# Task: missing content, written deep from the start (Antigravity): id `agy-content-2`

Codex ran out of quota before finishing these. Write them to the full depth standard in `tasks/codex-deepen.md`. Read that file first: it defines what "good" means. The schema is `src/content/schema.ts`; follow the file pattern of the existing files in `src/content/languages/` and `src/content/tracks/`.

## Files you own (write ONLY these)
`src/content/languages/<id>.ts` for: perl, scala, haskell, cuda. Each is `export const language: Language` with visuals perl→`shell-pipes`, scala→`vm-bytecode`, haskell→`functional-pipeline`, cuda→`concurrency-threads`. CUDA projects should profile with Nsight and compare against a CPU baseline.

## Gate (must pass)
```
npx tsx scripts/validate-content.ts --only languages --ids perl,scala,haskell,cuda
```

## Rules
- Follow AGENTS.md: no installs and no git writes.
- Author every file individually, with no template generator scripts.
- Mojo is young: only state facts you are sure of and point to the official Modular docs.
- When done, write `tasks/reports/agy-content-2.md`.

