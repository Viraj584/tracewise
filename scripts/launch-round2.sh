#!/usr/bin/env bash
# Launch round 2 once both agent quotas have reset. Each job logs to tasks/logs/<id>.log.
cd "$(dirname "$0")/.."
AGY=~/.local/bin/agy
common="Read AGENTS.md and tasks/codex-deepen.md. Use src/content/languages/rust.ts, haskell.ts and src/content/roadmaps/backend.ts as depth benchmarks. No installs, no git writes, no template generator scripts. Do not stop to ask questions."

codex exec -s workspace-write -C "$PWD" -o tasks/logs/codex-distros.last.md "You are a coworker on the Tracewise project. $common Task id codex-distros: deepen src/content/linux/distros.ts (only that file) so every distro passes: npx tsx scripts/validate-content.ts --only distros. Each distro's install and 3 mastery stages must be specific to that distro (its package manager, init, bootloader defaults, release tooling, community docs). Work one distro at a time. Write tasks/reports/codex-distros.md." > tasks/logs/codex-distros.log 2>&1 &

codex exec -s workspace-write -C "$PWD" -o tasks/logs/codex-tracks2.last.md "You are a coworker on the Tracewise project. $common Task id codex-tracks2: deepen src/content/tracks/linux.ts and src/content/tracks/git.ts (only those files) until npx tsx scripts/validate-content.ts --only tracks --ids linux,git passes. Then do tasks/codex-library.md. Write tasks/reports/codex-tracks2.md." > tasks/logs/codex-tracks2.log 2>&1 &

$AGY -p "You are a coworker on the Tracewise project in this directory. $common Task id deepen-7: deepen these language files only (src/content/languages/<id>.ts): ada, fortran, cobol, pascal, visual-basic, objective-c, groovy, smalltalk, apl, nim, crystal. For legacy languages include modern relevance (COBOL on z/OS with CICS/JCL/DB2, Fortran 2018 + coarrays + HPC, SPARK Ada in avionics/rail). Gate after each: npx tsx scripts/validate-content.ts --only languages --ids <id>. Write tasks/reports/deepen-7.md." --sandbox --effort high > tasks/logs/deepen-7.log 2>&1 &

$AGY -p "You are a coworker on the Tracewise project in this directory. $common Task id deepen-8: deepen these roadmap files only (src/content/roadmaps/<id>.ts): mobile, game-dev, compilers, gpu-hpc, vlsi-digital-design, robotics, blockchain, qa-testing, quantum-computing. dependsOn lists DIRECT prerequisites only. books/certifications must reference ids in src/content/books.ts / certifications.ts (read only). Gate after each: npx tsx scripts/validate-content.ts --only roadmaps --ids <id>. Write tasks/reports/deepen-8.md." --sandbox --effort high > tasks/logs/deepen-8.log 2>&1 &

wait
echo "round 2 finished at $(date +%T)"
