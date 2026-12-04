import { ArrowRight, Boxes, Orbit } from 'lucide-react'
import { Link } from 'react-router'
import { BoardPanel, SectionRule } from '@/components/ui/board'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SceneSlot } from './SceneSlot'

interface ExplainScene {
  id: string
  tab: string
  question: string
  blurb: string
  scene: string
  notes: readonly [string, string, string]
  chapter: { label: string; to: string }
  /** preload the matching bus journey in the full board explorer */
  board?: string
}

/**
 * The six questions a first-time reader actually asks, each answered by a stepped 3D scene.
 * Only the active scene is mounted, so the page never holds six WebGL contexts at once.
 */
const EXPLAINERS: readonly ExplainScene[] = [
  {
    id: 'boot',
    tab: 'Power on',
    question: 'How does the operating system start?',
    blurb:
      'Nothing in RAM is trustworthy at power-on. The CPU starts in firmware, brings memory up, finds the disk, and only then hands control to the kernel.',
    scene: 'boot-sequence',
    notes: [
      'Firmware runs from SPI flash before DRAM works.',
      'UEFI trains the memory channel and mounts the EFI system partition.',
      'The kernel starts PID 1, which starts every other process.',
    ],
    chapter: { label: 'Where software meets hardware', to: '/coa/machine-software/firmware-handoff' },
    board: 'boot',
  },
  {
    id: 'launch',
    tab: 'Open an app',
    question: 'What happens when a program asks the kernel for something?',
    blurb:
      'An application cannot touch the disk or another device directly. It traps into the kernel, which checks the page cache, queues an NVMe read, DMAs the page into RAM and returns to user mode. Launching a program uses the same trap path: execve replaces the address space with a fresh ELF image.',
    scene: 'syscall-journey',
    notes: [
      'The shell calls clone() then execve() to replace itself with the new ELF.',
      'execve maps text, data and the dynamic linker into a fresh address space.',
      'A miss on the first code page traps, reads from the SSD, and resumes in user mode.',
    ],
    chapter: { label: 'From ./a.out to first instruction', to: '/coa/machine-journeys/journey-exec' },
    board: 'launch',
  },
  {
    id: 'cpu',
    tab: 'Run an instruction',
    question: 'How does a CPU core execute one instruction?',
    blurb:
      'A modern core predicts where to fetch, decodes several instructions at once, renames registers to remove false dependencies, and retires results in program order.',
    scene: 'ooo-core',
    notes: [
      'Fetch and branch prediction run ahead of the current instruction.',
      'Rename gives every in-flight result its own physical register.',
      'The reorder buffer commits results in original program order.',
    ],
    chapter: { label: 'Inside a modern CPU core', to: '/coa/machine-cpu/core-fetch' },
  },
  {
    id: 'memory',
    tab: 'Read memory',
    question: 'How far does a memory read travel?',
    blurb:
      'A load first checks the closest, smallest level. Each miss walks one step farther from the core, trading capacity for latency until the request reaches DRAM.',
    scene: 'cache-hierarchy',
    notes: [
      'L1 is a few cycles; a DRAM read is roughly a hundred nanoseconds.',
      'A cache line is fetched whole, so nearby data comes along for free.',
      'Pointer-chasing exposes latency; scanning exposes bandwidth.',
    ],
    chapter: { label: 'Budget time for the first byte', to: '/coa/machine-map/board-distance' },
    board: 'memory',
  },
  {
    id: 'translate',
    tab: 'Translate an address',
    question: 'Where does a virtual address actually go?',
    blurb:
      'Every load uses a virtual address. The TLB caches recent translations; a miss walks the page tables in RAM and may end in a page fault that reads the missing page from the SSD.',
    scene: 'virtual-memory',
    notes: [
      'A virtual address is split into page-table indices and an offset.',
      'The TLB caches translations; a miss walks four levels on x86-64.',
      'A not-present PTE traps to the kernel, which fills the frame on demand.',
    ],
    chapter: { label: 'RAM and virtual addressing', to: '/coa/machine-memory/dram-translation' },
    board: 'memory',
  },
  {
    id: 'gpu',
    tab: 'Draw a frame',
    question: 'How does a GPU draw a frame?',
    blurb:
      'The CPU submits a command buffer over PCIe. The GPU schedules thousands of threads in warps, hides memory latency by switching warps, and scans the finished framebuffer out to the display.',
    scene: 'gpu-sm',
    notes: [
      'One instruction issues across 32 lanes of a warp.',
      'A stalled warp is swapped out at zero scheduling cost.',
      'Finished pixels are scanned out at the display refresh rate.',
    ],
    chapter: { label: 'Inside a GPU', to: '/coa/machine-gpu/parallel-work' },
    board: 'render-frame',
  },
]

