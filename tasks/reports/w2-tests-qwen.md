# Task Report: w2-tests-qwen

## What was built

Created `scripts/check-genai-roadmap.ts` — a validation script for the GenAI, LangChain & LangGraph mastery roadmap (`genai-langchain-mastery`). The script follows the same pattern as `scripts/check-custom-roadmaps.ts` using `node:assert/strict` and is runnable via `node --import tsx scripts/check-genai-roadmap.ts`.

## Validation coverage

**Roadmap structure (`src/content/roadmaps/genai-langchain-mastery.ts`):**
- Exactly 24 nodes (≥ 20 threshold)
- Exactly 10 projects (≥ 8 threshold) spanning all 4 levels: foundation, core, advanced, expert
- Acyclic dependency graph verified via Kahn's algorithm
- Every dependency references an existing node
- Every node ID appears in the guide JSON phases

**Guide JSON (`src/content/guides/roadmap__genai-langchain-mastery.json`):**
- Exactly 4 phases
- Exactly 4 stages (foundation, core, advanced, expert)

**Sprint plan (`src/lib/genai-sprint-plan.ts`):**
- `GENAI_PHASE_META`: 4 phases (P01–P04) starting at weeks 1, 4, 7, 10
- `GENAI_DAILY_BLOCKS`: 4 blocks (dsa 1.5h, lang 1.5h, project 4h, review 0.5h)
- `GENAI_WEEK_SPRINT_PLAN`: 12 weeks (1–12), each with `dailyHours: 7.5`, all 24 roadmap nodes covered exactly once across weeks

## Verification

- `npx tsc --noEmit -p tsconfig.app.json` — passes (exit 0)
- `npm run lint` — passes (exit 0, only pre-existing warnings in unrelated files)

## Known issues / blockers

- The target files (`genai-langchain-mastery.ts`, `roadmap__genai-langchain-mastery.json`, `genai-sprint-plan.ts`) do not exist yet — upstream tasks `w2-roadmap-opencode` and `w2-guide-kilo` were skipped due to failed dependency `w1-curriculum-gemini`, and `w2-sprint-plan-cline` is still planned.
- The check script will fail at runtime until those files are created by their respective tasks. This is expected — the script is a contract that validates the files once they exist.

## Files touched

- `scripts/check-genai-roadmap.ts` (created)
- `tasks/reports/w2-tests-qwen.md` (created)