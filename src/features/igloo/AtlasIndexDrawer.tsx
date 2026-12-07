import { ArrowUpRight, Compass, X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useMemo } from 'react'
import { Link, useLocation } from 'react-router'
import { books, certifications, distros, languageCatalog, roadmapCatalog, tracks } from '@/content'
import { ALGORITHMS } from '@/content/algorithms/catalog'
import { repoData } from '@/content/repos'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { computeChipTotals, VISUAL_COUNT } from './StrataData'

interface AtlasEntry {
  code: string
  title: string
  to: string
  meta: string
  prefixes?: string[]
  total?: number
  exactMatch?: boolean
  referenceLabel?: string
}

interface ProcessorIndexLayer {
  code: string
  title: string
  entries: AtlasEntry[]
}

function useProcessorIndexLayers(): { layers: ProcessorIndexLayer[]; totalRoutes: number } {
  return useMemo(() => {
    const totals = computeChipTotals()
    const totalProjects =
      tracks.reduce((n, t) => n + t.projects.length, 0) +
      distros.reduce((n, d) => n + d.projects.length, 0) +
      languageCatalog.length * 4 +
      roadmapCatalog.length * 3

    const layers: ProcessorIndexLayer[] = [
      {
        code: 'L0 // PACKAGE SUBSTRATE',
        title: 'Package Substrate',
        entries: [
          {
            code: 'U01',
            title: 'Architecture',
            to: '/coa',
            meta: 'Gates, CPU pipeline & VM',
            prefixes: ['coa:'],
            total: totals.coa,
          },
          {
            code: 'U04',
            title: 'Hardware',
            to: '/hardware',
            meta: 'Digital logic, microcontrollers & buses',
            prefixes: ['track:hardware:'],
            total: totals.hardware,
          },
          {
            code: 'U03',
            title: 'Linux',
            to: '/linux',
            meta: `Shell, systemd & ${distros.length} distros`,
            prefixes: ['track:linux:', 'distro:'],
            total: totals.linux,
          },
          {
            code: 'U09',
            title: 'Embedded',
            to: '/roadmaps/embedded-iot',
            meta: 'Bare-metal firmware & RTOS',
            prefixes: ['roadmap:embedded-iot:'],
            total: totals['embedded-iot'],
          },
        ],
      },
      {
        code: 'L1 // SILICON INTERPOSER',
        title: 'Silicon Interposer',
        entries: [
          {
            code: 'U02',
            title: 'Languages',
            to: '/languages',
            meta: `${languageCatalog.length} staged languages`,
            prefixes: ['lang:'],
            total: totals.languages,
          },
          {
            code: 'U10',
            title: 'OS Internals',
            to: '/roadmaps/os-internals',
            meta: 'Kernel, VM & syscalls',
            prefixes: ['roadmap:os-internals:'],
            total: totals['os-internals'],
          },
          {
            code: 'U08',
            title: 'Git',
            to: '/git',
            meta: 'DAGs, rebase & worktrees',
            prefixes: ['track:git:'],
            total: totals.git,
          },
        ],
      },
      {
        code: 'L2 // EXECUTION CORE DIE',
        title: 'Execution Core Die',
        entries: [
          {
            code: 'R01',
            title: 'Algorithms Atlas',
            to: '/dsa/algorithms',
            meta: `${ALGORITHMS.length} tracers · 6 langs`,
            prefixes: ['algo:'],
            total: ALGORITHMS.length,
          },
          {
            code: 'U05',
            title: 'DSA Track',
            to: '/dsa',
            meta: 'Data structures & proofs',
            prefixes: ['track:dsa:'],
            total: totals.dsa,
            exactMatch: true,
          },
          {
            code: 'U11',
            title: 'Data Science',
            to: '/roadmaps/data-science',
            meta: 'Stats & numerical linear algebra',
            prefixes: ['roadmap:data-science:'],
            total: totals['data-science'],
          },
          {
            code: 'U06',
            title: 'Frontend',
            to: '/roadmaps/frontend',
            meta: 'DOM, CSS & browser perf',
            prefixes: ['roadmap:frontend:'],
            total: totals.frontend,
          },
          {
            code: 'R01B',
            title: 'DSA Practice Hub',
            to: '/dsa/practice',
            meta: '60-day plan, Race & Pathfinding',
            referenceLabel: 'LABS',
          },
          {
            code: 'R06',
            title: 'Visual Lab',
            to: '/lab/visuals',
            meta: 'Interactive CS instruments',
            referenceLabel: `${VISUAL_COUNT} DEMOS`,
          },
        ],
      },
      {
        code: 'L3 // I/O FABRIC MESH',
        title: 'I/O Fabric Mesh',
        entries: [
          {
            code: 'U07',
            title: 'Backend',
            to: '/roadmaps/backend',
            meta: 'HTTP, DBs & reliability',
            prefixes: ['roadmap:backend:'],
            total: totals.backend,
          },
          {
            code: 'U12',
            title: 'Cloud',
            to: '/roadmaps/cloud',
            meta: 'VPC, IAM & multi-region',
            prefixes: ['roadmap:cloud:'],
            total: totals.cloud,
          },
          {
            code: 'U13',
            title: 'DevOps',
            to: '/roadmaps/devops',
            meta: 'Containers, K8s & CI/CD',
            prefixes: ['roadmap:devops:'],
            total: totals.devops,
          },
          {
            code: 'U14',
            title: 'Security',
            to: '/roadmaps/cybersecurity-defensive',
            meta: 'TLS, hardening & triage',
            prefixes: ['roadmap:cybersecurity-'],
            total: totals.cybersecurity,
          },
        ],
      },
      {
        code: 'L4 // TENSOR ARRAY & REFERENCE ATLAS',
        title: 'Tensor Array & Reference Atlas',
        entries: [
          {
            code: 'U15',
            title: 'Machine Learning',
            to: '/roadmaps/machine-learning',
            meta: 'Models, AI eng & MLOps',
            prefixes: ['roadmap:machine-learning:', 'roadmap:ai-engineering:', 'roadmap:mlops:'],
            total: totals['machine-learning'],
          },
          {
            code: 'U16',
            title: 'All Roadmaps',
            to: '/roadmaps',
            meta: `${roadmapCatalog.length} dependency maps`,
            prefixes: ['roadmap:'],
            total: totals.roadmaps,
            exactMatch: true,
          },
          {
            code: 'R02',
            title: 'Repositories',
            to: '/repos',
            meta: 'Verified open-source index',
            referenceLabel: `${repoData.repos.length} REPOS`,
          },
          {
            code: 'R03',
            title: 'Library',
            to: '/library',
            meta: 'Foundational engineering books',
            referenceLabel: `${books.length} BOOKS`,
          },
          {
            code: 'R04',
            title: 'Certifications',
            to: '/certifications',
            meta: 'Worth-it credential guide',
            referenceLabel: `${certifications.length} CERTS`,
          },
          {
            code: 'S01',
            title: 'Tech Stack Atlas',
            to: '/stacks',
            meta: '36 production stacks & decision wizard',
            referenceLabel: '36 STACKS',
          },
          {
            code: 'S02',
            title: 'Hardware Lab',
            to: '/coa/lab',
            meta: 'ALU, Cache, IEEE-754, TLB & Pipeline',
            referenceLabel: '5 LABS',
          },
          {
            code: 'S03',
            title: 'Mock Drills',
            to: '/drills',
            meta: 'Timed self-graded recall tests',
            referenceLabel: 'DRILLS',
          },
          {
            code: 'S04',
            title: 'Notes Vault',
            to: '/notes',
            meta: 'Saved scratchpads & bookmarks',
            referenceLabel: 'VAULT',
          },
          {
            code: 'S05',
            title: 'Portfolio',
            to: '/portfolio',
            meta: 'Proof-of-work engineering log',
            referenceLabel: 'LOG',
          },
          {
            code: 'R05',
            title: 'Projects',
            to: '/projects',
            meta: 'Hands-on build briefs',
            prefixes: ['project:'],
            total: totalProjects,
          },
        ],
      },
    ]

    const totalRoutes = layers.reduce((sum, l) => sum + l.entries.length, 0)
    return { layers, totalRoutes }
  }, [])
}

