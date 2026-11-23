# Task: tracks, distros, books, certifications, roadmaps (Codex) — id `codex-tracks`

The schema is `src/content/schema.ts`. Write ONLY these files:

1. `src/content/linux/distros.ts`: `export const distros: Distro[]`, 18–22 distros:
   - Ubuntu, Debian, Linux Mint, Pop!_OS, Fedora, RHEL / Rocky / AlmaLinux, CentOS Stream
   - Arch, EndeavourOS, CachyOS, Manjaro
   - openSUSE Tumbleweed and Leap
   - Gentoo, NixOS, Void, Alpine, Slackware, Kali, Parrot, Fedora Silverblue, FreeBSD (marked family `bsd`)

   Each distro needs:
   - an install stage (ISO, partitioning, bootloader, first-boot tasks)
   - 3 mastery stages specific to that distro (e.g. Arch: pacman/AUR/makepkg/mkinitcpio/systemd-boot/the ArchWiki; NixOS: flakes, home-manager, derivations; Gentoo: USE flags, kernel config, portage)
   - a cheatsheet of 12+ commands
   - 3–5 projects
2. `src/content/tracks/linux.ts`: `export const linuxTrack: Track`. Distro-agnostic Linux mastery, from the first terminal to a kernel/sysadmin level:
   - shell
   - filesystem hierarchy
   - permissions
   - processes and signals
   - systemd
   - networking (ip, ss, nftables)
   - storage (LVM, btrfs)
   - shell scripting
   - cron/timers
   - logs and journald
   - security (SELinux/AppArmor, ssh hardening)
   - performance (perf, eBPF)
   - kernel modules and building a kernel
   - LFS
   - containers from scratch (namespaces/cgroups)

   Use 6 stages (using levels repeatedly is fine) and a cheatsheet of 30+ commands.
3. `src/content/tracks/git.ts`: `export const gitTrack: Track`. Basics through to expert:
   - first commit
   - branching and merging
   - remotes and GitHub/GitLab flow
   - rebase, interactive rebase
   - conflict resolution
   - reflog and recovery
   - bisect
   - hooks
   - worktrees
   - submodules and subtrees
   - internals (objects, refs, packfiles)
   - signing
   - monorepo strategies
   - CI integration
   - team workflows (trunk-based, git-flow)

   Include a cheatsheet of 40+ commands.
4. `src/content/tracks/hardware.ts`: `export const hardwareTrack: Track`. Hardware skills for an engineering student who wants to build hackathon hardware:
   - electricity basics, Ohm's law
   - components (R, C, L, diodes, transistors, MOSFETs, op-amps)
   - reading datasheets
   - breadboarding and soldering
   - multimeter and oscilloscope
   - digital logic
   - microcontrollers (Arduino, ESP32, STM32, Raspberry Pi Pico)
   - GPIO, PWM, ADC
   - UART / I2C / SPI / CAN
   - sensors and actuators, motor drivers
   - power (regulators, batteries, LiPo safety)
   - RTOS (FreeRTOS)
   - PCB design in KiCad
   - FPGA basics
   - IoT (MQTT, BLE, LoRa)
   - edge ML (TinyML)

   Include 15+ hackathon-ready projects, each with a `parts` list and milestones.
5. `src/content/tracks/dsa.ts`: `export const dsaTrack: Track`. Data structures and algorithms through to competitive programming.
6. `src/content/books.ts`: `export const books: Book[]`, 120+ real books.
   - Cover every roadmap, the major languages, and these topics: CS fundamentals, OS, networks, compilers, architecture (Patterson & Hennessy, Hennessy & Patterson, Harris & Harris), digital design, electronics (*The Art of Electronics*, *Practical Electronics for Inventors*), security, ML, distributed systems (DDIA), and software craft.
   - `topics` must reference roadmap / track / language ids.
7. `src/content/certifications.ts`: `export const certifications: Certification[]`, 45+ real certifications.
   - Cover: cloud (AWS, Azure, GCP), Kubernetes (CKA/CKAD/CKS), Linux (LFCS, RHCSA, RHCE), networking (CCNA, Network+), security (Security+, CEH, OSCP, eJPT, PNPT, CISSP, BTL1), data/ML (TensorFlow Developer if still offered, Databricks, Google Data Analytics), HashiCorp Terraform, GitHub certs, and embedded/hardware where they exist.
   - Be honest about `value`: essential, valuable or niche.
   - If a cert has been retired or renamed, say so in `why`.
8. `src/content/roadmaps/<id>.ts`, one per roadmap, each exporting `export const roadmap: Roadmap`:
   - frontend, backend, fullstack, devops, cloud, sre
   - data-science, data-engineering, machine-learning, mlops, ai-engineering
   - cybersecurity-defensive, cybersecurity-offensive
   - mobile, embedded-iot, game-dev, systems-programming, networking, databases
   - blockchain, qa-testing, compilers, os-internals, gpu-hpc, vlsi-digital-design, robotics, quantum-computing

   Each roadmap is a DAG of 18–30 nodes with correct `dependsOn` links, 6–10 projects, and references to certification ids and book ids that exist in your own files. Use `languages` with these ids: c, cpp, rust, go, python, javascript, typescript, java, kotlin, c-sharp, swift, dart, sql, bash, verilog, vhdl, cuda, solidity.

## Done when
- `npx tsc --noEmit -p tsconfig.app.json` passes.
- Every cross-reference resolves: write a tiny script `scripts/check-refs.ts`, run it with `npx tsx scripts/check-refs.ts`, and fix every miss.
- Report written to `tasks/reports/codex-tracks.md`.
