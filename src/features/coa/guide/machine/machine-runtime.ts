import type { Chapter } from '../types'

export const chapter: Chapter = {
  id: 'machine-runtime',
  part: 'machine',
  title: 'From source code to a running process',
  summary:
    'Follow the software path the hardware actually executes: compiler, linker, loader, allocator, container boundary and the measurements that show where the time went.',
  sections: [
    {
      id: 'runtime-compile',
      title: 'Lower source code through IR to machine instructions',
      tags: ['compiler', 'IR', 'SSA', 'optimization'],
      scene: 'toolchain',
      paragraphs: [
        'A compiler is a pipeline of translations rather than a single leap from text to machine code. The front end lexes and parses the source into an abstract syntax tree, then checks names, types and scopes. It lowers that tree into an intermediate representation, often in static single assignment form, where every value is assigned exactly once and every use names the definition it depends on.',
        'The optimizer rewrites that representation while preserving observable behaviour. It inlines small functions, folds constants, removes dead code, hoists loop-invariant work and vectorizes independent iterations. Some optimizations expose more instruction-level parallelism; others reduce memory traffic or register pressure. Every transformation is a trade, because a larger code footprint can hurt the instruction cache even when it removes instructions.',
        'The back end selects target instructions, allocates registers and schedules operations for the machineâs pipelines. It must respect the instruction setâs latency, port constraints and calling convention. The assembler then encodes those instructions into an object file, leaving symbolic references unresolved. The result is not yet a program: it is a collection of sections, symbols and relocations that the linker will combine.',
        'Compilers are conservative because they must preserve behaviour for every valid input. Aliasing rules, undefined behaviour and volatile accesses limit what can be reordered or removed. A programmer who wants predictable machine code should inspect the generated assembly and the optimization remarks, not assume that a source-level loop maps directly to a hardware loop.',
      ],
      rules: [
        'The compiler preserves observable behaviour, not source-level structure.',
        'SSA makes definitions and uses explicit for optimization.',
        'Register allocation and scheduling are target-specific back-end work.',
        'Undefined behaviour gives the optimizer freedom to remove code.',
      ],
      example:
        'A loop that sums one million 32-bit integers touches 4 MB of data. If it runs at 10 GB/s from DRAM, the transfer alone takes 4 MB ÷ 10 GB/s = 0.4 ms. At 3 GHz that is about 1.2 million cycles; a scalar add loop would need roughly one cycle per element, so memory traffic rather than arithmetic often sets the floor.',
      practice: [
        ['What does static single assignment guarantee?', 'Each value has exactly one definition, and every use refers to that definition, which makes data-flow analysis explicit.'],
        ['Why can a compiler remove a loop that writes to a local variable but never reads it?', 'The write has no observable effect, so removing it preserves the program’s defined behaviour.'],
        ['Why inspect assembly after a source-level optimization?', 'The compiler may already have transformed the code, or may have been blocked by aliasing, and only the generated instructions show the real work.'],
      ],
    },
    {
      id: 'runtime-link',
      title: 'Resolve symbols and lay out an ELF image',
      tags: ['linker', 'ELF', 'relocation', 'PIC'],
      scene: 'toolchain',
      paragraphs: [
        'An object file contains machine code, data, a symbol table and relocation records. The symbol table names functions and global variables, while relocations describe every place where the final address is still unknown. A call to a function in another file is emitted with a placeholder and a relocation that tells the linker what kind of fix-up is required.',
        'The linker merges sections with the same permissions, resolves symbol references and assigns virtual addresses. It lays out the executableâs segments according to the program headers, grouping read-only code, read-write data and zero-initialized data into separate mappings. It also records the entry point and, for a dynamically linked program, the interpreter that will load shared libraries at run time.',
        'Position-independent executables avoid fixed absolute addresses so the operating system can place them anywhere in the address space. Code refers to external functions through a procedure linkage table and to global data through a global offset table. The dynamic linker fills those tables after mapping the libraries, which enables address-space layout randomization and shared library reuse across processes.',
        'Static linking copies the needed library code into the executable, producing a larger file that does not depend on the systemâs shared libraries. Dynamic linking keeps the file small and lets several processes share one copy of a library in physical memory, but it adds startup work and a compatibility surface. Neither choice changes the source code; they change what the loader must do before `main` runs.',
      ],
      rules: [
        'Relocations mark addresses that the linker must patch.',
        'Program headers describe the segments the loader maps.',
        'PIC uses indirection tables instead of fixed absolute addresses.',
        'Static and dynamic linking trade size, startup and compatibility.',
      ],
      example:
        'Suppose a program has 2 MB of code and 6 MB of read-only data in one shared library used by 40 processes. With dynamic linking, the library’s clean file-backed pages can be shared, so the physical memory cost is roughly one copy plus per-process page tables. Static linking would place a private copy in every executable and use far more disk space.',
      practice: [
        ['What is a relocation?', 'A record that identifies an address or offset the linker must fill in once the final layout is known.'],
        ['Why does a position-independent executable need a global offset table?', 'It reaches global data through an indirection table whose runtime address can be fixed up after the load address is chosen.'],
        ['What is one advantage of dynamic linking?', 'Shared library code can be mapped once and shared by many processes, reducing disk and physical memory use.'],
      ],
    },
    {
      id: 'runtime-load',
      title: 'Map an ELF file into a fresh address space',
      tags: ['execve', 'ASLR', 'loader', 'stack'],
      scene: 'virtual-memory',
      paragraphs: [
        'On Linux, `execve` asks the kernel to replace the current process image with a new program. The kernel checks execute permission, reads the ELF header and validates the program headers. It then tears down the old address space and creates a new one with the code, data and interpreter mappings the file requests.',
        'The loader does not copy the whole executable into memory immediately. It maps file-backed pages and lets the CPU fault them in on first access, so a large binary starts without reading every byte. Read-only code pages can be shared between processes running the same program. Writable data and the stack are private, and copy-on-write keeps a fork cheap until one process modifies a page.',
        'The kernel also builds the initial stack with the argument vector, environment vector and auxiliary vector, then sets the instruction pointer to the ELF entry point. For a dynamically linked program, that entry point belongs to the dynamic linker, which maps the required libraries and performs relocations before transferring control to the program. Address-space layout randomization chooses different base addresses on each run to make memory-corruption attacks harder.',
        'A process therefore sees a virtual address space full of mappings, not a flat block of RAM. `cat /proc/<pid>/maps` shows the code, heap, libraries, stack and anonymous regions. A page that has never been touched has no physical frame yet. The first read or write causes a page fault, and the kernel supplies a zero page or reads the file-backed page from the page cache.',
      ],
      rules: [
        'execve replaces the address space rather than editing the current one.',
        'File-backed pages are mapped lazily and faulted in on demand.',
        'ASLR randomizes base addresses, not the relative layout of a single image.',
        'A virtual mapping does not imply a resident physical page.',
      ],
      example:
        'A process reports 900 MB of virtual size but only 120 MB resident. The difference can include reserved but untouched heap, mapped file-backed pages that were never read, and shared library regions counted in the virtual total. Dividing resident memory by the number of mapped pages gives a more honest picture of the physical frames actually in use.',
      practice: [
        ['Why can a program start before all of its code is read from disk?', 'The loader maps file-backed pages and the CPU faults them in only when they are first accessed.'],
        ['What is the difference between virtual size and resident memory?', 'Virtual size counts mapped address ranges; resident memory counts physical frames currently backing those ranges.'],
        ['Why does ASLR not prevent all memory-corruption exploits?', 'It changes base addresses, but an attacker who can leak an address or overwrite a function pointer may still redirect execution.'],
      ],
    },
    {
      id: 'runtime-alloc',
      title: 'Serve malloc from arenas and page faults',
      tags: ['malloc', 'brk', 'mmap', 'fragmentation'],
      scene: 'virtual-memory',
      paragraphs: [
        'A program calls `malloc`, but the C library usually satisfies that request from memory it already owns. The allocator keeps free lists or size-class bins, splits larger blocks and reuses freed chunks. Small allocations come from per-thread arenas or thread caches to avoid a global lock. Only when the arena runs out does the allocator ask the kernel for more pages, using `brk` or `mmap`.',
        'The kernel does not hand over physical RAM immediately. It extends the virtual mapping, and the first touch of each new page triggers a page fault that allocates a zeroed frame. This is why a program can reserve a large buffer and show little resident memory until it actually writes to it. It also means that touching a large allocation for the first time can be much slower than reusing a warm buffer.',
        'Fragmentation is the hidden cost. External fragmentation leaves many small free blocks that cannot satisfy a larger request even though total free space is sufficient. Internal fragmentation wastes space inside a rounded-up allocation. Long-running processes can also accumulate freed memory in allocator caches instead of returning it to the operating system, which is why RSS may stay high after a workload finishes.',
        'Different allocators optimize different patterns. glibc malloc uses arenas and tcache; jemalloc and tcmalloc use size classes and per-CPU caches to reduce contention. A custom arena can be appropriate for a short-lived request, but a general-purpose allocator must balance speed, memory overhead and fragmentation across unknown workloads. Measuring allocation rate and peak live bytes is more useful than guessing.',
      ],
      rules: [
        'malloc usually recycles memory rather than calling the kernel every time.',
        'A new virtual page costs a fault and a zeroed physical frame on first touch.',
        'Fragmentation can waste memory even when the total free bytes look sufficient.',
        'Allocator caches may keep RSS high after the live set shrinks.',
      ],
      example:
        'A server allocates and frees one million 64-byte objects per second. At 16 bytes of allocator metadata per object, the metadata alone is about 16 MB of live bookkeeping if the objects overlap. If each object instead forces a separate 4 KB page, the same million objects would need about 4 GB of virtual address space, so pooling and size classes matter enormously.',
      practice: [
        ['Why does the first write to a freshly mallocâd page cost more than a later write?', 'The first write faults in a zeroed physical page; later writes hit an already mapped, resident page.'],
        ['What is external fragmentation?', 'Free memory is split into small non-contiguous blocks, so a large request cannot be satisfied even though total free space is enough.'],
        ['Why might RSS stay high after a program frees memory?', 'The allocator may retain freed pages in its own caches instead of returning them to the operating system.'],
      ],
    },
    {
      id: 'runtime-container',
      title: 'Isolate a process with namespaces and cgroups',
      tags: ['namespaces', 'cgroups', 'overlayfs', 'OCI'],
      scene: 'syscall-journey',
      paragraphs: [
        'A container is not a lightweight virtual machine. It is a group of ordinary Linux processes whose view of the system has been restricted by kernel features. Namespaces give a process its own process ID space, mount table, network interfaces, hostname, inter-process communication and user ID mapping. The process still runs on the host kernel and uses the host CPU instruction set directly.',
        'Control groups, or cgroups, limit and account for resources. A cgroup can cap CPU shares, memory, block I/O and the number of processes. When a container exceeds its memory limit, the kernel reclaims or kills processes inside that cgroup rather than the whole host. Controllers expose counters that make it possible to see whether a container is throttled or under memory pressure.',
        'A container image is a stack of read-only filesystem layers plus a writable layer. OverlayFS presents the combined tree, copying a file up to the writable layer when it is modified. The OCI image and runtime specifications define how an image is built and how a runtime such as runc creates the namespaces, mounts the root filesystem, applies cgroups and starts the process. Seccomp and capabilities then reduce the system calls and privileges available to it.',
        'Because the kernel is shared, a kernel vulnerability can affect every container on the host. Containers also share the host page cache and network stack unless configured otherwise, so noisy-neighbour effects remain possible. A virtual machine adds a hypervisor boundary and a separate kernel, at the cost of more memory and boot overhead. The right isolation level depends on the threat model, not on the word “container” alone.',
      ],
      rules: [
        'Namespaces change what a process can see; cgroups limit what it can use.',
        'Containers share the host kernel, unlike virtual machines.',
        'Overlay filesystems avoid copying whole images for every container.',
        'Seccomp and capabilities restrict the system-call surface.',
      ],
      example:
        'A container limited to 512 MB tries to allocate 700 MB. The cgroup memory controller charges the pages to that group, reclaims its page cache and may invoke the OOM killer inside the cgroup. The host may still have gigabytes free, but the container cannot use them because its limit, not total host memory, is the binding constraint.',
      practice: [
        ['Does a container run its own kernel?', 'No. It runs as processes on the host kernel, isolated by namespaces and constrained by cgroups.'],
        ['What does a cgroup memory limit control?', 'It bounds the memory charged to that group and triggers reclaim or an OOM kill inside the group when the limit is exceeded.'],
        ['Why can a container image be smaller than its apparent filesystem?', 'Its layers are shared read-only content, and the writable layer stores only changed files plus metadata.'],
      ],
    },
    {
      id: 'runtime-observe',
      title: 'Measure where the time actually goes',
      tags: ['perf', 'eBPF', 'flame graph', 'latency'],
      scene: 'pcie-dma',
      paragraphs: [
        'Performance work starts with a question, not a tool. Is the workload CPU-bound, memory-bound, blocked on I/O or waiting on a lock? A single wall-clock number cannot answer that. Counters such as instructions per cycle, cache misses, page faults and run-queue latency point to different bottlenecks. The first job is to separate time on the CPU from time off the CPU.',
        '`perf stat` gives aggregate hardware counters for a command, while `perf record` samples stacks to show where cycles are spent. Flame graphs aggregate those samples into a hierarchy, making wide bars visible as expensive call paths. `strace` shows system calls and their errors, and eBPF tools can trace kernel functions, scheduler latency and block I/O without recompiling the application.',
        'Latency and throughput are different targets. A storage device may deliver high throughput for large sequential I/O but poor latency for small random requests. A queue can hide latency by keeping many requests in flight, but it also adds waiting time. Littleâs law relates the two: the average number of requests in a system equals arrival rate multiplied by average time in the system.',
        'Measurements must be compared under the same conditions. CPU frequency scaling, turbo boost, page-cache state, background load and thermal throttling can all change the result. Record the workload, the input size, the kernel and the exact counters, then change one variable at a time. A benchmark that cannot be reproduced is an anecdote, not evidence.',
      ],
      rules: [
        'Separate CPU time from off-CPU wait time before optimizing.',
        'Counters and stack samples answer different questions.',
        'Latency and throughput need different benchmarks.',
        'Record the environment or the measurement cannot be trusted.',
      ],
      example:
        'A service handles 2,000 requests per second and each request spends 15 ms in the system on average. By Little’s law, the average number of in-flight requests is 2,000 × 0.015 = 30. If the arrival rate doubles while the service time stays at 15 ms, the in-flight count rises to 60 and queueing delay grows unless capacity is added.',
      practice: [
        ['What does an on-CPU flame graph miss?', 'Time a thread spends blocked, sleeping or waiting on I/O, because those samples are not on the CPU.'],
        ['Why can a high-throughput storage benchmark hide a latency problem?', 'Many requests in flight raise throughput while each individual request may still wait a long time.'],
        ['What should be recorded with a benchmark result?', 'The workload and input size, hardware, kernel, frequency and thermal state, cache state and the exact counters used.'],
      ],
    },
  ],
}
