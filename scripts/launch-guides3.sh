#!/usr/bin/env bash
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
common="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/guides-brief.md, and the SubjectGuide types at the end of src/content/schema.ts. Read tasks/guides/exemplar-rust.json first: it is the quality bar. The existing guides for your languages (in tasks/guides/guide-a.json and guide-b.json) were rejected as too terse: steps are short lab notes that never say where to learn, approach/weekly are vague, only 2 learn links per stage. REWRITE them from scratch to the exemplar's standard (3-4 specific learn links per stage with parts, steps that name the materials, a real weekly schedule, a concrete expert section). You may keep their verified URLs and reuse URLs from src/content/media.json. Write only tasks/guides/<task-id>.json and your report. No installs, no git writes, no generator scripts. Do not stop to ask questions."
$AGY -p "$common Task id guide-g: keys lang:<id> for crystal,elm,perl,cpp,pascal,common-lisp,apl,bash,matlab,clojure,elixir,dart,c-sharp,nim." --sandbox --effort high > tasks/logs/guide-g.log 2>&1 &
$AGY -p "$common Task id guide-h: keys lang:<id> for arm-assembly,racket,brainfuck,python,php,prolog,cuda,cobol,ocaml,powershell,c,objective-c,ada,mojo." --sandbox --effort high > tasks/logs/guide-h.log 2>&1 &
wait
echo "done $(date +%T)"
