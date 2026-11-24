import type { Chapter } from '../types'

export const chapter: Chapter = {
  id: 'machine-software', part: 'machine', title: 'Where software meets hardware',
  summary: 'Start at the reset vector and follow control into Linux, an ELF process and a virtual machine. At each transition, identify the register, mapping or saved state that makes the next instruction possible.',
  sections: [
    {
      id: 'firmware-handoff', title: 'From stable power to process one', tags: ['UEFI', 'reset', 'Secure Boot'], scene: 'boot-sequence',
      paragraphs: [
        'On an ATX desktop the power supply asserts its power-good signal after the main outputs stabilise. Platform logic sequences clocks and resets so the bootstrap processor begins fetching at its architectural reset vector. On modern x86 the initial linear instruction address is 0xFFFFFFF0, where the platform maps firmware rather than assuming DRAM already works.',
        'The initial firmware establishes enough temporary execution state to initialise the memory controller and train the installed DRAM. On supported processors firmware can load a vendor microcode update to correct internal processor behaviour before later software runs. Microcode executes inside the processor, whereas the firmware instructions that initiate the update execute as software.',
        'UEFI firmware discovers bootable devices and its boot manager selects an EFI executable according to boot policy. With Secure Boot enabled it checks candidate EFI images against authorised and revoked signatures or hashes. The next stage must enforce its own verification policy for later components if the platform is to maintain a chain of trust through kernel loading.',
        'A loader can place a Linux kernel and initramfs in RAM and hand off the firmware memory map while ending UEFI boot services. Linux establishes its own memory management, interrupt handling and scheduling, and initialises drivers needed for the root filesystem. Early userspace in the initramfs can mount the real root and transfer control to the long-lived init process.',
      ],
      rules: ['The x86 reset vector is at 0xFFFFFFF0.', 'DRAM needs controller initialisation before general use.', 'Secure Boot checks executable trust according to policy.', 'The first Linux userspace process has PID 1.'],
      example: 'The first 4 GiB of physical address space ends just before 0x100000000. Subtracting 0xFFFFFFF0 leaves 16 bytes from the reset address to that boundary. A small jump there can direct execution to a much larger firmware region mapped elsewhere in the boot address space.',
      practice: [
        ['Why put the reset code in a firmware mapping?', 'Immediately after reset DRAM may have no working timing configuration. A predefined mapping gives the CPU a reliable first fetch.'],
        ['Does accepting an EFI loader authenticate a separate initramfs automatically?', 'Trust extends only as far as enforced checks. The loader or another trusted stage must cover the initramfs for that guarantee.'],
        ['Why bundle storage drivers in an initramfs?', 'A driver needed to reach the root filesystem must be available before that filesystem can supply the rest of userspace.'],
      ],
    },
    {
      id: 'elf-image', title: 'How executable bytes acquire addresses', tags: ['ELF', 'dynamic linking', 'execve'],
      paragraphs: [
        'A compiler emits machine instructions and relocation records into object files, and a linker arranges code and data into an executable. Linux reads ELF program headers to construct a process image when execve succeeds. PT_LOAD entries describe ranges to map with specific permissions, so a stripped executable can run without a full symbol table for a debugger.',
        'A loadable segment gives a file offset, a virtual address, a file size and a memory size. File-backed pages supply initial bytes, while a writable segment can have a larger in-memory extent for zero-initialised objects such as a static array. Demand paging lets the kernel defer much of the physical work until the program actually touches those addresses.',
        'For a dynamically linked executable the PT_INTERP entry names the runtime interpreter, commonly a variant of ld-linux on a glibc system. The kernel supplies an initial stack containing arguments, environment and an auxiliary vector with facts such as the relocated program entry address. Execution initially begins at the interpreter entry so dependencies can be prepared.',
        'The dynamic linker maps required shared objects, resolves relocations and arranges symbol addresses using mechanisms such as the global offset table. Depending on link policy some function bindings can be deferred until first use. Control then reaches the executable entry, commonly _start, where startup code arranges the call into the language runtime and eventually main.',
      ],
      rules: ['PT_LOAD describes a segment to map.', 'p_memsz can exceed p_filesz.', 'PT_INTERP names the ELF interpreter.', 'Successful execve replaces the image and preserves the PID.'],
      example: 'Suppose a page-aligned writable segment has p_filesz = 4,096 bytes and p_memsz = 20,480 bytes. Linux must provide 16,384 additional zero bytes, the equivalent of four 4 KiB pages. Those pages need no initialised contents stored in the executable file.',
      practice: [
        ['Which read-only command shows the segments and interpreter?', 'readelf -l displays ELF program headers. Inspect LOAD sizes and flags and the interpreter path associated with INTERP.'],
        ['Why can two processes share library text at different virtual addresses?', 'Their page tables can map distinct virtual addresses to the same clean file-backed physical pages, with private writable data elsewhere.'],
        ['Why is main usually absent from the initial instruction pointer?', 'Dynamic linking and runtime setup precede the application function. The interpreter and executable each have their own entry point.'],
      ],
    },
    {
      id: 'privileged-entry', title: 'Crossing into the kernel for a read', tags: ['system calls', 'rings', 'entry state'], scene: 'syscall-journey',
      paragraphs: [
        'A Linux application on x86-64 normally executes at privilege ring 3 while the kernel executes at ring 0. Page permissions and privileged instruction checks prevent an application from directly manipulating kernel memory or interrupt routing. AArch64 provides a related separation using exception levels, commonly EL0 for applications and EL1 for the kernel.',
        'For a native Linux x86-64 read call, the wrapper places the syscall number in RAX and the descriptor, buffer address and count in RDI, RSI and RDX. The SYSCALL instruction enters at a kernel-configured address, saves the return RIP in RCX and flags in R11. Kernel entry code establishes a kernel stack and preserves the rest of the user context it needs.',
        'The kernel looks up the descriptor in the calling process and dispatches through the file operations associated with the open object. It handles user memory with access helpers because the pointer may cross an unmapped page or change while the call runs. A regular file can supply bytes from the page cache, while an empty blocking pipe can put the caller to sleep.',
        'When the operation finishes the kernel puts a result or negative error number in the saved return state and prepares to resume user execution. The libc wrapper typically translates a kernel error to a return of minus one and sets errno. A successful read can return fewer bytes than requested, so the caller must advance by the count it actually received.',
      ],
      rules: ['Native x86-64 Linux uses RAX for the syscall number.', 'SYSCALL saves the return RIP in RCX.', 'A privilege transition can keep the same current task.', 'read returns a byte count and zero can indicate end of file.'],
      example: 'A program needs a 4,096-byte record from a pipe. Its first read returns 1,536 bytes, so the next request starts at buffer + 1,536 and asks for 2,560 more bytes. Advancing by the original request size would leave an uninitialised gap even though the syscall succeeded.',
      practice: [
        ['Does every read issue a storage command?', 'The descriptor may name a pipe or socket. Even for a regular file, cached data can satisfy the call without device I/O.'],
        ['Does ring 0 execution imply the scheduler switched processes?', 'The same task can enter the kernel, complete a call and return directly. Scheduling another task is a separate operation.'],
        ['Why does the kernel use a controlled entry point?', 'The hardware redirects execution to code chosen by the kernel. That code can establish safe state before interpreting user-supplied arguments.'],
      ],
    },
    {
      id: 'schedule-time', title: 'How another thread gets the core', tags: ['scheduler', 'timers', 'context switch'], scene: 'cpu-die',
      paragraphs: [
        'Linux represents schedulable threads as tasks and tracks runnable work in per-CPU run queues. Each logical CPU can select a task subject to scheduling class, affinity and available capacity, while load balancing can move work between CPUs. Two SMT siblings have independent architectural contexts but share execution resources in the same physical core.',
        'A task waiting for a pipe can sleep until a producer changes the condition on which it waits. The wakeup path marks the task runnable and may notify another CPU to reconsider its current selection. Becoming runnable gives the task a chance to execute, while higher-priority work or affinity restrictions can delay its actual return to the processor.',
        'During a context switch the kernel saves the outgoing kernel execution context and restores the incoming task’s saved context and stack. A switch between address spaces may require changing the page-table root, with address-space tags helping preserve useful translations. Threads of one process generally share page tables even though each has separate registers and stack state.',
        'A hardware timer such as an x86 local APIC timer can request an interrupt at a programmed deadline. Kernel timekeeping and timers support wakeups, timeouts and decisions about preemption, and tickless operation can avoid periodic ticks on an idle CPU. The time source used to measure elapsed time and the device that signals a deadline perform distinct jobs.',
      ],
      rules: ['A runnable task may still be waiting for CPU time.', 'Affinity limits the CPUs eligible to run a task.', 'A thread switch restores a distinct execution context.', 'A deadline interrupt can wake a sleeping core.'],
      example: 'Pin two CPU-bound threads to the same logical CPU and consider a 100 ms interval with 4 ms spent on interrupts and other work. If the remaining CPU time is shared equally, each receives about 48 ms. A thread that sleeps for input can accumulate much less CPU time than wall time.',
      practice: [
        ['Why can migrating a task slow its next few instructions?', 'Its working set may be warm in another core’s private caches. Refilling local caches adds traffic even if the physical pages stay put.'],
        ['Why might a thread wake promptly but return to userspace late?', 'It can wait on a run queue after becoming runnable. Scheduling delay adds to the device or timer delay that caused the wakeup.'],
        ['What state differs between two threads sharing a process?', 'Each needs its own program counter, registers and stack, so the scheduler still switches execution context within one address space.'],
      ],
    },
    {
      id: 'fault-retry', title: 'When an instruction raises a page fault', tags: ['exceptions', 'paging', 'copy-on-write'], scene: 'virtual-memory',
      paragraphs: [
        'A synchronous exception arises while the CPU attempts a particular instruction, whereas an external interrupt can arrive independently of its operands. On x86 a page fault records the faulting linear address in CR2 and supplies an error code describing the access. The saved instruction pointer lets the kernel return to the faulting instruction if recovery succeeds.',
        'A translation lookaside buffer (TLB) miss can be resolved by the hardware page walker using valid page-table entries already in memory. A missing translation or prohibited access discovered during translation can instead raise a page fault. Linux consults virtual memory areas to decide whether the attempted access belongs to a valid mapping with appropriate permissions.',
        'A private writable mapping shared after fork can initially have read-only page-table entries in both processes. When one process writes, the kernel can allocate a private page, copy the old contents and update that process’s translation before resuming it. This defers the copying cost until a write actually requires separate contents.',
        'A file-backed fault can use a page already present in the page cache or wait for the filesystem and device to supply missing data. An access with no legal mapping can instead result in SIGSEGV being delivered to the process. Inspect minor and major fault counts when investigating pauses, since many recoverable faults involve no storage read at all.',
      ],
      rules: ['CR2 holds the x86 faulting linear address.', 'A TLB miss need not enter the kernel.', 'Copy-on-write can turn a protection fault into progress.', 'A resolved fault permits the instruction to retry.'],
      example: 'Suppose parent and child share 100 present 4 KiB private pages after fork. The child writes one byte on each of 10 distinct pages while the parent keeps its copies. Ordinary base-page copy-on-write adds 40 KiB of page data, plus bookkeeping, even though only 10 bytes changed.',
      practice: [
        ['Why is a read-only PTE compatible with a writable private mapping?', 'The mapping permits a write after the kernel makes a private copy. The temporary PTE protection triggers that transition.'],
        ['Why can a minor fault take CPU time without SSD activity?', 'Allocating a zeroed page, copying a page or installing a page-table entry all require kernel work with data already available in RAM.'],
        ['What makes a bad pointer different from a demand-paged pointer?', 'The kernel checks mapping and access rights. Only a legal access with appropriate backing can be repaired and retried.'],
      ],
    },
    {
      id: 'idle-power', title: 'Choosing how deeply the machine sleeps', tags: ['C-states', 'P-states', 'ACPI'],
      paragraphs: [
        'When a logical CPU has no runnable task it can execute an idle path instead of repeatedly checking a queue. On ACPI systems C-states describe processor idle states, with deeper states generally offering lower power and higher exit latency. Package-level savings may require other cores and devices to become quiet before shared hardware can power down.',
        'Performance states govern operating points while a processor is active. A frequency increase can finish compute-bound work sooner, but voltage, thermal limits and available current constrain the operating point the hardware actually chooses. Modern processors may choose from a range guided by software preferences rather than implementing each request as a fixed clock speed.',
        'System sleep states describe a wider transition involving devices, memory and platform firmware. In conventional ACPI S3 suspend, DRAM retains state while much of the machine powers down, and S4 hibernation preserves a system image on persistent storage. Platforms offering low-power idle in S0 can follow a different suspend path while presenting a similar user experience.',
        'A timer deadline and wakeup-latency constraints influence the idle state a kernel governor requests. Entering a deep state for a very short interval can cost more transition energy than it saves and can delay the next task. Linux exposes per-state residency and usage counters in cpuidle sysfs on supported systems, helping relate frequent wakeups to idle behaviour.',
      ],
      rules: ['C-states describe CPU idle.', 'P-states concern active performance.', 'S-states describe system power state.', 'Idle-state selection weighs residency and exit latency.'],
      example: 'Suppose a deeper idle state saves 2 W relative to a shallow state and costs an additional 100 microjoules per entry and exit combined. The energy break-even interval is 100 microjoules / 2 W = 50 microseconds. A latency requirement can rule it out even for longer intervals.',
      practice: [
        ['Why can frequent timer wakeups increase power at low average CPU load?', 'They split idle time into short intervals and repeatedly activate the core. Deep idle can become uneconomical or unavailable.'],
        ['What holds the contents of a conventional S3 session?', 'DRAM remains powered sufficiently to retain its contents. Resume code restores the surrounding platform and device state.'],
        ['Why might doubling frequency fail to halve execution time?', 'A memory-bound workload can spend much of its time awaiting data. DRAM access time need not scale with the core clock.'],
      ],
    },
    {
      id: 'guest-execution', title: 'Letting a guest kernel run on a real CPU', tags: ['VT-x', 'AMD-V', 'EPT'], scene: 'virtual-memory',
      paragraphs: [
        'Hardware virtualisation provides execution controls that let a hypervisor run guest operating systems on a physical processor. Intel VT-x distinguishes VMX root and non-root operation, and AMD-V provides related guest execution support through SVM. A guest kernel can run with its normal privileged programming model while hardware enforces additional controls selected by the host.',
        'A virtual CPU has architectural state, including registers and an instruction pointer, that the host schedules onto a logical CPU. With Intel VMX, a virtual machine control structure records guest and host fields and controls for entry and exit. Selected events cause a VM exit so the hypervisor can handle the condition and decide how to resume the guest.',
        'A guest page table translates a guest virtual address to what its kernel regards as physical memory. Intel Extended Page Tables (EPT) or AMD nested paging add another translation from guest physical to host physical memory. Hardware can cache combined translations in the TLB, avoiding repeated walks through both sets of tables on hot accesses.',
        'A guest device may be emulated in software, exposed through paravirtual queues such as virtio, or assigned using suitable isolation hardware. Guest writes to a virtual queue can describe many buffers before the guest needs to notify the host backend. Batching reduces the frequency of transitions but may add delay for the first request in a batch.',
      ],
      rules: ['Guest privilege and VMX operation are separate dimensions.', 'EPT maps guest physical to host physical addresses.', 'The host schedules vCPUs onto logical CPUs.', 'A VM exit transfers control to the hypervisor.'],
      example: 'With 4 KiB pages, suppose a guest maps virtual page 0x12 to guest physical frame 0x34 and EPT maps that frame to host frame 0xAB. A load from 0x12345 goes via 0x34345 to 0xAB345. The low 12 offset bits survive both translations when permissions allow the access.',
      practice: [
        ['Does every guest system call need a VM exit?', 'A guest application can enter its own guest kernel directly under typical controls. Only configured or architecturally required conditions trigger exits.'],
        ['Why can a guest report an idle CPU while its neighbour slows down?', 'The host schedules vCPUs and manages physical resources. The guest sees its assigned virtual environment, not all competing host work.'],
        ['Which translation changes if the host moves a guest page in RAM?', 'The host updates its second-stage mapping and handles affected cached translations. The guest physical frame number can stay the same.'],
      ],
    },
  ],
}
