import type { Chapter } from '../types'

export const chapter: Chapter = {
  id: 'machine-cpu', part: 'machine', title: 'Inside a modern CPU core',
  summary: 'Follow a loop from instruction fetch to retirement, then follow a shared cache line from one core to another.',
  sections: [
    {
      id: 'core-fetch', title: 'Find the next instruction before its address is certain', tags: ['fetch', 'prediction', 'decode'], scene: 'ooo-core',
      paragraphs: [
        'Consider a loop that sums words in an array and branches back while a counter is nonzero. An instruction set architecture or ISA defines what the loads, additions and branch mean to software. An x86-64, Armv9-A or RISC-V implementation can realize its own ISA with a simple pipeline or an elaborate speculative engine while preserving the required architectural results.',
        'Fetching starts with an instruction address, translation and access to an instruction cache. A direction predictor estimates whether a conditional branch will be taken, and target prediction helps supply the next fetch address. The core can therefore fetch another block while the arithmetic that determines the real branch outcome is still waiting for its inputs.',
        'The decoders identify instruction boundaries and translate operations into forms that the execution machinery can schedule. An x86 instruction can have a variable number of bytes and can describe both arithmetic and a memory operand. Many high-performance x86 cores cache decoded micro-operations, or µops, so a hot loop can avoid repeating much of that decode work.',
        'When a branch resolves differently from the prediction, the core redirects fetch and discards younger work on the wrong path. Recovery time depends on when the branch gets its operands and how much useful work was displaced. Correct predictions matter even for tiny loops whose instruction bytes have long since arrived in the instruction cache.',
      ],
      rules: ['The ISA defines visible instruction behavior.', 'Direction and target are distinct predictions.', 'A µop cache holds decoded work.', 'A redirect discards younger wrong-path instructions.'],
      example: 'Suppose a trace retires 1,000 instructions, including 200 conditional branches. If 10 branches mispredict and each adds 15 otherwise unhidden cycles, recovery adds 150 cycles, or 0.15 cycles per retired instruction. This model counts lost time separately from baseline execution.',
      practice: [
        ['Why can two x86-64 cores take different times on one binary?', 'Their predictors, decode widths and caches can differ even when both implement every instruction used.'],
        ['What does a decoded loop still need from the predictor?', 'The front end still needs a next address each time control reaches a branch in the loop.'],
        ['Why might a branch on a cache miss be expensive to mispredict?', 'Its condition arrives late, allowing substantial younger work to accumulate before execution redirects fetch.'],
      ],
    },
    {
      id: 'core-rename', title: 'Give each register result its own name', tags: ['rename', 'registers', 'ROB'],
      paragraphs: [
        'A compiler reuses architectural register names because the ISA exposes a finite set. Imagine one instruction computing a value in RAX and a later independent instruction replacing RAX with zero. A core with register renaming can keep both versions alive internally, allowing consumers of the old result to read it after the new writer has entered the pipeline.',
        'At rename, the core looks up the physical-register tags for source operands and assigns a fresh destination from a free list. It updates a speculative map so subsequent instructions reading the destination get the new tag. Reading the old source mapping first matters for an instruction such as ADD RAX, RBX, which both reads and replaces the value of RAX.',
        'The physical register file holds many more versions than the programmer can address. Renaming removes false dependencies caused by reusing a name, including write-after-write and write-after-read hazards. A consumer that actually needs the value produced by an older multiply still has a true dependency and must wait for that physical result.',
        'A reorder buffer or ROB records instructions or groups of micro-operations in program order, even when the execution units finish them in another order. The entries track completion and information needed to commit or recover. If speculation fails, the core can reconstruct a valid map and release discarded resources without exposing wrong-path register results to the program.',
      ],
      rules: ['Rename sources before replacing the destination mapping.', 'Each new live register version needs storage.', 'A true read-after-write dependency survives renaming.', 'The ROB preserves program order for retirement.'],
      example: 'Let RAX initially map to P7. An ADD that updates RAX reads P7 and writes P20, then an independent MOV RAX, 5 writes P21. A consumer between those instructions keeps tag P20, and a consumer after the MOV gets P21. Neither needs to search the register file for the latest value.',
      practice: [
        ['Can the MOV finish before the ADD?', 'Yes, if execution resources are available. It writes a separate physical register and has no need for the ADD result.'],
        ['Why can a shortage of free registers stall rename?', 'A new destination needs space while older versions may still be needed for recovery or by in-flight consumers.'],
        ['What happens to a correct-path reader already bound to P20?', 'Its operand tag stays P20 even after the architectural mapping changes, preserving the value it must consume.'],
      ],
    },
    {
      id: 'core-issue', title: 'Issue ready work and resolve memory dependencies', tags: ['scheduler', 'ports', 'load/store'],
      paragraphs: [
        'A scheduler holds renamed operations until their inputs are available and a suitable execution path is free. An execution port accepts particular classes of work, such as integer arithmetic, address generation or floating-point multiplication. Even independent instructions can queue behind one another if they all need the same limited resource.',
        'Distinguish the latency of an operation from the rate at which the unit accepts new inputs. A pipelined multiplier might accept a fresh independent operation every cycle even though its result takes several cycles to emerge. A running product feeds each result into the next operation and exposes the full latency unless the algorithm has other independent work.',
        'Load and store units calculate addresses and keep records of outstanding memory operations. If an older store covers exactly the bytes requested by a younger load, forwarding can deliver the pending value directly from the store machinery. Address alignment, overlap size and data readiness affect which cases can take that shortcut on a given implementation.',
        'Memory disambiguation determines whether a load can pass an older store whose address is still uncertain. A speculative core may predict that the accesses are independent and execute the load early. If the store later resolves to overlapping bytes and the load consumed stale data, the machine must replay affected work before making those results architectural.',
      ],
      rules: ['Ready operands and a suitable port are both required.', 'Throughput counts new work per unit time.', 'Store forwarding requires the correct bytes.', 'A failed memory dependency prediction requires recovery.'],
      example: 'Assume a multiplier with latency 4 cycles and capacity one operation per cycle. Four independent products can start in cycles 0, 1, 2 and 3, finishing in cycles 4 through 7. A chain of four dependent products starts in cycles 0, 4, 8 and 12 and finishes in cycle 16.',
      practice: [
        ['What limits two ready operations needing a single issue port?', 'Even with all operands ready, that port can accept only its supported number of operations per cycle.'],
        ['Why keep the address and data of a pending store?', 'A younger load must be checked for overlap and may obtain the matching bytes before the store reaches cache.'],
        ['Why can an independent add run while a load misses?', 'Its source tags can already be ready, letting the scheduler issue it while the memory request remains outstanding.'],
      ],
    },
    {
      id: 'core-retire', title: 'Retire in order and stop at a precise fault', tags: ['retirement', 'exceptions', 'SMT'],
      paragraphs: [
        'Execution produces tentative results, and retirement makes a completed prefix of the program architectural. A long-latency operation at the head of the reorder buffer can hold up many younger instructions that have already finished. This arrangement gives software a simple sequential boundary while letting hardware overlap operations across that boundary internally.',
        'Consider an ordinary scalar load that triggers a page fault because its virtual page is absent. The core records the fault and delivers it when that instruction reaches the appropriate retirement boundary. Earlier instructions have taken effect, younger ones have no architectural results, and the saved instruction pointer lets the kernel resume the load after fixing the mapping.',
        'Stores need similar care because another core must never observe an ordinary wrong-path store as a committed write. A common implementation keeps speculative stores buffered until they are safe to release. A retired store can still wait in a store buffer for cache-line ownership, so instruction retirement and visibility to another core need separate timestamps.',
        'Simultaneous multithreading or SMT supplies multiple architectural thread contexts to one physical core. Each context has its own instruction pointer and register state, while the threads compete for shared machinery such as execution ports and some caches. A sibling can fill idle slots during stalls, though two threads saturating the same ports can slow one another down.',
      ],
      rules: ['Retirement advances a completed program-order prefix.', 'A fault on a squashed path is discarded.', 'A retired store can await global visibility.', 'SMT contexts share physical execution capacity.'],
      example: 'Suppose a core can retire four instructions per cycle and the oldest of 12 entries waits another 20 cycles for its load. The 11 younger completed instructions cannot retire through that gap. Once the load completes, draining all 12 takes at least three retirement cycles.',
      practice: [
        ['Why can the kernel restart a faulting scalar load?', 'The architectural boundary identifies that instruction and retains the effects of its older predecessors.'],
        ['What if the faulting load was fetched after a mispredicted branch?', 'Correction of the older branch squashes the load, so the wrong-path fault never reaches architectural delivery.'],
        ['When might a second SMT thread add little throughput?', 'If both threads continuously need a saturated execution unit, the second context cannot increase its physical capacity.'],
      ],
    },
    {
      id: 'core-coherence', title: 'Pass a writable cache line between cores', tags: ['MESI', 'MOESI', 'chiplets'], scene: 'cpu-die',
      paragraphs: [
        'Each core can read and write through private caches, so several copies of the same physical line may exist. A coherence protocol tracks which copies can supply data and which core may modify it. The unit of ownership on common x86 systems is a 64-byte line, even when an instruction changes only a single byte in that line.',
        'In the MESI model, a Shared line can be clean in several caches, while Exclusive permits a single clean holder to start writing locally. Modified means the holder has the current dirty version, and Invalid means its copy cannot satisfy a read. A writer of a Shared line requests ownership and waits for required invalidations before other cores can observe its change.',
        'MOESI adds an Owned state that permits a dirty shared line with a designated owner responsible for supplying current data. A coherence directory or snoop mechanism helps locate holders and route requests across the interconnect. These state names are teaching models, and real protocols can add transient states while messages and acknowledgments are in flight.',
        'Chiplets put groups of cores or I/O functions on separate dies inside one package. A cache request may stay inside one core cluster, cross to another die, or ultimately reach a memory controller through the package fabric. Threads repeatedly changing adjacent counters can therefore spend considerable time transferring ownership even though the counters have different software names.',
      ],
      rules: ['Coherence applies per cache line.', 'Modified data can be newer than DRAM.', 'A writable copy needs exclusive write permission.', 'False sharing requires distinct data on one coherence line.'],
      example: 'Place eight 8-byte counters in a 64-byte aligned array. They occupy one line, so alternating writers on two cores can keep invalidating each other. Giving each counter its own aligned 64-byte slot grows this array from 64 to 512 bytes while separating ownership traffic.',
      practice: [
        ['Can two cores read one clean line concurrently?', 'Yes. Shared copies serve local reads until a writer requests permission that invalidates those copies.'],
        ['Why might aligning only the array start fail to fix false sharing?', 'Alignment locates the first element but leaves neighboring small elements packed into the same line.'],
        ['Does coherence by itself order accesses to different addresses?', 'It maintains agreement for each line. Cross-address ordering also depends on the memory model and synchronization.'],
      ],
    },
    {
      id: 'core-power', title: 'Choose cores and clocks within a power budget', tags: ['turbo', 'P-cores', 'E-cores'],
      paragraphs: [
        'A performance core devotes substantial area to keeping one thread moving, including wide issue paths and a large window of outstanding work. An efficiency core can use a smaller design that fits more cores in a given area or consumes less energy for suitable work. The labels describe design priorities and do not predict which core finishes every workload most efficiently.',
        'The 2021 Intel Core i9-12900K combines eight P-cores with eight E-cores. Each P-core supports two hardware threads, while each E-core supports one on this processor. The operating system therefore schedules onto unequal logical CPUs and can use topology, utilization and hardware feedback when placing a latency-sensitive foreground task.',
        'Turbo control raises frequency when electrical, power and thermal limits allow. A short single-thread burst may fit inside the package budget at a higher frequency than a long run with all cores active. As temperature rises or current reaches a limit, the controller can reduce voltage and frequency even while software continues asking for maximum performance.',
        'Timing an application requires separating clock speed from work done per cycle. Hardware counters can record retired instructions and cycles for a measured thread, and wall time also includes time waiting or descheduled. On a hybrid machine, record which core type ran the thread because cache behavior, issue capacity and sustained frequency all affect interpretation.',
      ],
      rules: ['Dynamic switching power scales roughly as C × V² × f for fixed activity.', 'Turbo depends on available headroom.', 'Logical CPU count includes SMT contexts.', 'CPU time for a fixed run ≈ instructions × cycles per instruction ÷ frequency.'],
      example: 'Suppose a loop retires 3 billion instructions at 1.2 average cycles per instruction while continuously running at 4 GHz. Its core time is 3.6 billion cycles ÷ 4 billion cycles/s = 0.9 s. At 3 GHz and the same cycle count it takes 1.2 s, before scheduler delays.',
      practice: [
        ['How many logical CPUs does a fully enabled i9-12900K expose?', 'Eight dual-threaded P-cores supply 16 contexts and eight single-threaded E-cores supply eight, for 24 total.'],
        ['Why compare long and short benchmark runs?', 'A short burst and a sustained run can encounter different thermal and power limits and therefore different clocks.'],
        ['Why can a lower-clocked core win a particular benchmark?', 'It can require fewer cycles for the same work through better prediction, cache locality or execution throughput.'],
      ],
    },
  ],
}
