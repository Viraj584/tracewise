# Linux and Git tracks

Each track now has six stages with six lessons apiece and ten projects spanning foundation through expert. Linux exercises follow a process through its descriptors, resource limits, filesystem and boot environment. Git exercises connect staged snapshots to review, recovery, offline transfers and conditional ref updates. Existing lesson and project IDs were retained.

The Linux and Git content gates passed individually and together. All 48 Bash snippets passed syntax checking. Exercises requiring a VM, signing keys, a hosted review service or repository writes were reviewed as instructions and were not executed end to end.

The sandbox denied the local IPC socket used by the `tsx` CLI. Validation used `node --import tsx scripts/validate-content.ts` with the requested track filters. Project lint passed with warnings outside the edited files. The project TypeScript check reported one error outside this task, an unused `mountIds` declaration in `src/content/linux/distros.ts` at line 28.
