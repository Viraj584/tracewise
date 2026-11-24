#!/usr/bin/env bash
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
common="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/codex-machine.md (the brief applies to you even though it names Codex). Use src/features/coa/guide/machine/machine-memory.ts as the format and depth benchmark. No installs, no git writes, no generator scripts. Do not stop to ask questions."
$AGY -p "$common Task id machine-c: write chapter 4 only, src/features/coa/guide/machine/machine-storage.ts (id machine-storage). At least one section must use scene 'ssd-nand'. Gate: npx tsx scripts/check-machine.ts machine-storage and npx tsc --noEmit -p tsconfig.app.json. Write tasks/reports/machine-c.md." --sandbox --effort high > tasks/logs/machine-c.log 2>&1 &
$AGY -p "$common Task id machine-d: write chapter 8 only, src/features/coa/guide/machine/machine-journeys.ts (id machine-journeys), the six end-to-end journeys. Use scenes keypress-to-pixel, syscall-journey, boot-sequence, pcie-dma, ssd-nand where they fit (keypress-to-pixel is required). Cross-reference the other machine chapters in prose. Gate: npx tsx scripts/check-machine.ts machine-journeys and npx tsc --noEmit -p tsconfig.app.json. Write tasks/reports/machine-d.md." --sandbox --effort high > tasks/logs/machine-d.log 2>&1 &
wait
echo "done $(date +%T)"
