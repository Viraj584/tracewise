#!/usr/bin/env bash
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
common="You are a coworker on the Tracewise project in this directory. Read AGENTS.md and tasks/guides-brief.md, and the SubjectGuide/StageGuide/GuideLink types at the end of src/content/schema.ts. Write only tasks/guides/<task-id>.json and your report. No installs, no git writes, no generator scripts that template text. Do not stop to ask questions. Read tasks/guides/exemplar-rust.json first and match it. Work subject by subject and run the dry gate as you go."
codex exec -s workspace-write -C "$PWD" -o tasks/logs/guide-a.last.md "$common Use web search to confirm exact chapter/lecture URLs. Task id guide-a: keys lang:<id> for ada,apl,arm-assembly,bash,brainfuck,clojure,cobol,common-lisp,cpp,crystal,c-sharp,c,cuda,dart,elixir,elm,erlang,fortran,f-sharp,gleam,go,groovy,haskell,javascript,java,julia,kotlin,lua." > tasks/logs/guide-a.log 2>&1 &
codex exec -s workspace-write -C "$PWD" -o tasks/logs/guide-b.last.md "$common Use web search to confirm exact chapter/lecture URLs. Task id guide-b: keys lang:<id> for matlab,mojo,nim,objective-c,ocaml,pascal,perl,php,powershell,prolog,python,racket,r,ruby,scala,smalltalk,solidity,sql,swift,systemverilog,typescript,verilog,vhdl,visual-basic,webassembly,x86-assembly,zig." > tasks/logs/guide-b.log 2>&1 &
$AGY -p "$common Task id guide-c: keys roadmap:<id> for all 27 files in src/content/roadmaps (with phases)." --sandbox --effort high > tasks/logs/guide-c.log 2>&1 &
$AGY -p "$common Task id guide-d: keys track:linux, track:git, track:dsa, track:hardware, distro:<id> for all 22 distros in src/content/linux/distros.ts, and coa (15 stages, one per chapter)." --sandbox --effort high > tasks/logs/guide-d.log 2>&1 &
wait
echo "guides round finished $(date +%T)"
