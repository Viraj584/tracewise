# Task report: `machine-d` (`machine-journeys`)

## What was built
Wrote chapter 8 of Part 2 (*The working machine*) in `src/features/coa/guide/machine/machine-journeys.ts`, exporting `chapter` with `id: 'machine-journeys'`, `part: 'machine'`, and six end-to-end journey sections matching the structure and depth of `machine-memory.ts`:

1. `journey-keypress` (*From a key switch to a letter on screen*, `scene: 'keypress-to-pixel'`) — key matrix scan and debounce, USB HID boot report, xHCI polling and MSI-X interrupt, C-state wakeup, `evdev`/Wayland/XKB delivery, glyph rasterization, damage tracking, atomic KMS page flip, and DisplayPort/HDMI scanout.
2. `journey-exec` (*Running ./a.out from shell prompt to first instruction*, `scene: 'syscall-journey'`) — shell `clone` with copy-on-write, `execve` VFS/ELF header loading, lazy `PT_LOAD` VMAs and ASLR, auxiliary vector and `ld-linux` dynamic linking, TLB miss, hardware page walk, precise page fault at ROB retirement, and L1i fetch/decode into `_start`.
3. `journey-nvme-file` (*Reading a 2 GB file from an NVMe SSD*, `scene: 'ssd-nand'`) — `openat` dentry/inode resolution and extent trees, page-cache XArray lookup and readahead coalescing, `blk-mq`, 64-byte NVMe SQEs and PCIe MMIO doorbells, FTL lookup across parallel 3D NAND channels, LDPC ECC, DMA into host DRAM, MSI-X completion, and `read` vs `mmap`.
4. `journey-game-frame` (*One game frame from CPU draw call to monitor scanout*, `scene: 'gpu-sm'`) — multi-threaded CPU culling and Vulkan/D3D12 command buffer recording, ring submission and GPU doorbell over PCIe (contrasted with unified-memory SoCs), SM/CU vertex shading, 2×2 quad rasterization, early-Z rejection, fragment shading and ROPs, fences, and V-Sync vs VRR scanout.
5. `journey-web-request` (*From a NIC interrupt to a painted web page*, `scene: 'pcie-dma'`) — NIC PHY and RX ring DMA, MSI-X interrupt and NAPI budgeted polling, GRO and TCP/IP into socket buffers, `epoll_wait` wakeup, AES-NI TLS decryption and Brotli/gzip decompression, IPC to sandboxed renderer, DOM/CSSOM/layout, and GPU-composited tile painting.
6. `journey-oom` (*What happens when RAM runs out*, `scene: 'virtual-memory'`, `lab: 'paging'`) — demand-zero allocation, zone `high`/`low`/`min` watermarks and `kswapd`, LRU scanning, clean page-cache eviction with TLB shootdowns, dirty writeback vs swap and `zram`, direct reclaim, thrashing and `/proc/pressure/memory` (PSI), and the OOM killer (`oom_score_adj`, `SIGKILL`).

All seven other Part 2 chapters (*The machine on your desk*, *Inside a modern CPU core*, *RAM and the memory system*, *Storage*, *Inside a GPU*, *Buses and I/O*, and *Where software meets hardware*) are cross-referenced naturally in prose. Each section includes 4 detailed paragraphs, 4 rules, a worked numerical example, and 3 fully explained practice Q&As.

## Verification
- `npx tsx scripts/check-machine.ts machine-journeys`: passed (`✓ machine chapters pass`).
- `npx tsc --noEmit -p tsconfig.app.json`: passed with exit code 0.
- `npx oxlint src/features/coa/guide/machine/machine-journeys.ts`: passed with exit code 0 and no warnings.

## Skipped
- `boot-sequence` was intentionally not assigned to a journey section because none of the six journeys is system boot and `machine-software.ts` already uses `boot-sequence` on `firmware-handoff`; the boot-to-PID-1 handoff is cross-referenced in prose in `journey-exec`.

## Known issues
- None in `machine-journeys.ts`. Note that running `scripts/check-machine.ts` without a chapter filter checks every `SCENE_IDS` entry across all chapters in `src/features/coa/guide/machine/`; once `machine-storage.ts` lands alongside `machine-journeys.ts`, all 12 scene IDs are covered.
