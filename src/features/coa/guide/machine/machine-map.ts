import type { Chapter } from '../types'

export const chapter: Chapter = {
  id: 'machine-map', part: 'machine', title: 'The machine on your desk',
  summary: 'Trace a memory read, an SSD transfer and a watt of power across a desktop board, then find their equivalents inside a laptop or phone.',
  sections: [
    {
      id: 'board-map', title: 'Read the board from the socket outward', tags: ['socket', 'DIMM', 'M.2'], scene: 'motherboard',
      paragraphs: [
        'Start with the large heatsink on a tower PC. Beneath it sits a package pressed against the contacts of a CPU socket, which carry supply current, memory signals and high-speed serial links. The socket assigns each contact a job, so a processor upgrade requires a matching electrical interface and firmware support as well as a mechanical fit.',
        'The long narrow DIMM sockets beside the CPU hold modules of dynamic RAM. Copper traces run from those sockets to the memory controller inside the processor package. Keeping the runs short and matching signal arrival times helps the controller sample many data bits together within the small window allowed by each transfer.',
        'A long PCI Express slot often holds a graphics card, while a flat M.2 socket can hold an SSD against the board. An M.2 2280 module measures 22 mm across and 80 mm along its length. The mounting screw locates the module mechanically, while the socket wiring and supported protocols determine whether a particular SATA or PCIe drive will work.',
        'Draw three boxes labelled CPU, RAM and SSD, then add a separate box for the platform controller hub or PCH. A board schematic or the block diagram in its manual tells you which CPU or hub port feeds each expansion socket. Two identical-looking M.2 connectors can sit on different paths, a distinction that matters when several devices transfer together.',
      ],
      rules: ['Find the controller at the far end of each connector.', 'A DIMM socket carries a memory bus.', 'M.2 describes a module and connector family.', 'PCIe slot length gives a mechanical upper bound on lane count.'],
      example: 'A board offers screw positions for 2242 and 2280 drives. Both modules are 22 mm wide, but the longer one needs 80 − 42 = 38 mm more clearance. After checking length, compare the drive interface with the protocols the manual lists for that particular socket.',
      practice: [
        ['Where does a desktop CPU send a read that misses every cache?', 'Its memory controller issues DRAM commands over the memory channel wired to the selected DIMM.'],
        ['Why consult the block diagram when choosing between two SSD sockets?', 'It shows which upstream links the sockets use and which other devices may share their bandwidth.'],
        ['Can a physically long graphics slot have only four working lanes?', 'Yes. A manufacturer can fit a full-length connector while routing only four lanes to its controller.'],
      ],
    },
    {
      id: 'board-links', title: 'Count channels and follow shared links', tags: ['PCIe', 'DMI', 'fabric'],
      paragraphs: [
        'A memory channel gives a controller an independently usable path to DRAM. On a dual-channel DDR4 desktop, distributing compatible modules across both channels lets independent transfers use two sets of data wires. Adding a second module to the same channel increases capacity while both modules still take turns on those wires.',
        'A PCIe lane has one differential pair in each direction, so a device can send and receive concurrently. A link aggregates lanes and trains to a width and transfer rate supported by both ends and the board. On Linux, lspci -vv reports negotiated speed and width in LnkSta, which helps explain why a fast card performs differently between slots.',
        'Consider a 2021 Intel Z690 desktop with a 12th-generation Core CPU. The processor provides a graphics link and a separate PCIe 4.0 x4 connection suitable for a drive, while the Z690 PCH gathers traffic from additional devices. Its DMI 4.0 uplink has up to eight lanes, so simultaneous reads from chipset devices converge before reaching system memory.',
        'On a chiplet-based AMD Ryzen desktop, Infinity Fabric carries traffic between core dies and the I/O die that houses the memory controllers. The board still exposes DDR channels and PCIe connectors to the outside world. On a block diagram, mark the package boundary explicitly so an internal die-to-die hop and an external chipset uplink have distinct endpoints.',
      ],
      rules: ['Count DDR data wires once per channel.', 'Quote PCIe bandwidth per direction.', 'A shared uplink bounds aggregate traffic crossing it.', 'Link training establishes the operating width and rate.'],
      example: 'PCIe 4.0 transfers at 16 GT/s per lane. With 128/130 encoding an x4 link carries at most 16 × 4 × (128/130) ÷ 8 ≈ 7.88 GB/s in one direction before packet overhead. Two downstream x4 devices feeding a single Gen4 x4 uplink share that same ceiling.',
      practice: [
        ['Which link does a CPU-attached SSD bypass on Z690?', 'Its PCIe root port belongs to the processor, so transfers to RAM can bypass the PCH and DMI uplink.'],
        ['Why measure two drives concurrently?', 'Individual tests can miss contention because either drive alone can have the shared uplink to itself.'],
        ['Why does a second DIMM sometimes leave peak bandwidth nearly unchanged?', 'If both modules use one channel, they share its data pins even when the controller interleaves work between ranks.'],
      ],
    },
    {
      id: 'board-power', title: 'Deliver current at the socket', tags: ['VRM', 'power', 'transients'],
      paragraphs: [
        'The power supply brings a relatively high voltage such as 12 V to a desktop CPU power connector. Moving a given amount of power at this voltage keeps connector current manageable. The cores require a much lower supply voltage, so the last conversion happens close to the socket where the high-current path can be short and wide.',
        'Look for a row of inductors beside the socket. Each can belong to one phase of a switching voltage regulator module, or VRM, whose transistors switch the input across an inductor under feedback control. The inductor smooths current and output capacitors store charge, giving the processor a much steadier voltage than the switching waveform.',
        'A multiphase regulator staggers switching events and shares the load among several paths. A burst of vector arithmetic can increase current demand faster than the control loop can adjust. Small capacitors near or inside the package deliver charge during that interval, while larger board capacitors and the regulator respond over longer times.',
        'Supply voltage, operating frequency and cooling must work together. A core that needs a higher voltage to meet timing at a higher frequency also spends more energy charging internal nodes on each transition. The heatsink removes heat from the package, and airflow around the VRM helps its power stages stay within their own temperature limits.',
      ],
      rules: ['Electrical power equals voltage times current.', 'Interleaved phases share output current.', 'Capacitors supply charge during fast load changes.', 'Resistive heating scales with current squared.'],
      example: 'Suppose one core supply delivers 100 W at 1.00 V. Its output current is 100 A, but a regulator with 90% efficiency draws about 111 W or 9.26 A from 12 V. The roughly 11 W lost in conversion helps explain the heatsinks beside a high-current desktop socket.',
      practice: [
        ['Why bring 12 V close to the processor?', 'At the same delivered power a higher distribution voltage lowers current and resistive loss in the cable.'],
        ['What helps before the regulator can react to a load step?', 'Local decoupling capacitors can immediately release stored charge through a short path to the load.'],
        ['What does a 1 milliohm path dissipate at 100 A?', 'The loss is I squared times R, or 10 W. Even a tiny resistance matters on the low-voltage side.'],
      ],
    },
    {
      id: 'board-clock', title: 'Establish clocks and start from flash', tags: ['PLL', 'firmware', 'reset'],
      paragraphs: [
        'A board oscillator supplies a stable reference from which several clock domains can derive their timing. A phase-locked loop or PLL compares a divided version of its output with a reference and adjusts an oscillator to hold them in step. This lets the processor generate a multi-gigahertz internal clock without routing that frequency all around the motherboard.',
        'The CPU cores, DRAM interface and peripheral links can operate at different rates. When data crosses asynchronous clock domains, hardware uses structures such as synchronizers for control bits or asynchronous FIFOs for streams. Simply sampling a changing bus on an unrelated clock could capture different bits at different stages of a transition.',
        'After supply rails and clocks stabilize, the platform releases reset in a defined sequence. On a modern x86 PC the reset vector directs instruction fetching to an address near the top of the first 4 GiB of physical address space. Platform logic maps firmware there, allowing the processor to begin execution before ordinary system RAM is ready.',
        'The board commonly stores UEFI firmware in nonvolatile serial flash. Early firmware sets up the memory controller and trains signals against the installed DIMMs before relying on those modules for general storage. Later stages can enumerate devices and load a boot program from the SSD, so clearing the SSD and replacing the firmware are distinct operations.',
      ],
      rules: ['Clock period = 1 ÷ frequency.', 'A locked PLL maintains a reference relationship.', 'Reset supplies an architectural starting state.', 'Firmware flash retains contents without DRAM refresh.'],
      example: 'With a 100 MHz reference and an effective multiplier of 40, a core runs at 4 GHz. Its cycle lasts 0.25 ns, so a 75 ns wait spans about 300 cycles at that setting. Changing the core multiplier changes that cycle count even if the external wait stays at 75 ns.',
      practice: [
        ['Why does a blank SSD still allow firmware setup?', 'The early executable code resides in board flash and can run before a bootable storage device is found.'],
        ['Why train memory before loading a large boot program?', 'Training establishes timing windows that let the controller reliably read and write ordinary DRAM.'],
        ['Can a faster core multiplier speed every peripheral?', 'Each peripheral follows its own clocking arrangement. A core multiplier alone changes the core domain.'],
      ],
    },
    {
      id: 'board-distance', title: 'Budget time for the first byte and the rest', tags: ['latency', 'bandwidth'], scene: 'cache-hierarchy',
      paragraphs: [
        'Latency measures the delay before a requested result can be used. For rough orientation on a 2020s desktop, an L1 data hit can take around a nanosecond, a last-level cache hit around tens of nanoseconds and a trip to DRAM roughly a tenth of a microsecond. Address translation, core frequency, placement and queueing can all move the observed values.',
        'A small random read that reaches a local NVMe SSD on a 2020s desktop can take tens to hundreds of microseconds through the storage stack. A mechanical disk may take several milliseconds to position the head and wait for the sector. A file read served from the operating system page cache skips both device paths, so repeated reads can measure an entirely different operation.',
        'Bandwidth counts bytes transferred over an interval once work is flowing. A 2021 dual-channel DDR4-3200 desktop has a theoretical 51.2 GB/s across its two 64-bit data paths, while a PCIe 4.0 x4 SSD link allows just under 8 GB/s before packet overhead. Both ceilings assume independent work and efficient transfers large enough to keep the path occupied.',
        'A chain of linked-list nodes exposes latency because each pointer supplies the address of the next load. Scanning a large contiguous array gives the prefetchers and memory controller many addresses in advance. When comparing results, record access size, dependency pattern, working-set size and whether the measurement started with useful data already cached.',
      ],
      rules: ['Dependent waits accumulate.', 'Transfer time is at least bytes ÷ bandwidth.', 'Bandwidth uses decimal GB/s unless stated otherwise.', 'Warm file reads can be memory operations.'],
      example: 'Suppose every dependent pointer load fetches a different 64-byte line from DRAM and takes 100 ns. One chain can fetch about 10 million lines/s, or 0.64 GB/s of line traffic. Only 0.08 GB/s is useful pointer data if the program consumes one 8-byte pointer per line.',
      practice: [
        ['Why can a memory scan beat a pointer chain in bytes per second?', 'Independent addresses allow several misses to overlap and adjacent values make better use of each line.'],
        ['How long would 1 GB need on a sustained 5 GB/s path?', 'The transfer alone needs 0.2 s. Initial request latency and other work can increase elapsed time.'],
        ['Why record the working-set size in a latency test?', 'A small set can stay in private cache while a larger one reaches shared cache or DRAM on each iteration.'],
      ],
    },
    {
      id: 'board-soc', title: 'Find the same paths in a laptop or phone', tags: ['SoC', 'unified memory', 'LPDDR'], scene: 'cpu-die',
      paragraphs: [
        'Lift the board diagram into a laptop and many boxes move inside a single package. A system on chip or SoC integrates CPU cores, graphics, memory controllers and other engines, linked by an internal interconnect. Designers save space and energy on external signalling, though a laptop with a discrete GPU can still have a separate graphics memory system.',
        'The 2020 Apple M1 in the MacBook Air uses unified memory accessible to its CPU and integrated GPU. A graphics buffer can be backed by the same physical memory while different engines work on it in turn. Software must still coordinate ownership and completion so a consumer sees a finished image after the producer has written its last pixels.',
        'A Snapdragon phone SoC likewise connects CPU cores, an Adreno GPU and specialized engines to shared mobile DRAM. Its camera pipeline can stream pixels from an image signal processor into memory for display or encoding. Each pass consumes bandwidth and battery energy, which gives designers a reason to keep intermediate data on chip wherever possible.',
        'Desktop expansion sockets trade area and signalling overhead for replaceability. Mobile LPDDR packages are often soldered close to the SoC or stacked in the same footprint, shortening connections and leaving room for a battery. When reading a phone teardown, separate the logic die from the memory chips even when their packaging makes them look like one component.',
      ],
      rules: ['Shared physical memory has a shared capacity budget.', 'CPU and GPU still need synchronization.', 'Integrated controllers reduce external connections.', 'Packaging and logical address spaces describe different things.'],
      example: 'A 3840 × 2160 image at 4 bytes per pixel occupies 33,177,600 bytes. Copying one such frame 60 times/s moves about 1.99 GB/s of payload and entails both a read and a write. Sharing a suitable buffer can avoid that copy while scanout still reads the finished frames.',
      practice: [
        ['Why can a GPU allocation reduce memory available to applications?', 'On a unified-memory system its physical pages come from the same installed pool used by the CPU.'],
        ['What must a display engine know before reading a newly rendered buffer?', 'It needs the address and layout plus a completion signal establishing that the rendering writes are ready.'],
        ['Why distinguish an M1 Mac from a Snapdragon phone in a board diagram?', 'Both integrate multiple engines, but packaging, peripheral connections and software interfaces depend on the platform.'],
      ],
    },
  ],
}
