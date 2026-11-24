# Report: `machine-c`

## What was built
- Created `src/features/coa/guide/machine/machine-storage.ts` exporting `chapter: Chapter` (`id: 'machine-storage'`, `part: 'machine'`), matching the object-literal `Section` format and technical depth of `machine-memory.ts`.
- Wrote 8 sections covering every topic specified in `tasks/codex-machine.md` for chapter 4:
  1. `storage-hdd` — HDD mechanics, seek time, rotational latency, zone bit recording, NCQ and SMR contrast.
  2. `storage-nand` — Floating-gate vs charge-trap 3D NAND physics, SLC/MLC/TLC/QLC voltage margins, vertical stacking, planes, wear/retention/read disturb and LDPC ECC.
  3. `storage-ftl` (`scene: 'ssd-nand'`) — Page program vs block erase asymmetry, out-of-place FTL L2P remapping, garbage collection, write amplification factor (WAF), dynamic/static wear levelling, TRIM/Deallocate and over-provisioning.
  4. `storage-caching` — Dynamic/static pseudo-SLC caches and post-cache folding cliffs, L2P map sizing, onboard DRAM vs Host Memory Buffer (HMB) and multi-channel die parallelism.
  5. `storage-nvme` (`lab: 'io'`) — AHCI/SATA single-queue bottlenecks vs NVMe per-core Submission/Completion queues in host RAM, MMIO doorbells, DMA via PRP/SGL, MSI-X vs polling and Little’s Law IOPS scaling.
  6. `storage-block` — Linux block layer `struct bio` merging/splitting, two-tier `blk-mq` software/hardware queues, I/O schedulers (`none`, `mq-deadline`, `bfq`, `kyber`), `O_DIRECT` and `io_uring`.
  7. `storage-filesystems` — Superblocks, inodes vs directories, extents and NTFS MFT resident files, ext4/NTFS journaling (`data=ordered`), and btrfs/ZFS Copy-on-Write B-trees, snapshots and checksums.
  8. `storage-durability` — Linux page cache writeback, `write()` vs `fsync()`/`fdatasync()` and parent-directory `fsync()`, NVMe `Flush`/FUA, volatile drive write caches vs enterprise PLP capacitors and torn-write prevention.
- Each section includes 4 detailed multi-sentence paragraphs, 4 crisp rules, a worked numerical example with explicit arithmetic and units, 3 practice Q&A pairs with full explanations, and 4 short tags.

## Anything skipped
- None. All chapter 4 topics and depth requirements were implemented without touching any files outside the task scope.

## Known issues
- None.

## Verification
- `npx tsx scripts/check-machine.ts machine-storage`: passed (`✓ machine chapters pass`).
- `npx tsc --noEmit -p tsconfig.app.json`: passed with exit code 0.
- `npx oxlint src/features/coa/guide/machine/machine-storage.ts`: passed with exit code 0 (0 warnings/errors).
