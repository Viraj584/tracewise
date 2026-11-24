#!/usr/bin/env bash
# Second round after quota reset: Antigravity on missing tracers + remaining repo sections; Codex on missing write-ups.
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
missing() { node -e "
const fs=require('fs');const s=fs.readFileSync('src/content/algorithms/catalog.ts','utf8');
const ids=[...s.matchAll(/A\('([a-z0-9-]+)'/g)].map(m=>m[1]).filter(i=>!fs.existsSync('$1'.replace('ID',i)));
const n=$2,k=Math.ceil(ids.length/n);for(let i=0;i<n;i++){const p=ids.slice(i*k,(i+1)*k);if(p.length)console.log(p.join(' '))}"; }
mode=$1
if [ "$mode" = agy ]; then
  tc="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/tracers-brief.md, then src/features/algorithms/trace.ts and the example tracers (binary-search, insertion-sort, bfs, lcs, red-black-tree which uses nodeKind). Work id by id and run the gate after each. Skip any id whose tracer file already exists. No installs, no git writes. Do not stop to ask questions."
  i=0
  while read -r ids; do i=$((i+1)); $AGY -p "$tc Task id tracer-r$i. Your ids: $ids" --sandbox --effort high > tasks/logs/tracer-r$i.log 2>&1 & done < <(missing src/features/algorithms/tracers/ID.ts 3)
  $AGY -p "You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/repos-brief.md and the RepoEntry type at the end of src/content/schema.ts. Task id repos-general-2. tasks/repos/repos-general.fixed.json already covers sections roadmaps-paths, dsa-interviews, system-design and build-your-own; do not repeat any repository in it. Write tasks/repos/repos-general-2.json with these sections and 7-10 entries each: books-courses (free books and course lists), cli-linux (command line and Linux), web-dev, ml-data (data science, ML, deep learning, LLMs from scratch), security, systems-os (OS, compilers, low level), devops-selfhosting, apis-datasets, git-oss (git and first open-source contributions). Reuse the section labels and blurbs style of the existing file. Keep the JSON valid at all times: write it in parts if it is long." --sandbox --effort high > tasks/logs/repos-general-2.log 2>&1 &
else
  cc="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/algos-brief.md, then src/content/algorithms/binary-search.json (the quality bar: match its depth, specific learn parts and real practice problems) and the AlgoDetail type at the end of src/content/schema.ts. Use web search to confirm learn and practice URLs. Skip any id whose JSON file already exists. Work algorithm by algorithm and run the gate after each. No installs, no git writes, no generator scripts. Do not stop to ask questions."
  i=0
  while read -r ids; do i=$((i+1)); codex exec -s workspace-write -C "$PWD" -o tasks/logs/algo-r$i.last.md "$cc Task id algo-r$i. Your ids: $ids" > tasks/logs/algo-r$i.log 2>&1 & done < <(missing src/content/algorithms/ID.json 3)
fi
wait
echo "round2 $mode done $(date +%T)"
