import type { Chapter } from '../types'

export const chapter: Chapter = {
  id: 'machine-storage', part: 'machine', title: 'Storage, flash and filesystems',
  summary: 'Trace bytes from spinning platters and 3D NAND charge traps through the FTL, NVMe queues, the Linux block layer, filesystem metadata and power-safe fsync.',
  sections: [
    {
      id: 'storage-hdd', title: 'Measure seek and rotation on a spinning disk', tags: ['HDD', 'seek time', 'rotational latency', 'NCQ'],
      paragraphs: [
        'A hard disk drive stores bits as magnetized regions along concentric tracks on rigid platters spinning continuously around a spindle. Read and write heads ride nanometers above each platter surface on a cushion of air at the end of a pivoted actuator arm. Every random access pays a mechanical bill because a voice-coil motor must swing physical mass to the target cylinder and settle cleanly over the track before reading a single bit.',
        'Two mechanical delays dominate that random access time: seek time and rotational latency. Typical modern 7200 RPM desktop and nearline drives need roughly 8 to 9 ms for an average seek across the platter, while one full revolution takes 60,000 ÷ 7200 ≈ 8.33 ms, putting average rotational latency at half a turn or 4.17 ms. Slower 5400 RPM drives stretch that half-rotation to about 5.56 ms, while legacy 15,000 RPM enterprise disks cut it to 2.0 ms at the expense of heat, noise and smaller platter diameter.',
        'Once the head settles on track, magnetic flux transitions stream past continuously without extra seeks. Drives use zone bit recording to pack more sectors onto the longer outer tracks than the shorter inner tracks, so a modern 3.5-inch 7200 RPM drive typically sustains 150 to 260 MB/s sequentially near the outer edge and noticeably less near the spindle. Random 4 KiB reads cannot amortize the mechanical overhead, so queue-depth-1 random throughput stalls near 80 IOPS even though sequential bandwidth is hundreds of megabytes per second.',
        'To recover part of that gap under concurrent workloads, SATA Native Command Queuing (NCQ) lets the host issue up to 32 outstanding commands so the drive firmware can reorder them by radial distance and angular arrival time. An onboard DRAM cache absorbs small bursts and prefetches sequential sectors ahead of the reader. High-capacity shingled magnetic recording (SMR) drives overlap adjacent tracks like roof shingles to raise areal density, which preserves sequential streaming speed but turns random overwrites into slow read-modify-write sweeps across whole bands.',
      ],
      rules: [
        'Average rotational latency equals half of one platter revolution (30,000 ÷ RPM in ms).',
        'Random queue-depth-1 HDD IOPS ≈ 1000 ÷ (seek + half rotation + transfer) in ms.',
        'Zone bit recording makes outer tracks stream faster than inner tracks.',
        'NCQ reorders queued requests by head position and platter angle to shrink dead time.',
      ],
      example: 'Take a 7200 RPM HDD with an 8.5 ms average seek and a 200 MB/s sequential transfer rate. Half a rotation adds 4.17 ms, while transferring a 4 KiB block takes 4096 ÷ 200,000,000 ≈ 0.02 ms, totaling 12.69 ms per random read. At queue depth 1 that yields 1000 ÷ 12.69 ≈ 79 IOPS, or about 316 KiB/s — under 0.2% of the drive’s sequential bandwidth.',
      practice: [
        ['Why does doubling a drive’s sequential transfer rate barely speed up random 4 KiB reads?', 'At 200 MB/s a 4 KiB transfer lasts only 0.02 ms, whereas seek and rotational wait consume more than 12 ms, so mechanical positioning dominates total latency.'],
        ['How does NCQ raise random IOPS without spinning the platters faster?', 'Holding multiple queued commands lets the drive pick whichever pending sector will rotate beneath the head soonest along a nearby track, reducing average seek and wait per I/O.'],
        ['Why do random overwrites hurt shingled magnetic recording (SMR) drives?', 'Because adjacent write tracks overlap, modifying one sector disturbs neighboring tracks, forcing the drive to read, rewrite and relocate an entire multi-megabyte shingled band.'],
      ],
    },
    {
      id: 'storage-nand', title: 'Trap charge inside 3D NAND stacks', tags: ['3D NAND', 'charge trap', 'TLC', 'QLC'],
      paragraphs: [
        'Solid-state drives eliminate moving parts by storing bits as electrical charge trapped inside tiny MOSFET-like memory cells. Older planar NAND trapped electrons on a conductive polysilicon floating gate insulated by silicon dioxide, while modern 3D NAND overwhelmingly uses a non-conductive silicon-nitride charge-trap film wrapped around a vertical channel. During programming, internal charge pumps drive roughly 18 to 20 V onto a wordline so electrons tunnel into the trap layer via Fowler-Nordheim tunneling, raising the cell’s threshold voltage; reading applies reference voltages and senses whether current conducts along the NAND string.',
        'A cell can store more than one bit by partitioning its threshold-voltage range into finer levels: SLC stores 1 bit across 2 states, MLC stores 2 bits across 4 states, TLC stores 3 bits across 8 states, and QLC stores 4 bits across 16 states. Squeezing more states into the same finite voltage window narrows the margin separating adjacent levels. Programming therefore requires more precise Incremental Step Pulse Programming cycles and reading requires more reference-voltage comparisons, increasing latency while cutting endurance as oxide wear blurs neighboring voltage distributions.',
        'Shrinking planar cells below roughly 15 nm ran into physics limits: each gate held too few electrons to sense reliably and neighboring cells interfered strongly through capacitive coupling. Industry moved to 3D NAND by standing strings vertically and stacking 100 to over 200 wordline layers inside a single die, relaxing horizontal cell size while multiplying bit density per square millimeter. Dies are further subdivided into two or four planes that can execute page reads or programs in parallel on matching addresses.',
        'Trapped electrons are never completely permanent. Charge leaks gradually over months of unpowered retention (faster at elevated temperatures), repeated reads on neighboring wordlines nudge unselected cells via read disturb, and every program/erase cycle damages the tunnel oxide — limiting typical endurance from tens of thousands of cycles on SLC to roughly 1,000–3,000 on consumer TLC and 500–1,000 on QLC. Controllers therefore reserve extra spare bytes in every page for strong low-density parity-check (LDPC) error correction and shift read reference voltages dynamically as cells age.',
      ],
      rules: [
        'A NAND cell encoding n bits must reliably separate 2ⁿ threshold-voltage states.',
        'Moving from SLC toward QLC raises density per die while reducing voltage margin, speed and endurance.',
        '3D NAND stacks wordline layers vertically so cells stay physically large enough to hold stable charge.',
        'LDPC error correction in spare page bytes repairs raw bit errors from wear, retention and read disturb.',
      ],
      example: 'Suppose a cell’s usable threshold-voltage range spans 4.8 V from the lowest erased state to the highest programmed state. TLC places 8 states across 7 intervals, averaging 4.8 ÷ 7 ≈ 0.69 V between state centers, whereas QLC places 16 states across 15 intervals, leaving only 4.8 ÷ 15 = 0.32 V between centers before accounting for distribution spread and guard bands.',
      practice: [
        ['Why does QLC flash read and write slower than SLC flash made on the same process?', 'Distinguishing 16 tightly packed voltage states demands more incremental programming pulses to land inside narrow margins and more stepped reference reads to resolve all four bits accurately.'],
        ['Why did 3D NAND replace shrinking planar NAND cells?', 'Planar cells below roughly 15 nm stored too few electrons and suffered severe cell-to-cell interference, whereas vertical stacking increases density while keeping individual cells larger and more reliable.'],
        ['How does an SSD recover when an aging cell’s threshold voltage drifts across a nominal boundary?', 'The controller applies soft-decision LDPC decoding using spare parity bytes and, if hard reads fail, retries with shifted reference voltages to track the drifted threshold distribution.'],
      ],
    },
    {
      id: 'storage-ftl', title: 'Program pages, erase blocks and remap in the FTL', tags: ['FTL', 'wear levelling', 'TRIM', 'write amplification'], scene: 'ssd-nand',
      paragraphs: [
        'NAND flash imposes a strict structural asymmetry between writing and erasing. A controller reads and programs data one page at a time — typically 16 KiB of user payload plus ECC bytes on modern 3D TLC and QLC dies — yet can only erase an entire erase block holding hundreds or thousands of pages, commonly 4 MiB to over 64 MiB on high-layer 3D NAND. Because programming only adds trapped charge and erasing requires a shared high-voltage pulse across the whole block, an SSD cannot overwrite a 4 KiB sector in place.',
        'Operating systems still expect a block device where any 4 KiB Logical Block Address (LBA) can be overwritten freely, so the SSD controller runs firmware called the Flash Translation Layer (FTL). On an update, the FTL programs the new 4 KiB data into an already-erased free page, updates its LBA-to-Physical-Block-Address (L2P) map, and marks the previous physical location invalid. Writing out of place turns scattered host overwrites into sequential page programs inside open erase blocks while hiding flash geometry from the OS.',
        'Once free erased blocks run low, the FTL runs garbage collection (GC): it chooses a victim block containing stale pages, copies every still-valid page to a fresh block, updates their L2P mappings, and erases the victim block. Those internal copies raise the Write Amplification Factor (WAF = bytes written to NAND ÷ bytes written by the host), burning both write bandwidth and finite program/erase endurance. Wear levelling pairs with GC — directing new writes to lower-wear blocks dynamically and periodically relocating cold static data out of lightly used blocks — so erase cycles accumulate evenly across the drive.',
        'Two controls keep garbage collection from spiraling out of control: over-provisioning (OP) and TRIM (called Dataset Management Deallocate in NVMe). Over-provisioning holds back hidden spare blocks — commonly about 7% on consumer SSDs from binary-versus-decimal capacity slack and around 28% on write-intensive enterprise drives — so GC always finds victim blocks with fewer valid pages to rescue. Without TRIM, deleting a file only clears filesystem metadata and leaves the FTL treating dead pages as valid, forcing GC to copy deleted data repeatedly.',
      ],
      rules: [
        'NAND reads and programs in pages (~16 KiB) but erases only in whole blocks (multi-MiB).',
        'The FTL remaps logical LBAs to physical flash pages so updates write out of place.',
        'Write amplification factor (WAF) equals flash bytes written divided by host bytes written.',
        'Over-provisioning and TRIM reduce the valid-page ratio that garbage collection must copy.',
      ],
      example: 'Consider an SSD with 16 KiB pages and 1024 pages per 16 MiB erase block. When a nearly full drive picks a victim block with 60% valid pages (614 valid, 410 invalid), reclaiming 410 free pages forces 614 internal copies, giving WAF = (410 + 614) ÷ 410 ≈ 2.50. Adding over-provisioning that drops the victim’s valid share to 25% (256 valid, 768 invalid) cuts WAF to 1024 ÷ 768 ≈ 1.33.',
      practice: [
        ['Why does deleting a 50 GB file without TRIM still leave an SSD performing extra internal writes later?', 'The filesystem marks those blocks free only in its own metadata, so without a TRIM command the FTL assumes those pages still hold live user data and copies them during garbage collection.'],
        ['Why do enterprise SSDs reserve far more over-provisioning than consumer drives?', 'Extra hidden spare capacity lowers the average fraction of valid pages inside victim blocks during sustained random writes, reducing write amplification, tail latency and flash wear.'],
        ['What is the difference between dynamic and static wear levelling?', 'Dynamic wear levelling spreads incoming host writes across currently free blocks, whereas static wear levelling also migrates rarely modified cold data off low-erase blocks so those healthy blocks join the active pool.'],
      ],
    },
    {
      id: 'storage-caching', title: 'Hide flash latency with SLC caches, DRAM and HMB', tags: ['SLC cache', 'DRAM', 'HMB', 'channels'],
      paragraphs: [
        'Programming TLC or QLC cells directly is slow because multi-level threshold placement can take hundreds of microseconds to over a millisecond per page. To absorb bursty writes at multi-gigabyte-per-second speeds, modern SSD controllers run a portion of TLC or QLC blocks in pseudo-SLC (pSLC) mode, storing only 1 bit per cell with wide voltage margins and single-pass programming. When the drive goes idle, firmware folds three pSLC pages into one TLC page — or four into one QLC page — reclaiming the fast cache space.',
        'Most consumer SSDs allocate a dynamic pSLC cache out of whatever free TLC or QLC blocks remain, so the available burst window shrinks as the drive fills. If a sustained write outlasts the cache, the controller must both write incoming data directly to native TLC/QLC and fold earlier pSLC blocks at the same time to free space, causing throughput to drop sharply — often from 5000+ MB/s down to a few hundred MB/s on QLC drives. Peak datasheet figures reflect the pSLC burst, while steady-state workloads live on the slower post-cache folding rate.',
        'Random I/O performance depends just as heavily on where the controller stores its L2P mapping table. Mapping every 4 KiB LBA with a 4-byte physical pointer takes roughly 1 MiB of metadata per 1 GiB of SSD capacity, or 2 GiB on a 2 TiB drive. Higher-end SSDs mount onboard DRAM so lookups finish in nanoseconds, whereas cost-optimized DRAM-less NVMe drives use Host Memory Buffer (HMB) to borrow a small slice of host RAM — typically 32 to 64 MiB over PCIe — to cache the hottest L2P entries.',
        'Whenever a random read misses a small HMB or internal controller SRAM cache, the FTL must first read the needed mapping page from NAND before reading the user data page. That extra lookup roughly doubles flash read latency across working sets larger than the cached portion of the map. Meanwhile, high sequential throughput comes from striping blocks across 4 to 8 independent NAND channels on client NVMe controllers (and up to 16 on enterprise drives), each wired to multiple multi-plane dies so dozens of slow flash operations overlap in flight.',
      ],
      rules: [
        'Pseudo-SLC mode stores 1 bit per TLC or QLC cell for fast burst writes and folds data later.',
        'Dynamic SLC caches shrink as a drive fills, and sustained writes fall back to native folding speed.',
        'A 4 KiB L2P mapping table requires roughly 1 GiB of DRAM per 1 TiB of drive capacity.',
        'DRAM-less NVMe SSDs cache hot map entries in host RAM via HMB, while cold random reads cost an extra NAND map fetch.',
      ],
      example: 'A 2 TiB SSD addressed in 4 KiB logical blocks contains 2 × 2⁴⁰ ÷ 4096 = 536,870,912 entries. At 4 bytes per physical pointer, the full L2P table occupies 2,147,483,648 bytes (2 GiB = 2048 MiB). A 64 MiB Host Memory Buffer holds only 64 ÷ 2048 = 3.125% of that map (64 GiB of active space), so uniform random reads across the whole drive miss HMB nearly 97% of the time.',
      practice: [
        ['Why can a 2 TB NVMe SSD write a 50 GB file at 5 GB/s when mostly empty, yet slow dramatically when 85% full?', 'Dynamic pSLC caches borrow unallocated TLC/QLC blocks, so at 85% full far fewer free blocks are available for 1-bit mode and the transfer hits slow native TLC/QLC writing and folding much sooner.'],
        ['Why does a DRAM-less HMB SSD often feel indistinguishable from a DRAM SSD in light desktop use yet lag on huge random-access databases?', 'Typical desktop hot working sets fit comfortably within 32 to 64 MiB of cached L2P entries (covering tens of gigabytes), whereas a terabyte-scale random working set thrashing HMB triggers extra NAND reads to fetch map pages.'],
        ['How can an SSD deliver 7 GB/s sequentially when a single NAND die transfers far less than 1 GB/s?', 'The controller stripes data across 4 to 8 independent NAND channels, each connected to multiple multi-plane dies, overlapping reads and programs across dozens of flash planes simultaneously.'],
      ],
    },
    {
      id: 'storage-nvme', title: 'Drive parallel queues over NVMe and PCIe', tags: ['NVMe', 'submission queue', 'doorbell', 'IOPS'], lab: 'io',
      paragraphs: [
        'Legacy AHCI over SATA was engineered for spinning disks, exposing a single command queue limited to 32 entries. Submitting work through AHCI required slow uncacheable register reads across the chipset and forced CPU cores to contend on one shared lock. Modern NVMe SSDs attach straight to PCIe lanes — delivering roughly 7 to 7.5 GB/s usable throughput on PCIe 4.0 x4 and over 14 GB/s on PCIe 5.0 x4 — where dozens of internal NAND dies sit starved unless the host can submit deep, lockless concurrency.',
        'NVMe replaces that single bottleneck with paired circular ring buffers living in host RAM: Submission Queues (SQs) holding 64-byte commands and Completion Queues (CQs) holding 16-byte completion entries. The specification allows up to 65,535 I/O queue pairs, each up to 65,536 entries deep, and real controllers typically provision enough pairs for every CPU core to own a dedicated queue. Because each core enqueues into its own SQ and reaps its own CQ, submission needs no cross-core synchronization.',
        'Executing one NVMe read follows a clean four-step handshake across PCIe. First, the driver writes a 64-byte command containing Physical Region Page (PRP) pointers or Scatter-Gather Lists for DMA buffers into the SQ in host memory, then writes the updated SQ tail index to an MMIO doorbell register on the controller. Second, the controller DMA-reads the command, pulls flash pages across its channels, DMA-writes the payload straight into host RAM, and posts a 16-byte completion into the CQ. Third, the SSD fires a per-core MSI-X interrupt (or lets a latency-critical thread poll the CQ phase bit directly), and fourth, the driver updates the CQ head doorbell.',
        'This internal concurrency explains the huge gap between queue-depth-1 and high-queue-depth SSD benchmarks. A single 4 KiB read still spends roughly 40 to 100 µs traversing PCIe, controller firmware and NAND sensing, capping one synchronous thread to around 10,000–25,000 IOPS. By Little’s Law (IOPS ≈ queue depth ÷ average latency), keeping dozens of requests in flight across cores or asynchronous I/O fills all channels and dies in parallel, scaling throughput into hundreds of thousands or over a million IOPS before internal queueing pushes latency upward.',
      ],
      rules: [
        'NVMe pairs Submission and Completion ring buffers in host RAM, commonly one pair per CPU core.',
        'Updating an MMIO tail doorbell triggers the SSD to DMA-fetch commands and move payloads directly to RAM.',
        'Little’s Law connects concurrency, latency and rate: IOPS ≈ queue depth ÷ average latency.',
        'NVMe signals completions with per-core MSI-X interrupts or low-latency CQ phase-bit polling.',
      ],
      example: 'Suppose a PCIe 4.0 NVMe SSD completes a 4 KiB random read in 70 µs at queue depth 1, giving 1 ÷ 0.000070 ≈ 14,286 IOPS (about 58.5 MB/s). Raising concurrency to queue depth 64 across 8 channels increases average latency modestly to 110 µs under light contention, yielding 64 ÷ 0.000110 ≈ 581,818 IOPS (about 2.38 GB/s) — over 40× higher throughput while still below the PCIe 4.0 x4 link limit.',
      practice: [
        ['Why does giving each CPU core its own NVMe Submission and Completion Queue matter at high IOPS?', 'Dedicated per-core queues eliminate cross-core spinlock contention and cache-line bouncing on shared queue pointers, allowing I/O submission rate to scale cleanly with core count.'],
        ['What happens immediately after the Linux NVMe driver writes the Submission Queue tail doorbell?', 'That single MMIO write notifies the SSD controller that new commands sit in host RAM; the controller then initiates PCIe DMA reads to fetch the 64-byte commands and begin servicing them.'],
        ['Why can single-threaded random read performance look similar on PCIe 4.0 and PCIe 5.0 SSDs?', 'At queue depth 1, latency is dominated by NAND cell sensing time and firmware overhead (~40–100 µs) rather than PCIe link bandwidth, so doubling the bus rate barely moves single-request latency.'],
      ],
    },
    {
      id: 'storage-block', title: 'Schedule requests through the Linux block layer', tags: ['blk-mq', 'I/O scheduler', 'io_uring', 'O_DIRECT'],
      paragraphs: [
        'Between a filesystem and a device driver sits the Linux block layer, which translates file byte ranges into sector-addressed I/O wrapped in struct bio objects. Each bio specifies a target block device, a starting 512-byte sector, a read or write flag, and a scatter-gather list of memory pages (bio_vec). Before handing work to the driver, the block layer plugs short bursts of sequential bios so it can merge adjacent ranges into larger contiguous requests, or split requests that exceed device limits such as max_sectors_kb.',
        'Early Linux kernels funneled all block traffic through a single request queue protected by a global lock, which saturated CPUs long before NVMe drives reached their limits. Linux replaced that bottleneck with blk-mq (the multi-queue block layer), organized into two tiers: per-CPU software staging queues (blk_mq_ctx) mapped onto hardware dispatch queues (blk_mq_hw_ctx) that correspond directly to the NVMe controller’s Submission Queues. Keeping submission and MSI-X completion on the same core preserves CPU cache locality and scales past millions of IOPS.',
        'Between staging and hardware dispatch, a configurable I/O scheduler — visible under /sys/block/<dev>/queue/scheduler — can reorder or throttle requests. Spinning disks rely on mq-deadline (bounding request wait times while sorting by sector) or bfq (protecting interactive desktop responsiveness), whereas fast NVMe SSDs typically default to none because flash has no seek penalty and software reordering costs CPU cycles for little gain. Schedulers like kyber remain useful on NVMe when administrators want explicit read/write latency targets under mixed heavy load.',
        'User-space programs also choose how aggressively they cross the kernel boundary. Standard read() and write() copy through the kernel page cache, whereas opening a file with O_DIRECT bypasses the page cache and transfers directly via DMA between aligned user buffers and the block device — preferred by databases managing their own buffer pools. For peak asynchronous concurrency, io_uring places lockless submission and completion rings in shared memory between user space and the kernel, amortizing syscall overhead across batches or avoiding syscalls altogether in SQPOLL mode.',
      ],
      rules: [
        'The Linux block layer represents scatter-gather disk transfers as struct bio and merges or splits requests.',
        'blk-mq maps per-CPU software queues onto hardware dispatch queues to remove global locking.',
        'NVMe drives commonly run the none scheduler; HDDs use mq-deadline or bfq to reduce head movement.',
        'O_DIRECT bypasses the page cache, while io_uring batches asynchronous I/O through shared rings.',
      ],
      example: 'Suppose an application appends 16,384 sequential 4 KiB blocks per second (64 MiB/s) through buffered writes. If block-layer plugging merges every 32 adjacent 4 KiB pages into a single 128 KiB request, the NVMe driver issues only 16,384 ÷ 32 = 512 commands per second instead of 16,384, cutting doorbell writes, DMA descriptor setups and completion interrupts by 32× for the same 64 MiB/s payload.',
      practice: [
        ['Why do Linux distributions typically assign the none scheduler to NVMe drives while keeping mq-deadline or bfq on SATA HDDs?', 'HDDs lose milliseconds per seek so sorting requests by sector saves substantial time, whereas NVMe flash has uniform microsecond access across addresses and an internal controller that schedules across channels faster than host software.'],
        ['Why does a database engine like PostgreSQL or RocksDB sometimes choose O_DIRECT over buffered I/O?', 'Databases maintain their own application-aware buffer pool and eviction policies; O_DIRECT avoids storing duplicate copies of the same pages in both user memory and the kernel page cache and prevents unpredictable kernel writeback stalls.'],
        ['How does io_uring lower CPU cost per I/O compared with calling pread() in a loop?', 'Instead of trapping into the kernel once per request, io_uring lets the application enqueue many operations into a shared ring buffer and submit or harvest completions in a single syscall or via a kernel polling thread.'],
      ],
    },
    {
      id: 'storage-filesystems', title: 'Map files with inodes, journals and copy-on-write', tags: ['ext4', 'btrfs', 'inodes', 'CoW'],
      paragraphs: [
        'A block device presents only a flat sequence of numbered sectors; a filesystem organizes those sectors into directories, names, permissions and crash-consistent allocations. On Unix-style filesystems such as ext4, each file’s identity is its inode, which holds ownership, timestamps, size, link count and block-location metadata, while a directory is a table mapping filenames to inode numbers. Separating names from inodes allows multiple hard links to reference one file and lets an unlinked file stay readable until the last open descriptor closes.',
        'Listing every 4 KiB block pointer individually wastes space and forces extra metadata reads on large files, so modern filesystems — including ext4, XFS, btrfs and NTFS via its Master File Table (MFT) runs — record contiguous runs as extents. An extent compresses an entire contiguous region into a compact tuple of logical file offset, block count and starting physical block; a single 12-byte ext4 extent covers up to 128 MiB of 4 KiB blocks directly inside the inode. NTFS similarly embeds very small files right inside their 1 KiB MFT record so opening them needs no separate data seek.',
        'Creating or extending a file modifies several structures at once — free-space bitmaps, the inode, extent trees and directory entries — so a power cut midway leaves inconsistent metadata. Journaling filesystems (ext4’s JBD2 journal and NTFS’s $LogFile) write pending metadata changes sequentially into a write-ahead journal first, commit the transaction record, and only then checkpoint modifications to their home locations; after a crash, replaying committed journal entries restores structural consistency in seconds. In ext4’s default data=ordered mode, file data reaches disk before its metadata commits so a crash never exposes stale blocks inside a newly grown file.',
        'Copy-on-Write (CoW) filesystems such as btrfs and ZFS avoid overwriting live blocks altogether. Any modification writes new data blocks to free space, writes updated parent B-tree nodes all the way up to the tree root, and finally atomically updates a single superblock pointer to the new generation. Because previous tree roots stay intact until reclaimed, CoW enables near-instant snapshots and end-to-end data checksums that catch silent corruption, though frequent random overwrites inside large files like VM images can cause fragmentation and extra write amplification unless tuned or marked nodatacow.',
      ],
      rules: [
        'Inodes store file attributes and block locations; directories only map filenames to inode numbers.',
        'Extents replace per-block pointer lists with compact (logical offset, length, physical start) tuples.',
        'Journaling logs metadata transactions sequentially before updating home locations for fast crash recovery.',
        'Copy-on-write allocates new blocks and tree paths, then atomically switches the root pointer.',
      ],
      example: 'A contiguous 128 MiB file occupies 131,072 KiB ÷ 4 KiB = 32,768 blocks. Tracking those with 4-byte block pointers requires 32,768 × 4 = 131,072 bytes (128 KiB, or 32 separate 4 KiB metadata blocks). One 12-byte ext4 extent describes all 32,768 blocks inline inside the inode, shrinking the block map by more than 10,000× and eliminating indirect-block reads.',
      practice: [
        ['Why does deleting a huge log file sometimes fail to free disk space immediately according to df?', 'Unlinking removes only the directory entry pointing to the inode; as long as a running daemon holds an open file descriptor to that inode, the filesystem keeps its data blocks allocated until the descriptor closes.'],
        ['What crash bug does ext4’s default data=ordered journaling mode prevent?', 'If metadata committed before data blocks were written, a crash could leave a newly extended file pointing at old uninitialized blocks belonging to previously deleted files; ordering data writes before metadata commit prevents that leak.'],
        ['Why do Copy-on-Write filesystems make snapshots nearly instantaneous yet struggle more with random database overwrites?', 'A snapshot simply preserves an extra reference to the current B-tree root with almost zero copying, whereas random 4 KiB overwrites allocate new scattered blocks and rewrite ancestor B-tree nodes up to the root, increasing fragmentation and write amplification.'],
      ],
    },
    {
      id: 'storage-durability', title: 'Guarantee durability past the page cache and fsync', tags: ['page cache', 'fsync', 'FUA', 'PLP'],
      paragraphs: [
        'When an application calls write(), Linux normally copies the buffer into RAM inside the page cache, marks those pages dirty and returns success immediately — microseconds before a single byte hits the SSD. Background kernel writeback threads flush dirty pages asynchronously once they outlive dirty_expire_centisecs (commonly 30 seconds) or cross dirty_background_ratio thresholds. Write-back caching hides latency and lets the block layer merge adjacent updates, but an abrupt power failure erases every dirty page still resident only in volatile DRAM.',
        'To cross from volatile RAM to persistent storage, software calls fsync(fd), which forces the kernel to flush all dirty data pages and file metadata to the device and wait for acknowledgement; fdatasync(fd) omits non-critical metadata like modification timestamps when the file size has not changed, often saving an extra metadata write. Crucially, POSIX does not require fsync() on a file to flush its directory entry. After creating a new file or atomically replacing an existing one with rename(), a crash-safe program must also call fsync() on the parent directory file descriptor so the name itself survives reboot.',
        'Durability still fails if the SSD acknowledges writes from its own volatile DRAM write cache before committing them to flash. The kernel therefore pairs fsync() with an NVMe Flush command — or flags individual writes with Force Unit Access (FUA) — commanding the controller to make the data non-volatile before completing the request. Consumer SSDs without backup power must stall until flash programming completes, whereas enterprise SSDs include Power-Loss Protection (PLP) holdup capacitors sized to drain the DRAM write cache and FTL metadata into NAND during an outage, letting them acknowledge Flush safely in tens of microseconds.',
        'Because drives generally guarantee atomic updates only at single-sector granularity (512 bytes or 4 KiB), overwriting a 16 KiB configuration file or database page in place risks a torn write if power fails mid-transfer, leaving half old bytes and half new bytes. Reliable software protects updates either with an append-only Write-Ahead Log (WAL) plus checksums or by writing a complete temporary file, calling fsync() on it, atomically calling rename() over the target path, and calling fsync() on the containing directory. Every layer from application syscall to flash capacitor must cooperate for that durability guarantee to hold.',
      ],
      rules: [
        'write() returns after copying into the RAM page cache and does not guarantee bytes reached flash.',
        'fsync(fd) flushes file data and metadata; new or renamed files also need fsync() on the parent directory.',
        'NVMe Flush and FUA force buffered data past a drive’s volatile DRAM cache into non-volatile storage.',
        'Enterprise PLP capacitors back the drive’s DRAM cache across power loss, dramatically cutting safe fsync latency.',
      ],
      example: 'Compare single-threaded database commits that write a 4 KiB WAL record and call fdatasync() after each transaction. On a consumer SSD without PLP, an NVMe Flush takes roughly 500 µs (0.5 ms), capping throughput at 1000 ÷ 0.5 = 2,000 commits/s. On an enterprise PLP SSD, capacitor-backed DRAM completes Flush in roughly 25 µs (0.025 ms), reaching 1000 ÷ 0.025 = 40,000 commits/s — a 20× speedup despite similar sequential ratings.',
      practice: [
        ['Why can a newly saved file disappear after a power outage even though the program called fsync() on the file?', 'fsync(fd) persists the file’s data and inode, not necessarily the directory block linking its filename to that inode; durable creation or atomic rename also requires calling fsync() on the parent directory.'],
        ['How does an enterprise SSD with Power-Loss Protection (PLP) stay both fast and crash-safe on fsync()?', 'Holdup capacitors store enough energy to flush the controller’s DRAM write buffer and FTL map into NAND if power drops, so the drive can safely acknowledge NVMe Flush as soon as data reaches DRAM.'],
        ['Why do editors and databases avoid overwriting an important file directly in place?', 'Because storage hardware guarantees atomicity only per 512-byte or 4 KiB sector, a power cut during a multi-sector overwrite can produce a corrupted torn write mixing old and new bytes; write-temp, fsync and atomic rename prevent partial visibility.'],
      ],
    },
  ],
}
