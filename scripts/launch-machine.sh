#!/usr/bin/env bash
# COA Part 2: two Codex content jobs, two Antigravity 3D jobs. Logs in tasks/logs/<id>.log.
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
common="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and BRIEF.md. No installs, no git writes, no template generator scripts. Do not stop to ask questions."

codex exec -s workspace-write -C "$PWD" -o tasks/logs/machine-a.last.md "$common Task id machine-a: do tasks/codex-machine.md, chapters 1-4 (machine-map, machine-cpu, machine-memory, machine-storage). Gate each chapter with npx tsx scripts/check-machine.ts <chapter-id>." > tasks/logs/machine-a.log 2>&1 &
codex exec -s workspace-write -C "$PWD" -o tasks/logs/machine-b.last.md "$common Task id machine-b: do tasks/codex-machine.md, chapters 5-8 (machine-gpu, machine-io, machine-software, machine-journeys). Gate each chapter with npx tsx scripts/check-machine.ts <chapter-id>." > tasks/logs/machine-b.log 2>&1 &
$AGY -p "$common Task id scenes-a: do tasks/agy-scenes.md, the scenes-a part (kit, ExplorerPage, motherboard, cpu-die, ooo-core, cache-hierarchy, dram-bank, virtual-memory)." --sandbox --effort high > tasks/logs/scenes-a.log 2>&1 &
sleep 240
$AGY -p "$common Task id scenes-b: do tasks/agy-scenes.md, the scenes-b part (ssd-nand, gpu-sm, pcie-dma, boot-sequence, syscall-journey, keypress-to-pixel). scenes-a started 4 minutes before you and is building src/features/coa/scenes/kit; reuse it." --sandbox --effort high > tasks/logs/scenes-b.log 2>&1 &
wait
echo "machine round finished at $(date +%T)"
