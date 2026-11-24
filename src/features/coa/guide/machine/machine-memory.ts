import type { Chapter } from '../types'

export const chapter: Chapter = {
  id: 'machine-memory', part: 'machine', title: 'RAM and the memory system',
  summary: 'Work out the time to read a DRAM row, locate the physical page behind a virtual address and account for the RAM in a running Linux system.',
  sections: [
    {
      id: 'dram-row', title: 'Read a charge too small to drive a bus', tags: ['1T1C', 'row buffer', 'refresh'], scene: 'dram-bank',
      paragraphs: [
        'A conventional DRAM cell stores one bit as charge on a tiny capacitor. One access transistor connects that capacitor to a bitline when the controller selects its row through a wordline, giving the cell its 1T1C name. This compact arrangement fits a great many bits on a die, at the cost of needing separate circuitry to sense and restore their charge.',
        'Before activation, circuitry precharges a pair of bitlines near a reference level. Opening a row allows its cells to share charge with their bitlines, producing small voltage differences that sense amplifiers enlarge into stable logic levels. The amplifiers also drive the selected cells back toward full levels because charge sharing disturbed the stored values.',
        'Those sense amplifiers collectively hold the open row for subsequent column commands. A READ selects a group of columns and returns a burst over the data interface, while other bits from the same row stay available. A PRECHARGE closes the row and prepares its bank for another activation, making the order of incoming addresses important to performance.',
        'Stored charge leaks even when the processor never reads a cell. The memory controller schedules refresh operations that let the device restore groups of rows within a specified interval, with requirements that can depend on temperature. A bank occupied by refresh may delay ordinary accesses, so latency can vary even for an otherwise repetitive workload.',
      ],
      rules: ['1T1C means one transistor and one capacitor per bit.', 'ACTIVATE opens a row in a bank.', 'READ selects columns from the open row.', 'Refresh preserves idle data while power is present.'],
      example: 'Suppose a rank exposes 8 KiB of data per open row and a program consumes 64-byte cache lines. That row contains 8192 ÷ 64 = 128 lines. Consecutive requests mapped to that same row can share its activation, though the controller still issues column commands for the bursts.',
      practice: [
        ['Why does reading a cell require restoring its charge?', 'Connecting the capacitor to the bitline redistributes charge, so the sense amplifier drives the resolved value back.'],
        ['What stays open after a read burst?', 'The selected bank can retain the row in its sense amplifiers, allowing more column reads until precharge.'],
        ['Why can an untouched array still cost energy?', 'Its DRAM cells leak charge and must be refreshed periodically for the contents to remain valid.'],
      ],
    },
    {
      id: 'dram-timing', title: 'Put nanoseconds on a row conflict', tags: ['tRCD', 'CAS latency', 'tRP'],
      paragraphs: [
        'A memory timing such as CL16 expresses a number of clock cycles at a particular operating point. DDR4-3200 carries 3200 million transfers per second on each data pin by transferring on both clock edges. Its underlying clock is 1600 MHz and one timing cycle lasts 0.625 ns, twice the interval between successive data transfers.',
        'If the requested row is already open, a READ can begin once the controller has a legal command slot. CAS latency or tCL gives the interval from the read command to the first returning data for the selected operating mode. The rest of the burst follows over subsequent transfers, so first-word latency and completion time are distinct measurements.',
        'If the bank is precharged, issue ACTIVATE and wait tRCD before issuing READ. If a different row is open, first issue PRECHARGE and wait tRP before activating the desired row. Additional constraints can delay that first precharge, including the minimum active time tRAS and recovery time after a write to the currently open row.',
        'A processor load also needs address translation, cache lookup, interconnect travel and a turn in the controller queue. Many controllers reorder requests across banks or favor a ready row hit to keep the data bus occupied. The sum of three DRAM timings is therefore a component of latency under stated starting conditions, while a CPU benchmark measures the whole path.',
      ],
      rules: ['DDR clock period in ns = 2000 ÷ rate in MT/s.', 'Row hit first data ≈ tCL after READ.', 'Closed bank needs tRCD + tCL.', 'Eligible row conflict needs tRP + tRCD + tCL.'],
      example: 'Use DDR4-3200 with tRP, tRCD and tCL each set to 16 cycles. A ready row hit takes 16 × 0.625 = 10 ns from READ to first data. An immediately prechargeable conflict takes 48 × 0.625 = 30 ns from PRECHARGE to first data, assuming free command and data slots.',
      practice: [
        ['What is the corresponding first-data time for a precharged bank?', 'Activation and CAS each take 16 cycles in the example, so 32 cycles at 0.625 ns give 20 ns.'],
        ['Why can CL20 at DDR4-4000 match CL16 at DDR4-3200 in nanoseconds?', 'The faster setting has a 0.5 ns cycle, so both CAS delays are 10 ns despite different cycle counts.'],
        ['What might make the measured conflict take more than 30 ns?', 'The old row may still require recovery, other commands may occupy the bus, or the request may wait in a queue.'],
      ],
    },
    {
      id: 'dram-interfaces', title: 'Build bandwidth from pins, bursts and banks', tags: ['DDR5', 'LPDDR5', 'HBM', 'ranks'],
      paragraphs: [
        'Several DRAM chips can respond together as a rank, each supplying a slice of the transfer width. For example, eight x8 chips can supply 64 data bits per transfer on a conventional DDR4 rank. Another rank on the same channel adds storage and opportunities to schedule around busy banks, though both ranks still use the shared data bus.',
        'A desktop DDR4 data channel commonly spans 64 payload bits. A standard non-ECC DDR5 desktop DIMM divides 64 payload wires into two independently scheduled 32-bit subchannels, each normally using a 16-transfer burst. A subchannel can therefore deliver a complete 64-byte line while the other subchannel works on another request.',
        'LPDDR5 targets mobile systems where energy spent driving pins and waiting in standby matters to battery life. Short connections to nearby packages and low-power operating states help reduce that cost, and the designer chooses the number of interfaces to provision. A laptop specification that lists only a transfer rate leaves out the aggregate width needed to calculate peak bandwidth.',
        'High Bandwidth Memory or HBM stacks DRAM dies and connects them through vertical conductors, including through-silicon vias. A very wide interface beside a processor or accelerator moves many bits in parallel over short package connections. Stacking and advanced packaging raise manufacturing complexity, while the wide paths suit workloads that continually stream large quantities of data.',
      ],
      rules: ['Payload bandwidth = transfers/s × payload bytes/transfer.', 'A rank is a set of devices selected together.', 'Banks permit overlapping internal operations.', 'DDR5 subchannels can service separate requests.'],
      example: 'A single non-ECC DDR5-4800 DIMM exposes two 32-bit subchannels. Each has a peak of 4.8 billion transfers/s × 4 bytes = 19.2 GB/s, giving 38.4 GB/s in aggregate. A second independent controller channel with equivalent wiring doubles that peak to 76.8 GB/s.',
      practice: [
        ['How does one 32-bit DDR5 subchannel supply a 64-byte line?', 'Each transfer carries four bytes and a burst of 16 transfers carries all 64 bytes across the interface.'],
        ['Can another rank double bandwidth by driving the same wires simultaneously?', 'The ranks take turns driving the shared data bus, although their internal bank work can overlap.'],
        ['What information completes a bandwidth estimate from MT/s?', 'Count the independent data paths and their payload widths, subtracting any check bits dedicated to protection.'],
      ],
    },
    {
      id: 'dram-placement', title: 'Choose a controller and protect the transfer', tags: ['memory controller', 'NUMA', 'ECC'],
      paragraphs: [
        'A physical address must reach a particular controller, channel, rank, bank, row and column. Address selection can interleave consecutive lines among channels or combine address bits to distribute traffic. This mapping lets a long scan exploit several paths, though an unfortunate stride can still concentrate requests on a limited subset of banks.',
        'On a two-socket NUMA server, each processor can own memory controllers attached to its local DIMMs. A core can address pages on the other socket through a coherent link, but those accesses consume link capacity and typically take longer. A uniform virtual address space makes programming convenient while leaving physical placement visible in performance measurements.',
        'Linux commonly allocates anonymous pages on first write near the CPU taking the fault under the default local allocation policy. If a single setup thread initializes a large array, later workers on a second node can inherit a remote-memory workload. Inspecting /proc/self/numa_maps from the measured process helps connect its mappings to the nodes that supplied their pages.',
        'An ECC memory path sends check information along with payload data so the controller can detect and, for supported patterns, correct corruption. A common SECDED code corrects a single-bit error and detects a double-bit error in a protected word. DDR5 on-die ECC handles errors internal to a chip and leaves external bus protection dependent on the platform and module.',
      ],
      rules: ['NUMA locality follows physical placement.', 'Remote accesses consume inter-node bandwidth.', 'First touch can influence anonymous page placement.', 'SECDED guarantees apply per protected codeword.'],
      example: 'Suppose a service measures local reads at 90 ns and remote reads at 150 ns with one dependent load outstanding. With three local accesses per remote access, the mean is (3 × 90 + 150) ÷ 4 = 105 ns. Changing placement can reduce that average without changing the DIMM timings.',
      practice: [
        ['Why initialize partitions on the workers that will consume them?', 'Under local first-touch allocation this can place private writable pages near each worker and reduce remote traffic.'],
        ['Can a SECDED code correct two flipped bits in one codeword?', 'Its stated guarantee detects that pair but provides insufficient information to identify and repair both bits.'],
        ['Why might adding DIMMs to the quiet socket leave a busy socket slow?', 'The new capacity belongs to different controllers, so access placement and the inter-socket link still matter.'],
      ],
    },
    {
      id: 'dram-translation', title: 'Translate a virtual load in hardware', tags: ['MMU', 'TLB', 'huge pages'], scene: 'virtual-memory', lab: 'paging',
      paragraphs: [
        'A process names a byte with a virtual address. For a 4 KiB base page, the low 12 bits identify that byte inside the page and pass through translation unchanged. The memory management unit or MMU translates the remaining virtual page number to a physical frame and checks access permissions for the instruction performing the load.',
        'A translation lookaside buffer or TLB caches recent translations and permission information. On an x86-64 TLB miss, a hardware walker can follow page-table entries in memory starting from the table root named by CR3. Page-walk caches and ordinary data caches can supply intermediate entries, so a walk need not send a separate DRAM request for each level.',
        'In four-level x86-64 paging with ordinary 4 KiB pages, four groups of nine address bits select entries at successive levels. A present leaf supplies the frame and participates in permission checks along with the upper levels. An absent entry or a prohibited access can raise a page fault, letting the kernel allocate memory, load data or signal an invalid access.',
        'A 2 MiB huge page can terminate the walk one level earlier and cover many base pages with one cached translation. This increases TLB reach for large contiguous regions and can reduce time spent walking tables. The kernel must find suitably aligned physical space and manage the cost of moving, splitting or allocating a larger unit when only part of it is active.',
      ],
      rules: ['4 KiB pages preserve 12 offset bits.', 'A TLB miss starts translation work.', 'A page fault requires software handling.', 'TLB reach ≈ usable entries × bytes per page for a given page size.'],
      example: 'A 2 MiB aligned region contains 2,097,152 ÷ 4096 = 512 base pages. A scan touching one word per page may require 512 distinct base-page translations, while one suitable huge-page entry covers the whole region. The scan still performs 512 data accesses in either case.',
      practice: [
        ['Does every TLB miss require a context switch?', 'A hardware walk can refill a valid translation and resume the instruction without invoking the kernel.'],
        ['Which offset survives translation of virtual address 0x12345 on a 4 KiB page?', 'The low 12 bits are 0x345, so the translated byte lies 0x345 bytes from the start of its physical frame.'],
        ['Why might huge pages disappoint on a sparse mapping?', 'A large allocation can reserve physical space for unused neighbors while gaining little translation reuse.'],
      ],
    },
    {
      id: 'dram-accounting', title: 'Interpret “8 GB used” on Linux', tags: ['page cache', 'swap', 'zram'],
      paragraphs: [
        'Begin by finding the unit and the definition of used memory in the tool showing the number. Linux exposes MemFree and MemAvailable in /proc/meminfo, with the latter estimating how much memory can support new applications without swapping. The estimate includes some reclaimable memory and accounts for kernel needs, making a nearly empty free list quite ordinary.',
        'Reading a file commonly brings its contents into the page cache, where later readers can reuse the same physical pages. Clean file-backed pages can be dropped and fetched again, while dirty pages normally need writeback before eviction. A process mapping a shared library can count its resident pages in RSS even when other processes count those same frames too.',
        'A private anonymous page may contain heap data with no file copy to reload. Under pressure the kernel can save such a page to swap, reclaim its frame and restore the contents if the process touches it again. Swap occupancy alone says little about current delay because an idle process can leave cold pages swapped out long after pressure subsides.',
        'A zram block device stores compressed data in RAM and can serve as a swap target. Compressible anonymous pages then occupy less physical space at the cost of CPU time, metadata and future decompression. Inspect zramctl alongside vmstat swap-in and swap-out activity to distinguish an occasional cold page from a workload continually recycling its active data.',
      ],
      rules: ['Resident memory counts pages currently present.', 'RSS can double-count shared pages across processes.', 'Clean file-backed pages can be reclaimed and reread.', 'Compressed swap in zram still consumes physical RAM.'],
      example: 'Two processes each show 3 GiB resident, including the same 1 GiB of shared pages. If all remaining pages are private, their union occupies 2 + 2 + 1 = 5 GiB. Proportional set size splits the shared part, giving each process 2.5 GiB in this simplified accounting.',
      practice: [
        ['Why can closing a file leave its contents occupying RAM?', 'The kernel can retain clean cached pages for future reads and release them later when other allocations need space.'],
        ['What does 1 GiB compressed to 400 MiB in zram buy?', 'The payload saves about 624 MiB against uncompressed RAM, with actual savings reduced by metadata and allocation overhead.'],
        ['Why inspect swap traffic alongside usage?', 'Traffic shows pages moving during the observation interval, while occupancy includes pages parked there earlier.'],
      ],
    },
  ],
}
