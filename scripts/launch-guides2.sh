#!/usr/bin/env bash
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
common="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/guides-brief.md, and the SubjectGuide/StageGuide/GuideLink types at the end of src/content/schema.ts. Read tasks/guides/exemplar-rust.json first and match it. You may reuse verified URLs from src/content/media.json. Write only tasks/guides/<task-id>.json and your report. No installs, no git writes, no generator scripts that template text. Do not stop to ask questions."
$AGY -p "$common Task id guide-e: keys lang:<id> for erlang,f-sharp,fortran,gleam,go,groovy,haskell,java,javascript,julia,kotlin,lua,r,ruby." --sandbox --effort high > tasks/logs/guide-e.log 2>&1 &
$AGY -p "$common Task id guide-f: keys lang:<id> for scala,smalltalk,solidity,sql,swift,systemverilog,typescript,verilog,vhdl,visual-basic,webassembly,x86-assembly,zig." --sandbox --effort high > tasks/logs/guide-f.log 2>&1 &
wait
echo "done $(date +%T)"
