import type { Chapter } from '../types'

export const chapter: Chapter = {
  id: 'machine-io', part: 'machine', title: 'Buses and I/O',
  summary: 'Trace a PCIe transaction, a USB keyboard report and a network packet. Each shows how drivers divide addressing, bulk transfer and notification between a device and the CPU.',
  sections: [
    {
      id: 'pcie-link', title: 'From copper pairs to PCIe transactions', tags: ['PCIe', 'lanes', 'packets'], scene: 'motherboard',
      paragraphs: [
        'Follow one PCI Express lane from a root port towards an endpoint. It has separate differential pairs for transmit and receive, so traffic can flow simultaneously in both directions. A link can combine lanes into widths such as x4 or x16, striping traffic across the active lanes while preserving the ordering required by the protocol.',
        'At startup the link partners train before ordinary requests can cross. They detect one another, establish lane alignment and negotiate a supported width and signalling rate suitable for the path. A full-length slot can be wired for fewer lanes, so compare the negotiated link status in lspci -vv with the capability advertised by the device.',
        'The transaction layer carries requests and responses in transaction layer packets (TLPs). A memory read carries an address and tag, and the requester matches returning completion data to its outstanding request. A posted memory write includes the data and normally has no transaction-layer completion, allowing many writes to flow without a round trip for each one.',
        'Switches forward packets between ports and can concentrate several devices onto one uplink to the root complex. A Thunderbolt connection can tunnel PCIe traffic alongside display traffic when both ends support the relevant modes. CXL uses a PCIe-derived physical link and can add cache or memory semantics, for example exposing capacity from a CXL memory expander.',
      ],
      rules: ['Link width counts active lanes.', 'PCIe Gen3 through Gen5 use 128b/130b encoding.', 'Reads need completions with data.', 'A shared uplink constrains aggregate traffic.'],
      example: 'A Gen4 x4 link runs at 16 GT/s per lane. In one direction, 16 × 4 × 128/130 ÷ 8 gives about 7.88 GB/s before packet and link overhead. Two fast SSDs behind one such uplink share that budget even if each downstream link is also Gen4 x4.',
      practice: [
        ['Why can a Gen4 SSD negotiate Gen3?', 'The port, intervening path and endpoint must sustain the selected rate together. Check both link capabilities and actual status.'],
        ['Why have multiple reads outstanding?', 'Each request waits for a completion. Independent tagged requests keep bytes moving while the first response is still in flight.'],
        ['Can upload and download rates simply be added to predict one large read?', 'The transmit and receive pairs carry independent traffic. The read payload travels predominantly in just one direction.'],
      ],
    },
    {
      id: 'discover-registers', title: 'How a driver finds a register', tags: ['enumeration', 'BAR', 'MMIO'],
      paragraphs: [
        'During PCI enumeration firmware or the operating system walks buses and bridges and inspects configuration space for responding functions. Linux might display one function as 0000:03:00.0, giving the domain, bus, device and function. Vendor and device identifiers help select a driver without assuming the card lives in a particular physical slot.',
        'A base address register describes a device resource that needs a range in memory or I/O address space. Firmware or the kernel allocates an aligned range and programs bridge windows so transactions addressed to that range reach the endpoint. The assigned address can change when hardware moves, which is why a driver claims the discovered resource at probe time.',
        'A Linux PCI driver can map a memory resource using pci_iomap and use an appropriate accessor such as ioread32. The CPU translates the kernel mapping and the host bridge routes the transaction to registers or device memory. Register reads may consume queue entries or clear status bits, so treating the region like ordinary cacheable RAM can change device behaviour.',
        'The x86 IN and OUT instructions address a separate port I/O space, historically used by devices such as the serial controller. MMIO instead occupies a range in the physical memory address map and can be accessed with load or store instructions under suitable mappings. Both methods require the driver to respect the documented access width, ordering and side effects.',
      ],
      rules: ['Configuration space describes each PCI function.', 'A BAR is a resource description and address register.', 'Register offset is relative to its mapped resource.', 'Port I/O uses a distinct x86 address space.'],
      example: 'Suppose a device manual places a 32-bit status register at offset 0x24 in a 4 KiB BAR window. With a host physical window starting at 0x90000000 the register is at 0x90000024 on this example host. The driver reads offset 0x24 from its kernel mapping using the specified width.',
      practice: [
        ['Why does a PCI address alone fail to identify the driver to load?', 'It describes topology. Driver matching usually uses function identifiers or class information read from configuration space.'],
        ['Can the CPU use a BAR address as a normal userspace pointer?', 'A process requires an authorised virtual mapping with suitable attributes. A configured bus address alone provides neither.'],
        ['Why could reading a status register twice be a mistake?', 'A read-to-clear register changes state on the first access. The second sample can omit the event the driver intended to handle.'],
      ],
    },
    {
      id: 'usb-schedule', title: 'Why the host polls a USB keyboard', tags: ['USB', 'HID', 'xHCI'],
      paragraphs: [
        'When a keyboard attaches, the USB host detects a port status change, resets the port as appropriate and enumerates the device. It obtains descriptors via control transfers on endpoint zero and assigns an address and configuration. Interface and endpoint descriptors let a generic HID driver discover the report interface and its interrupt IN endpoint.',
        'Interrupt IN describes a periodically serviced transfer initiated by the host controller. A keyboard scans and debounces its switch matrix, builds a report and makes the report available for the next suitable service opportunity. On USB 2 a device that lacks new data can answer NAK, allowing a pending transfer to remain outstanding for a later opportunity.',
        'An xHCI host controller consumes transfer request blocks (TRBs) organised into transfer rings in host memory. The driver prepares buffers and TRBs and notifies the controller through a doorbell after the entries are visible. Hardware handles bus timing itself, so the operating system can sleep a thread while the controller continues servicing its scheduled endpoint.',
        'After a successful report transfer, the controller can write a transfer event onto an event ring and signal the host CPU. Kernel USB and HID code interpret the report according to its descriptor and publish input events for clients. A key usage identifies a control on the keyboard, while layout, modifiers and composition determine the resulting text downstream.',
      ],
      rules: ['USB IN means data travels towards the host.', 'Endpoint zero handles control requests.', 'A transfer ring describes work for xHCI.', 'An event ring communicates results to software.'],
      example: 'Assume a full-speed keyboard endpoint gets a service opportunity every 8 ms. A report ready 2 ms after one opportunity waits about 6 ms for the next. Uniform arrival within the interval gives about 4 ms average scheduling wait before adding switch scanning, system processing or display delay.',
      practice: [
        ['Does an 8 ms service interval make the CPU run a keyboard loop every 8 ms?', 'The controller performs the scheduled transactions. A CPU notification can be tied to completion of a pending transfer.'],
        ['Why can the same report produce a different letter on another laptop?', 'The HID usage and modifier state feed a software keymap. Layout or input method can transform the same input differently.'],
        ['What happens if no receive transfer is queued?', 'The host lacks a destination for the report on that endpoint. The driver must keep appropriate transfers available for service.'],
      ],
    },
    {
      id: 'interrupt-delivery', title: 'Routing a completion to a core', tags: ['APIC', 'MSI-X', 'interrupts'],
      paragraphs: [
        'A legacy PCI INTx interrupt is level sensitive and can be shared by several devices. When the line is asserted, software may need to inspect each registered device to identify the source and service its condition. If the condition remains active after the interrupt is acknowledged, the controller can deliver the interrupt again.',
        'On an x86 system the I/O APIC can route external interrupt inputs towards local APICs on processors. A vector selects an interrupt descriptor table entry and transfers execution into a kernel handler on the receiving logical CPU. The kernel arranges a safe entry context and saves the state needed to resume the interrupted instruction stream.',
        'Message Signaled Interrupts carry a notification as a device write with platform-configured address and data. MSI-X offers independently configurable table entries, so a multiqueue NIC can associate different receive queues with different vectors. Interrupt remapping hardware may participate in validating or translating the message before local delivery.',
        'A handler should establish why service is needed and keep urgent work short. A network handler can mask further notifications for its queue and schedule a poll to drain multiple completions later. The queue data in RAM supplies the exact work count, since a coalescing device may generate just one interrupt for a whole group of completed operations.',
      ],
      rules: ['A vector identifies a handler entry.', 'MSI-X can assign separate vectors to queues.', 'Interrupt affinity constrains target CPUs.', 'Interrupt count can differ from completion count.'],
      example: 'Imagine four busy receive queues, each assigned its own MSI-X vector and CPU. If each queue produces 80,000 packets/s and signals once per eight packets, that is 10,000 notifications/s per queue or 40,000 total. A timer-based policy changes this ratio when traffic becomes sparse.',
      practice: [
        ['Why consult queue status after receiving a vector?', 'The vector identifies a source of work. Completion records describe which buffers finished and how many operations to process.'],
        ['What does /proc/interrupts help verify?', 'Its per-CPU counts show where vectors are being serviced. Compare changes over an interval with the intended queue affinities.'],
        ['What is the cost of waiting for a larger interrupt batch?', 'Fewer handler entries reduce CPU overhead, but the earliest completed item may wait longer before software observes it.'],
      ],
    },
    {
      id: 'dma-ownership', title: 'Giving a device access to RAM', tags: ['DMA', 'IOMMU', 'driver lifecycle'], scene: 'pcie-dma',
      paragraphs: [
        'In the probe path a Linux PCI driver enables the function, claims its resources and negotiates a DMA address mask. It allocates queues, arranges interrupts and registers with a subsystem such as networking or block I/O. Initialisation proceeds in stages because a failure after a mapping succeeds still requires the driver to release that mapping.',
        'For a streaming buffer the driver uses a DMA mapping operation and gives the returned device address to the hardware. With an active IOMMU this I/O virtual address can translate to system RAM through tables selected for the device. The mapping can limit reachable pages and assemble a contiguous device-visible range from physically scattered storage where supported.',
        'A descriptor contains fields such as the DMA address, byte count and ownership flags. Software fills fields before publishing ownership with the ordering required by the device and platform, then rings the doorbell. Coherent descriptor storage makes updates visible without explicit cache flushing, but it still needs ordering so hardware never consumes a half-filled descriptor.',
        'On completion the driver checks device status, synchronizes streaming buffers as required for CPU access and eventually unmaps them. During removal it stops new work, quiesces device access and synchronizes interrupt or deferred handlers before freeing resources they might reference. A buffer must remain valid throughout every outstanding DMA transaction that can reach it.',
      ],
      rules: ['Use the DMA address returned by the mapping API.', 'The DMA mask describes addressability.', 'Publish a descriptor only after filling its fields.', 'Quiesce outstanding users before freeing a queue.'],
      example: 'A receive ring posts 256 buffers of 2,048 bytes each. The NIC can fill 524,288 bytes of packet storage before those buffers are recycled, and 256 descriptors of 16 bytes occupy another 4,096 bytes. Driver metadata, alignment and replacement buffers require additional memory.',
      practice: [
        ['Why might a CPU virtual pointer fail in a descriptor?', 'The device issues transactions in its own address domain. The CPU pointer can translate differently or have no device mapping.'],
        ['Why declare the streaming DMA direction?', 'The platform uses it to perform the right cache maintenance and establish appropriate access for reads or writes by the device.'],
        ['Can freeing a descriptor ring immediately after masking interrupts be safe by itself?', 'Masking stops notifications while DMA can continue. The driver must also stop or drain the engine before reclaiming its storage.'],
      ],
    },
    {
      id: 'packet-ring', title: 'Following a packet through a receive ring', tags: ['NIC', 'NAPI', 'rings'], scene: 'pcie-dma',
      paragraphs: [
        'The NIC receives signals at its PHY and reconstructs an Ethernet frame in its media access controller. It checks the frame and can use receive-side scaling to hash selected header fields into a receive queue. Keeping packets from a flow on a consistent queue helps software preserve locality while distributing independent flows across processors.',
        'The selected queue supplies a posted descriptor that points at an available receive buffer. The NIC uses DMA to place frame data in RAM and records the received length and status according to its descriptor or completion format. Once it has published completion, a queue interrupt can prompt the driver to schedule the corresponding Linux NAPI poll.',
        'NAPI gives the poll routine a receive budget so a busy device cannot monopolize a processing pass indefinitely. The routine collects finished buffers, replenishes descriptors and hands packets to the networking stack, often using sk_buff metadata. Under sustained load the kernel can keep polling the queue while notifications for that queue remain suppressed.',
        'For a local TCP connection, IP and TCP processing identifies the socket, handles sequence numbers and makes received stream bytes available to the application. A waiting thread can become runnable and later copy bytes through recv when the scheduler runs it. Offloads and receive aggregation can change observed packet boundaries at different points along this path.',
      ],
      rules: ['Posted buffers provide receive capacity.', 'Queue ownership separates ready buffers from reusable slots.', 'NAPI budgets bound receive work per poll.', 'TCP presents an ordered stream of bytes.'],
      example: 'Suppose 150 completed packets are waiting and the driver receives a budget of 64 packets each pass. With no new arrivals it needs at least three passes, consuming 64, 64 and 22 packets. One initial notification can start all this work without one hardware interrupt for every packet.',
      practice: [
        ['Why refill the ring as packets move up the stack?', 'Upper layers may still own the old buffers. Posting replacements gives hardware fresh destinations for arriving frames.'],
        ['Does one recv call consume exactly one Ethernet frame?', 'TCP exposes stream bytes. One call can return a partial payload or bytes originating in several frames.'],
        ['What if packets arrive faster than buffers are replenished?', 'Available descriptors can run out. The NIC may drop frames even while there is free system RAM outside the posted ring.'],
      ],
    },
  ],
}
