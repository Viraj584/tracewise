import { ArrowRight, BookMarked, Cpu, FolderGit2, Layers, Orbit, Server, Sparkles } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router'
import { BoardPanel, LegendRow, SectionRule } from '@/components/ui/board'
import { languageCatalog, roadmapCatalog } from '@/content'
import { ALGORITHMS } from '@/content/algorithms/catalog'
import { repoData } from '@/content/repos'
import { STACK_BLUEPRINTS } from '@/content/stacks'
import { resolveProgressKey, useProgress } from '@/lib/progress'
import { useTheme } from '@/lib/theme'
import { Board, type ChipProbe } from './Board'
import { chips, fingers } from './layout'
import { StudyPlannerSection } from './StudyPlannerCard'

const SiliconDie3D = lazy(() => import('./SiliconDie3D'))

const QUICK_CIRCUITS = [
  {
    ref: 'U1',
    title: '3D Machine & COA',
    stat: '10 chapters · 3D models',
    desc: 'Watch a transistor become a CPU core, DRAM bank, NVMe controller, and booted Linux kernel.',
    to: '/coa',
    icon: Cpu,
  },
  {
    ref: 'U5',
    title: 'Algorithm Atlas',
    stat: `${ALGORITHMS.length} tracers · 6 languages`,
    desc: 'Step through every classic algorithm frame-by-frame with Python, C++, Java, JS, Go & Rust.',
    to: '/dsa/algorithms',
    icon: Sparkles,
  },
  {
    ref: 'U2',
    title: 'Language Curricula',
    stat: `${languageCatalog.length} languages · 4 stages`,
    desc: 'Structured paths from first program to runtime internals with projects and exit checklists.',
    to: '/languages',
    icon: Layers,
  },
  {
    ref: 'U16',
    title: 'Career Roadmaps',
    stat: `${roadmapCatalog.length} role graphs`,
    desc: 'Routed DAGs for Embedded, VLSI, OS Internals, Backend, AI, Cloud, DevOps & Security.',
    to: '/roadmaps',
    icon: Orbit,
  },
  {
    ref: 'J5',
    title: 'Curated Repositories',
    stat: `${repoData.repos.length} verified repos`,
    desc: 'Learning repos, UI craft/motion stacks, and AI agent skills with exact install commands.',
    to: '/repos',
    icon: FolderGit2,
  },
  {
    ref: 'S01',
    title: 'Tech Stack Atlas',
    stat: `${STACK_BLUEPRINTS.length} stacks · 8 domains`,
    desc: 'Decision wizard, side-by-side comparator, signal-flow schematics, and 7 runnable labs.',
    to: '/stacks',
    icon: Server,
  },
]