export function AtlasIndexDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { layers, totalRoutes } = useProcessorIndexLayers()
  const done = useProgress((s) => s.done)
  const location = useLocation()

  const doneKeys = useMemo(() => Object.keys(done), [done])
  const totalCompleted = doneKeys.length

  const countCompleted = (prefixes?: string[]) => {
    if (!prefixes?.length) return 0
    return doneKeys.filter((k) => prefixes.some((p) => k.startsWith(p))).length
  }

  const isRouteActive = (entry: AtlasEntry) => {
    if (entry.exactMatch) return location.pathname === entry.to
    return location.pathname === entry.to || location.pathname.startsWith(`${entry.to}/`)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[color-mix(in_oklab,var(--mask)_82%,transparent)] backdrop-blur-md" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[min(90dvh,880px)] w-[min(980px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[2px] border border-line-strong bg-mask-raised text-silk shadow-[0_32px_96px_-28px_rgba(0,0,0,0.88)]">
          {/* Copper specular datum edge */}
          <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-0 top-0 h-px opacity-90" />

          {/* Peripheral telemetry header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-mask-sunken/70 px-5 py-4 md:px-7">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
                <span>SILICON INDEX</span>
                <span aria-hidden className="text-line-strong">//</span>
                <span className="tnum text-silk-dim">
                  {totalRoutes} ROUTES · {layers.length} LAYERS
                </span>
              </div>
              <Dialog.Title className="mt-1 font-display text-[clamp(1.2rem,2vw,1.55rem)] font-[730] tracking-[-0.02em] text-silk">
                Engineering Atlas Directory
              </Dialog.Title>
              <Dialog.Description className="mt-0.5 text-[13.5px] text-silk-dim">
                Direct signal routing across all five silicon processor layers and reference atlases.
              </Dialog.Description>
            </div>

            <div className="flex items-center">
              <div
                className="tnum hidden items-center gap-2 pr-4 font-mono text-[11px] uppercase tracking-[0.07em] text-silk-dim sm:flex"
                aria-label={`${totalCompleted} items completed across Tracewise`}
              >
                <span
                  aria-hidden
                  className={cn('size-1.5 rounded-full', totalCompleted > 0 ? 'bg-ok' : 'bg-copper/70')}
                />
                <span className="text-silk">{totalCompleted}</span>
                <span>COMPLETED</span>
              </div>
              <span aria-hidden className="hidden h-4 w-px bg-line sm:block" />
              <Dialog.Close
                aria-label="Close Atlas Index"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 border-0 bg-transparent pl-3 pr-1 font-mono text-[11px] uppercase tracking-[0.08em] text-silk-dim transition-colors hover:text-copper"
              >
                <span className="hidden sm:inline">ESC</span>
                <X className="size-4" aria-hidden />
              </Dialog.Close>
            </div>
          </div>

          {/* 5 Physical Silicon Layers — borderless hairline signal rows */}
          <div className="overflow-y-auto px-5 py-5 md:px-7 md:py-6">
            <div className="space-y-7">
              {layers.map((layer) => {
                const layerCompleted = layer.entries.reduce(
                  (sum, e) => sum + (e.prefixes ? countCompleted(e.prefixes) : 0),
                  0,
                )
                return (
                  <section key={layer.code} aria-label={layer.title}>
                    <div className="flex items-center justify-between gap-3 border-b border-line-strong pb-2">
                      <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-copper">
                        {layer.code}
                      </h3>
                      <span className="tnum font-mono text-[10.5px] uppercase tracking-[0.07em] text-silk-dim">
                        {layer.entries.length} ROUTES
                        {layerCompleted > 0 ? ` · ${layerCompleted} DONE` : ''}
                      </span>
                    </div>

                    <ul className="divide-y divide-line border-b border-line">
                      {layer.entries.map((entry) => {
                        const completed = countCompleted(entry.prefixes)
                        const hasTracking = Boolean(entry.prefixes?.length)
                        const total = entry.total ?? 0
                        const pct = hasTracking && total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0
                        const active = isRouteActive(entry)
                        const isRef = entry.code.startsWith('R')

                        return (
                          <li key={entry.to}>
                            <Link
                              to={entry.to}
                              onClick={() => onOpenChange(false)}
                              aria-current={active ? 'page' : undefined}
                              className={cn(
                                'group relative flex min-h-[44px] items-center justify-between gap-4 border-l-2 py-2.5 pl-3 pr-2 text-left transition-colors',
                                active
                                  ? 'border-copper bg-mask-sunken/80'
                                  : 'border-transparent hover:border-copper/70 hover:bg-mask-sunken/45',
                              )}
                            >
                              <div className="flex min-w-0 flex-1 items-baseline gap-3">
                                <span
                                  className={cn(
                                    'tnum w-9 shrink-0 font-mono text-[11px] tracking-[0.07em]',
                                    isRef ? 'text-signal' : 'text-copper',
                                  )}
                                >
                                  {entry.code}
                                </span>
                                <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                                  <span
                                    className={cn(
                                      'truncate font-display text-[15px] font-[660] tracking-[-0.01em] transition-colors group-hover:text-copper',
                                      active ? 'text-copper' : 'text-silk',
                                    )}
                                  >
                                    {entry.title}
                                  </span>
                                  <span className="truncate text-[12.5px] leading-snug text-silk-dim">{entry.meta}</span>
                                </div>
                              </div>

                              <div className="tnum flex shrink-0 items-center gap-2.5 font-mono text-[11px]">
                                {hasTracking ? (
                                  <span
                                    className={cn(
                                      'inline-flex items-center gap-1.5',
                                      completed > 0 ? 'text-ok' : 'text-silk-dim',
                                    )}
                                    title={`${completed} of ${total} completed`}
                                  >
                                    {completed > 0 && <span aria-hidden className="size-1.5 rounded-full bg-ok" />}
                                    <span>
                                      {completed}
                                      {total > 0 ? `/${total}` : ''}
                                    </span>
                                  </span>
                                ) : (
                                  <span className="text-[10.5px] uppercase tracking-[0.07em] text-signal">
                                    {entry.referenceLabel ?? `${completed} DONE`}
                                  </span>
                                )}
                                <ArrowUpRight
                                  className={cn(
                                    'size-3.5 shrink-0 transition-opacity',
                                    active
                                      ? 'text-copper opacity-100'
                                      : 'text-silk-dim opacity-0 group-hover:text-copper group-hover:opacity-100',
                                  )}
                                  aria-hidden
                                />
                              </div>

                              {/* Flush hairline progress filament */}
                              {hasTracking && total > 0 && pct > 0 && (
                                <span
                                  aria-hidden
                                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-transparent"
                                >
                                  <span className="block h-full bg-ok transition-all" style={{ width: `${pct}%` }} />
                                </span>
                              )}
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </section>
                )
              })}
            </div>
          </div>

          {/* Peripheral footer bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-mask-sunken/70 px-5 py-2 md:px-7">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-silk-dim">
              SELECT ANY ROUTE TO JUMP · CTRL+K FOR FULL-TEXT INDEX
            </span>
            <Link
              to="/"
              onClick={() => onOpenChange(false)}
              className={cn(
                'inline-flex min-h-[44px] items-center gap-2 border-0 bg-transparent px-1 font-mono text-[11px] uppercase tracking-[0.08em] text-silk-dim transition-colors hover:text-copper',
                location.pathname === '/' && 'text-copper',
              )}
            >
              <Compass className="size-3.5" aria-hidden />
              <span>PROCESSOR HOME // /</span>
            </Link>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
