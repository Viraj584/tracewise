# Task: "Part 2: The working machine" content (ids `machine-a`, `machine-b`)

The user wants the Architecture section to go far beyond their COA syllabus: a complete, truthful account of how a real computer works — how the CPU, RAM, SSD and GPU work internally, how they talk to each other, and how software and hardware meet. Part 1 (existing chapters) stays as is. You write Part 2.

## Files
- Write one file per chapter: `src/features/coa/guide/machine/<chapter-id>.ts`, exporting `export const chapter: Chapter = {...}` with `part: 'machine'`.
- Do NOT edit `guide/index.ts`, `types.ts`, pages or anything else; the lead wires chapters in by glob.
- Use the `Section` shape from `guide/types.ts` directly (object literals, not the `lesson()` helper, so you can give several practice questions).

## Chapters (ids fixed)
machine-a writes 1–4, machine-b writes 5–8.
1. `machine-map` — The machine on your desk: what is on a motherboard and why; CPU socket, DIMM slots, M.2, PCIe slots, chipset/PCH, VRMs and power delivery, clocks and PLLs, firmware flash, how components are wired (memory channels, PCIe lanes, DMI/Infinity Fabric), latency and bandwidth numbers every engineer should know (state them as approximate orders of magnitude with a year/generation), laptops/SoCs vs desktops, phones (Apple M-series / Snapdragon unified memory).
2. `machine-cpu` — Inside a modern CPU core: front end (fetch, branch predictors, decoders, µop cache), rename and register files, ROB, schedulers and ports, load/store units and memory disambiguation, retirement and precise exceptions, SMT, multi-core and the cache coherence (MESI/MOESI) fabric, chiplets, turbo/power/thermal limits, P-cores vs E-cores, ISA vs microarchitecture (x86-64, ARMv9, RISC-V).
3. `machine-memory` — RAM and the memory system: DRAM cell (1T1C), banks/rows/columns, activate/read/precharge, tRCD/tCL/tRP with a worked latency calculation, refresh, DDR4 vs DDR5 vs LPDDR5 vs HBM, channels/ranks, the memory controller, ECC, NUMA, the MMU + TLB + page walk in hardware, huge pages, what "8 GB used" really means (page cache, swap, zram).
4. `machine-storage` — Storage: HDD mechanics (seek, rotational latency) for contrast, NAND flash physics (floating gate / charge trap, SLC/MLC/TLC/QLC, 3D layers), pages vs blocks, erase-before-write, the FTL, wear levelling, garbage collection, write amplification, TRIM, over-provisioning, SLC cache, DRAM vs HMB, NVMe submission/completion queues and doorbells, the Linux block layer, filesystems (ext4/btrfs/NTFS concepts: inodes, journaling, CoW), the page cache, fsync and durability.
5. `machine-gpu` — GPUs: why GPUs exist (throughput vs latency), SM/CU structure, warps/wavefronts, SIMT and divergence, register file and shared memory, occupancy, memory hierarchy (L1/L2, GDDR6X/HBM3), tensor/matrix cores, the graphics pipeline (vertex → raster → fragment → ROP), compute (CUDA/ROCm/Vulkan compute), how the CPU drives a GPU (driver, command buffers, PCIe/BAR, page tables, unified memory), integrated vs discrete GPUs.
6. `machine-io` — Buses and I/O: PCIe (lanes, generations, link training, TLPs, BARs, enumeration), USB (host controller, HID polling, xHCI), MMIO vs port I/O, interrupts (legacy, APIC, MSI/MSI-X), DMA and IOMMU, NICs and the path of a packet (ring buffers, NAPI), Thunderbolt/CXL briefly, how a device driver is structured.
7. `machine-software` — Where software meets hardware: power-on (PSU power-good, reset vector, microcode, firmware/UEFI, Secure Boot), bootloader, kernel init, user mode vs kernel mode (rings / ELs), system calls (syscall instruction, what the kernel does), context switches and the scheduler on real cores, exceptions and page faults, timers, power states (C-states, P-states, S-states), virtualisation hardware (VT-x/AMD-V, EPT), how a compiled program becomes running instructions (ELF loading, dynamic linking).
8. `machine-journeys` — End-to-end journeys that tie it together, each told step by step across every component: (a) you press a key until a letter appears on screen; (b) `./a.out` from shell to first instruction; (c) opening a 2 GB file from an NVMe SSD; (d) one frame of a game from CPU draw call to monitor scanout; (e) a web page request from NIC interrupt to browser paint; (f) what happens when RAM runs out.

## Depth standard (hard minimums per section)
- 6–8 sections per chapter.
- `paragraphs`: ≥ 4 paragraphs, each ≥ 3 sentences, concrete and specific (name real structures, real numbers with units, real instructions/registers/commands). Explain *why* the hardware is built this way, not just *what*.
- `rules`: ≥ 4 crisp "at a glance" facts or formulas.
- `example`: a worked example with real numbers (e.g. DRAM latency from timings at a given MT/s; NVMe queue depth × latency → IOPS; occupancy from registers per thread).
- `practice`: ≥ 3 [question, answer] pairs, answers fully explained.
- `tags`: 2–4 short tags.
- `scene`: set it on sections where a 3D scene fits, using ids from `src/features/coa/scenes/ids.ts` (each scene id should be used at least once across Part 2; journeys use `keypress-to-pixel`, `syscall-journey`, `boot-sequence`, `pcie-dma`).
- `lab`: optionally link an existing lab id from `lab/catalog.ts` where relevant (cache, paging, pipeline...).
- Truthful only. When a number varies by product, say "typically" and name the generation. No invented URLs.

## Gate
- `npx tsc --noEmit -p tsconfig.app.json` clean for your files.
- `npx tsx scripts/check-machine.ts` passes for your chapters (the lead's depth check).
- Write `tasks/reports/<task-id>.md` when done.
