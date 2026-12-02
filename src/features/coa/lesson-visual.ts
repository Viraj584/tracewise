import type { VisualId } from '@/content/schema'

/**
 * Which live explainer belongs to a COA lesson.
 *
 * The chapter has one 3D model that shows the whole mechanism. A single lesson is
 * narrower than that, so it gets the flat animated explainer that names the exact
 * idea being read. A lesson that already carries a section-scoped 3D scene keeps it.
 */
const CHAPTER_FALLBACK: Record<string, VisualId> = {
  'machine-map': 'von-neumann',
  'machine-electrical': 'logic-gates',
  'machine-cpu': 'cpu-pipeline',
  'machine-memory': 'cache-layers',
  'machine-storage': 'filesystem-tree',
  'machine-io': 'packet-journey',
  'machine-gpu': 'cpu-pipeline',
  'machine-software': 'linux-boot',
  'machine-runtime': 'compile-pipeline',
  'machine-journeys': 'process-scheduler',
}

const RULES: readonly [RegExp, VisualId][] = [
  [/\b(transistor|mosfet|cmos|nand|nor|logic gate|inverter|pull-up|pull-down)\b/, 'logic-gates'],
  [/\b(adder|alu|multiplexer|decoder|carry|boolean)\b/, 'alu-adder'],
  [/\b(latch|flip-flop|sram|clock|skew|jitter|register file|setup time|hold time|metastab)\b/, 'binary-counter'],
  [/\b(vdd|power|voltage|current|leakage|thermal|heat|decoupl|vrm|transient)\b/, 'von-neumann'],
  [/\b(fetch|decode|rename|issue|retire|pipeline|branch predict|rob|reorder|superscalar|execution port)\b/, 'cpu-pipeline'],
  [/\b(cache|coherence|mesi|moesi|miss|prefetch|cache line|associativ)\b/, 'cache-layers'],
  [/\b(dram|row buffer|activate|refresh|ddr|bank|memory controller|burst|sense amp)\b/, 'cache-layers'],
  [/\b(tlb|page table|virtual address|page fault|mmu|huge page|address translation)\b/, 'memory-stack-heap'],
  [/\b(inode|journal|ext4|btrfs|filesystem|file system|copy-on-write|fsync|page cache|block layer|superblock|directory entry)\b/, 'filesystem-tree'],
  [/\b(nand|flash|erase|ftl|wear levell|ssd|nvme|slc|hmb|garbage collect)\b/, 'cache-layers'],
  [/\b(pcie|dma|usb|interrupt|msi|bar\b|driver|iommu|root complex|transaction layer|packet ring)\b/, 'packet-journey'],
  [/\b(warp|gpu|shader|triangle|raster|vram|hbm|simt|fragment|compute dispatch)\b/, 'cpu-pipeline'],
  [/\b(boot|firmware|uefi|bios|kernel|init process|reset vector|bootloader|secure boot)\b/, 'linux-boot'],
  [/\b(syscall|system call|scheduler|context switch|run queue|process state|signal)\b/, 'process-scheduler'],
  [/\b(container|namespace|cgroup|virtual machine|hypervisor|guest kernel|isolation)\b/, 'container-layers'],
  [/\b(compiler|linker|linker|loader|elf|object file|relocation|symbol|intermediate representation|\bir\b|jit|ahead-of-time)\b/, 'compile-pipeline'],
  [/\b(malloc|allocator|arena|heap|free list|slab|page allocator|memory leak)\b/, 'memory-stack-heap'],
  [/\b(profile|profil|perf|latency|throughput|benchmark|observab|measure|flame graph|counter)\b/, 'cache-hit'],
  [/\b(network|nic|ethernet|tcp|udp|http|socket|receive ring|packet)\b/, 'packet-journey'],
]

const text = (title: string, tags: readonly string[]) => [title, ...tags].join(' ').toLowerCase()

export function visualForCoaSection(
  chapterId: string,
  title: string,
  tags: readonly string[] = [],
): VisualId {
  const body = text(title, tags)
  for (const [rule, visual] of RULES) if (rule.test(body)) return visual
  return CHAPTER_FALLBACK[chapterId] ?? 'von-neumann'
}
