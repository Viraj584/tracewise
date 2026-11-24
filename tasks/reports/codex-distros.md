# codex-distros

Deepened all 22 entries in `src/content/linux/distros.ts`. Each has an installation course, three mastery stages, four checkpoint projects and a 12-command reference. The courses contain 441 lessons and 275 shell examples in total.

The labs follow the installed system’s actual tools and release path. Examples include tracing Pop’s UEFI entries through kernelstub, comparing Tumbleweed distribution snapshots with local Snapper snapshots, supervising a logger with runit on Void, and testing which FreeBSD datasets survive a boot-environment switch. The release-specific boot and base-system distinctions follow the project documentation. [System76 bootloader guide](https://system76.com/support/bootloader/) · [openSUSE GRUB2-BLS announcement](https://news.opensuse.org/2025/11/13/tw-grub2-bls/) · [FreeBSD installation handbook](https://docs.freebsd.org/en/books/handbook/bsdinstall/)

## Verification

- Validated each distro individually, then passed the combined gate with `node --import tsx scripts/validate-content.ts --only distros`. The requested `npx tsx` entry point stopped before loading the validator because the sandbox denied its IPC socket.
- `npx tsc --noEmit -p tsconfig.app.json` and `npm run lint` passed. Lint reported warnings elsewhere in the repository and none in the distro file.
- Checked all shell examples and command-reference rows with `bash -n`, confirmed unique project IDs and passed `git diff --check` for the content file.

All requested distros are covered. Installation, upgrade and recovery exercises were not executed in guest VMs.
