#!/usr/bin/env bash
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
common="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/media-brief.md. Write only your tasks/media/<task-id>.json and report. No installs, no git writes. Do not stop to ask questions."
codex exec -s workspace-write -C "$PWD" -o tasks/logs/media-a.last.md "$common Task id media-a: keys lang:<id> for ada,apl,arm-assembly,bash,brainfuck,clojure,cobol,common-lisp,cpp,crystal,c-sharp,c,cuda,dart,elixir,elm,erlang,fortran,f-sharp,gleam,go,groovy,haskell,javascript,java,julia,kotlin,lua." > tasks/logs/media-a.log 2>&1 &
codex exec -s workspace-write -C "$PWD" -o tasks/logs/media-b.last.md "$common Task id media-b: keys lang:<id> for matlab,mojo,nim,objective-c,ocaml,pascal,perl,php,powershell,prolog,python,racket,r,ruby,rust,scala,smalltalk,solidity,sql,swift,systemverilog,typescript,verilog,vhdl,visual-basic,webassembly,x86-assembly,zig." > tasks/logs/media-b.log 2>&1 &
$AGY -p "$common Task id media-c: keys roadmap:<id> for every roadmap in src/content/roadmaps (27 files, id = file name)." --sandbox --effort high > tasks/logs/media-c.log 2>&1 &
$AGY -p "$common Task id media-d: keys track:linux, track:git, track:dsa, track:hardware; distro:<id> for every distro in src/content/linux/distros.ts; coa (computer architecture overall) and coa:<chapterId> for these chapter ids: alu,beyond,fundamentals,io,memory,parallel,processor,machine-cpu,machine-gpu,machine-io,machine-journeys,machine-map,machine-memory,machine-software,machine-storage," --sandbox --effort high > tasks/logs/media-d.log 2>&1 &
wait
echo "media round finished $(date +%T)"
