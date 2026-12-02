/** 3D scene ids. Owned by the lead: content (guide/machine/*) references these, scenes/registry.ts implements them. */
export const SCENE_IDS = [
  'motherboard',      // exploded board: CPU socket, DIMMs, M.2 SSD, GPU in PCIe x16, chipset, VRM, buses lit by traffic
  'cpu-die',          // package → die → cores, L1/L2 per core, shared L3, memory controller, I/O
  'ooo-core',         // one core: fetch, decode, µop cache, rename, ROB, schedulers, execution ports, retire
  'cache-hierarchy',  // registers → L1 → L2 → L3 → DRAM, distance proportional to latency; a load walks down and fills back
  'dram-bank',        // capacitor grid, row activate, sense amps, column read, precharge, refresh
  'virtual-memory',   // VA split, TLB hit/miss, 4-level page walk, frame in RAM, page fault to SSD
  'ssd-nand',         // controller + channels + 3D NAND stack; page program, block erase, FTL remap, wear levelling, GC
  'gpu-sm',           // GPU die: SM array, warp schedulers, register file, shared mem, L2, HBM/GDDR stacks
  'pcie-dma',         // root complex, PCIe lanes, device DMA writes into RAM, MSI-X interrupt back to a core
  'boot-sequence',    // power good → reset vector → firmware → UEFI → bootloader loaded from SSD → kernel → init
  'syscall-journey',  // ring 3 app → syscall → kernel → driver → device → interrupt → wake process
  'keypress-to-pixel',// key → USB HID → interrupt → input stack → app → GPU render → compositor → scanout
  'cmos-logic',       // staggered transistor → CMOS inverter → NAND → SRAM cell → clock tree → power
  'toolchain',        // source → front end → IR → back end → object → linker → ELF → loader → process image
] as const
export type SceneId = (typeof SCENE_IDS)[number]