export default function HomePage() {
  const done = useProgress((s) => s.done)
  const theme = useTheme((s) => s.theme)
  const [probe, setProbe] = useState<ChipProbe | null>(null)
  const solderedCount = Object.keys(done).length
  const solderedRatio = Math.min(1, solderedCount / 120)

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <BoardPanel className="mt-8">
        <div className="grid gap-8 px-5 py-7 lg:grid-cols-[minmax(0,1fr)_250px_220px] lg:items-center lg:px-8 lg:py-8">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.1em] text-copper">
              <span className="tw-led-live size-1.5 rounded-full bg-ok" aria-hidden />
              Silicon study atlas · offline-first
            </p>
            <h1 className="mt-2 max-w-[22ch] text-[clamp(2.1rem,4.2vw,3.55rem)] font-[780] tracking-[-0.025em] [font-stretch:78%]">
              Everything a computer engineer learns, wired in order.
            </h1>
            <p className="mt-3.5 max-w-[54ch] text-silk-dim">
              Start at J1 and follow the copper. Each chip is a subject whose pins solder as you finish lessons, projects, and algorithms—so your entire CS & hardware path lives on one board.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to="/coa"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] bg-copper px-3.5 py-2 text-[14px] font-semibold text-mask transition-colors hover:bg-copper-bright"
              >
                Start Architecture <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                to="/dsa/algorithms"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border border-line-strong bg-mask-sunken/80 px-3.5 py-2 text-[14px] font-semibold text-silk transition-colors hover:border-copper hover:text-copper-bright"
              >
                Algorithms ({ALGORITHMS.length})
              </Link>
              <Link
                to="/roadmaps"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border border-line-strong bg-mask-sunken/80 px-3.5 py-2 text-[14px] font-semibold text-silk transition-colors hover:border-copper hover:text-copper-bright"
              >
                {roadmapCatalog.length} Roadmaps
              </Link>
              <Link
                to="/coa/lab"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border border-line-strong bg-mask-sunken/80 px-3.5 py-2 text-[14px] font-semibold text-silk transition-colors hover:border-copper hover:text-copper-bright"
              >
                Hardware Lab
              </Link>
              <Link
                to="/stacks"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] border border-copper/60 bg-copper-soft px-3.5 py-2 text-[14px] font-semibold text-copper-bright transition-colors hover:bg-copper hover:text-mask"
              >
                Stack Atlas ({STACK_BLUEPRINTS.length})
              </Link>
            </div>
          </div>

          {/* 3D Interactive QFP Silicon Die Package */}
          <div className="hidden h-[205px] overflow-hidden rounded-[6px] border border-line bg-mask-sunken/85 shadow-[inset_0_1px_0_var(--bevel-hi)] lg:block">
            <Suspense fallback={<div className="grid h-full place-items-center font-mono text-xs text-silk-dim">INIT SILICON…</div>}>
              <SiliconDie3D solderedRatio={solderedRatio} solderedCount={solderedCount} theme={theme} />
            </Suspense>
          </div>

          <div className="rounded-[4px] border border-line bg-mask-sunken/75 px-3.5 py-2.5">
            <LegendRow label="power rail" value="J1 · 5V" />
            <LegendRow label="ic subjects" value={chips.length} />
            <LegendRow label="languages" value={languageCatalog.length} />
            <LegendRow label="algorithms" value={ALGORITHMS.length} />
            <LegendRow label="pads soldered" value={solderedCount} />
            <LegendRow label="board rev" value="2.0" />
          </div>
        </div>
      </BoardPanel>

      {/* Live Signal Probe Telemetry Strip */}
      <div
        aria-live="polite"
        className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 rounded-[5px] border border-line bg-mask-sunken/75 px-4 py-2 font-mono text-[12px]"
      >
        {probe ? (
          <>
            <span className="flex flex-wrap items-center gap-2 text-silk">
              <span className="rounded-[2px] bg-copper px-1.5 py-0.5 text-[10.5px] font-bold text-mask">{probe.chip.ref}</span>
              <span className="font-semibold text-copper-bright">{probe.chip.title}</span>
              <span className="text-silk-dim">— {probe.chip.note}</span>
            </span>
            <span className="flex flex-wrap items-center gap-4 text-silk-dim">
              <span>
                {probe.doneCount}/{probe.total} soldered ({probe.pct}%)
              </span>
              {probe.feeds.length > 0 && <span className="hidden xl:inline">feeds → {probe.feeds.join(', ')}</span>}
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-2 text-silk-dim">
              <span className="size-1.5 rounded-full bg-copper" aria-hidden />
              SIGNAL PROBE · Hover any IC to trace its prerequisite current path from J1. Click any chip or gold edge bank to open.
            </span>
            <span className="hidden text-silk-dim sm:inline">Press Ctrl+K or / to jump anywhere</span>
          </>
        )}
      </div>

      {/* Phones pan the board sideways at a readable scale instead of shrinking it to fit. */}
      <div className="relative -mx-4 mt-2 md:mx-0">
        <div className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:overflow-visible [&::-webkit-scrollbar]:hidden">
          <div className="min-w-[880px] px-4 md:min-w-0 md:px-0">
            <Board onProbe={setProbe} />
          </div>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-mask md:hidden" />
      </div>
      <p className="mt-2 flex items-center gap-2 font-mono text-[12px] text-silk-dim md:hidden">
        <span aria-hidden>⟷</span> Swipe sideways to follow the traces. Tap a chip to open it.
      </p>
      <details className="group mt-6 md:hidden [&_summary::-webkit-details-marker]:hidden">
        <summary className="cursor-pointer list-none py-2 text-[15px] text-copper-bright">
          <span className="inline-block transition-transform group-open:rotate-90">›</span> Every subject as a list
        </summary>
        <div className="mt-2">
          <Netlist />
        </div>
      </details>

      <StudyPlannerSection />

      {/* Quick Circuits: tactile IC surface cards for the 5 deepest hubs */}
      <section className="mt-14" aria-labelledby="quick-circuits">
        <SectionRule id="quick-circuits" title="Key subsystems" note="Direct entry points into the deepest parts of the atlas" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {QUICK_CIRCUITS.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="chip-card group flex h-full flex-col rounded-[6px] border border-line bg-mask-raised/65 p-4 hover:border-copper"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-copper">{item.ref}</span>
                    <Icon className="size-4 text-silk-dim transition-colors group-hover:text-copper-bright" aria-hidden />
                  </div>
                  <h3 className="mt-2.5 font-display text-[19px] font-[730] leading-tight [font-stretch:84%] group-hover:text-copper-bright">
                    {item.title}
                  </h3>
                  <p className="mt-1 font-mono text-[11.5px] text-copper/90">{item.stat}</p>
                  <p className="mt-2 text-[13.5px] leading-snug text-silk-dim">{item.desc}</p>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <Recent />
    </div>
  )
}