export function MachineShowcase() {
  return (
    <section aria-labelledby="machine-showcase-title" className="mt-10">
      <SectionRule
        id="machine-showcase-title"
        title="How the machine works"
        note="Six 3D walkthroughs · pick a question"
      />
      <BoardPanel className="p-3 md:p-4">
        <Tabs defaultValue={EXPLAINERS[0].id} orientation="vertical" className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <TabsList
            aria-label="3D machine walkthroughs"
            className="flex h-auto flex-row gap-1.5 overflow-x-auto border-b-0 pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {EXPLAINERS.map((e) => (
              <TabsTrigger
                key={e.id}
                value={e.id}
                className="group mb-0 shrink-0 rounded-[4px] border border-line bg-mask-sunken px-3 py-2 text-left text-silk-dim data-[state=active]:border-copper data-[state=active]:bg-mask-raised data-[state=active]:text-silk lg:w-full lg:whitespace-normal"
              >
                <span className="block text-[14.5px] font-semibold">{e.tab}</span>
                <span className="hidden text-[12.5px] leading-snug text-silk-dim lg:mt-0.5 lg:block">{e.question}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {EXPLAINERS.map((e) => (
            <TabsContent key={e.id} value={e.id} className="min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-[62ch]">
                  <h3 className="font-display text-[clamp(1.25rem,2.2vw,1.6rem)] font-[720] [font-stretch:86%]">{e.question}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-silk-dim">{e.blurb}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1.5">
                  {e.board && (
                    <Link
                      to={`/coa/explore?journey=${e.board}`}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-line px-2.5 py-1.5 text-[13.5px] text-silk-dim transition-colors hover:border-copper hover:text-copper-bright"
                    >
                      <Orbit aria-hidden className="size-3.5" />
                      Watch on the board
                    </Link>
                  )}
                  <Link
                    to={e.chapter.to}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-line px-2.5 py-1.5 text-[13.5px] text-silk transition-colors hover:border-copper hover:text-copper-bright"
                  >
                    Go deeper <ArrowRight aria-hidden className="size-3.5" />
                  </Link>
                </div>
              </div>

              <div className="mt-3">
                <SceneSlot id={e.scene} compact />
              </div>

              <ul className="mt-3 grid gap-1.5 sm:grid-cols-3">
                {e.notes.map((n) => (
                  <li key={n} className="flex items-start gap-2 rounded-[4px] border border-line/70 bg-mask-sunken/60 px-2.5 py-2 text-[13px] leading-snug text-silk-dim">
                    <span aria-hidden className="mt-1 size-1.5 shrink-0 rounded-full bg-copper" />
                    {n}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[12.5px] text-silk-dim">{e.chapter.label}</p>
            </TabsContent>
          ))}
        </Tabs>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <p className="flex items-center gap-2 text-[13.5px] text-silk-dim">
            <Boxes aria-hidden className="size-4 text-copper" />
            Every scene is a real geometry model, not a video.
          </p>
          <Link
            to="/coa/explore"
            className="inline-flex items-center gap-2 rounded-[4px] border border-line-strong px-3 py-1.5 text-[13.5px] font-semibold text-silk transition-colors hover:border-copper hover:text-copper-bright"
          >
            <Orbit aria-hidden className="size-4 text-copper" />
            Orbit the whole board
          </Link>
        </div>
      </BoardPanel>
    </section>
  )
}
