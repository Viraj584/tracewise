#!/usr/bin/env bash
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
common="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/tracers-brief.md, then src/features/algorithms/trace.ts and the four example tracers. Work id by id and run the gate after each. No installs, no git writes. Do not stop to ask questions."
i=0
while read -r ids; do
  i=$((i+1)); t="tracer-$i"
  $AGY -p "$common Task id $t. Your ids: $ids" --sandbox --effort high > tasks/logs/$t.log 2>&1 &
done < tasks/tracer-split.txt
wait
echo "tracers done $(date +%T)"