/** Mobile: the board as a vertical netlist with a trace down the left edge. */
function Netlist() {
  return (
    <ol className="relative ml-3 border-l-[3px] border-copper/80 md:hidden">
      {[...chips, ...fingers.map((f) => ({ id: f.id, ref: f.ref, title: f.title, href: f.href }))].map((c) => (
        <li key={c.id} className="relative py-1.5 pl-6">
          <span aria-hidden className="absolute -left-[9px] top-1/2 size-[15px] -translate-y-1/2 rounded-full border-[3px] border-copper bg-mask" />
          <Link to={c.href} className="flex items-baseline justify-between gap-3 rounded-[3px] bg-chip px-4 py-3 text-chip-ink">
            <span className="font-display text-xl font-[720] [font-stretch:80%]">{c.title}</span>
            <span className="font-mono text-xs opacity-60">{c.ref}</span>
          </Link>
        </li>
      ))}
    </ol>
  )
}

function Recent() {
  const done = useProgress((s) => s.done)
  const recent = Object.entries(done)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
  if (!recent.length)
    return (
      <div className="mt-12 rounded-[6px] border border-line bg-mask-raised/45 p-5">
        <p className="flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper">
          <BookMarked className="size-3.5" aria-hidden /> First circuit recommendation
        </p>
        <p className="mt-2 max-w-[66ch] text-silk-dim">
          Nothing soldered yet. A great first circuit:{' '}
          <Link className="text-copper-bright hover:underline" to="/coa">
            how a modern machine works in Architecture
          </Link>
          ,{' '}
          {languageCatalog.some((l) => l.id === 'c') ? (
            <Link className="text-copper-bright hover:underline" to="/languages/c">
              C foundations
            </Link>
          ) : (
            'C foundations'
          )}
          , and{' '}
          {roadmapCatalog.length ? (
            <Link className="text-copper-bright hover:underline" to="/linux">
              your first week on Linux
            </Link>
          ) : (
            'your first week on Linux'
          )}
          .
        </p>
      </div>
    )
  return (
    <section className="mt-12">
      <SectionRule title="Recently soldered" note="Click any entry to jump straight back" />
      <ul className="divide-y divide-line border-y border-line">
        {recent.map(([k, t]) => {
          const item = resolveProgressKey(k)
          return (
            <li key={k}>
              <Link to={item.href} className="group flex items-center justify-between gap-4 py-2.5 text-[15px] transition-colors hover:bg-mask-raised/50 px-2 -mx-2 rounded-[4px]">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-tin" />
                  <span className="shrink-0 font-mono text-[11.5px] uppercase tracking-[0.05em] text-copper">{item.category}</span>
                  <span className="truncate text-silk group-hover:text-copper-bright">{item.label}</span>
                </span>
                <time className="shrink-0 font-mono text-[12px] text-silk-dim" dateTime={new Date(t).toISOString()}>
                  {new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </time>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
