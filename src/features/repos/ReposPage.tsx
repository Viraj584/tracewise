import { useDeferredValue, useMemo, useState } from 'react'
import { ArrowUpRight, Check, ChevronDown, Copy, Search, X } from 'lucide-react'
import { PageHeader } from '@/components/ui/page'
import { repoData, type RepoSection } from '@/content/repos'
import type { RepoEntry } from '@/content/schema'
import { cn } from '@/lib/utils'
import { Rich } from '../curriculum/Rich'
import { useScrollSpy } from '../pages/use-scroll-spy'

const GROUPS: { id: RepoSection['group']; code: string; label: string; tag: string; lede: string }[] = [
  { id: 'learn', code: '01 // LEARNING', label: 'Repositories to learn from', tag: 'Learning', lede: 'Roadmaps, books, interview prep, build-your-own projects and reference material that engineers keep coming back to.' },
  { id: 'design', code: '02 // INTERFACE', label: 'UI craft and motion', tag: 'Interface', lede: 'Open-source libraries for the surface of a product: motion, composed components, charts, type, icons and the tooling that checks the result.' },
  { id: 'ai', code: '03 // AI AGENTS', label: 'AI skills, plugins and MCP', tag: 'AI agents', lede: 'Skill libraries and servers that teach coding agents (Claude Code, Codex, Cursor, Copilot) new workflows. Install counts are from the skills.sh registry.' },
]

export default function ReposPage() {
  const { sections, repos } = repoData
  const [q, setQ] = useState('')
  const dq = useDeferredValue(q.trim().toLowerCase())
  const match = useMemo(
    () => (r: RepoEntry) => !dq || [r.repo, r.name, r.what, r.bestFor, ...(r.highlights ?? [])].join(' ').toLowerCase().includes(dq),
    [dq],
  )
  const visible = sections.map((s) => ({ ...s, items: repos.filter((r) => r.section === s.id && match(r)) })).filter((s) => s.items.length)
  const active = useScrollSpy(visible.map((s) => `repo-${s.id}`))
  const count = visible.reduce((n, s) => n + s.items.length, 0)

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        title="Repositories"
        lede={`${repos.length} GitHub repositories worth knowing, each with what it is and exactly how to use it. Every repository was checked to exist.`}
        aside={
          <div className="text-right font-mono text-[12px] text-silk-dim">
            <span className="tnum font-display text-[32px] font-[720] leading-none text-silk [font-stretch:84%]">{repos.length}</span>
            <span className="ml-1.5 uppercase tracking-[0.08em]">indexed</span>
            <span className="tnum mt-1 block text-[11px] uppercase tracking-[0.08em] text-copper">
              {sections.length} categories · {GROUPS.length} strata
            </span>
          </div>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-12">
        <aside className="sticky top-14 z-10 -mx-4 border-b border-line bg-mask/95 px-4 py-3 backdrop-blur-md lg:top-20 lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <label className="relative block">
            <span className="sr-only">Filter repositories</span>
            <Search aria-hidden className="pointer-events-none absolute left-0 top-1/2 size-4 -translate-y-1/2 text-silk-dim" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter, e.g. mcp, rust, interview"
              className="w-full rounded-none border-0 border-b border-line-strong bg-transparent py-2.5 pl-6 pr-8 text-[14.5px] text-silk placeholder:text-silk-dim/70 transition-colors focus:border-copper focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
            />
            {q && (
              <button
                type="button"
                aria-label="Clear filter"
                onClick={() => setQ('')}
                className="absolute right-0 top-1/2 grid size-7 -translate-y-1/2 place-items-center text-silk-dim transition-colors hover:text-silk focus-visible:outline-2 focus-visible:outline-copper-bright"
              >
                <X className="size-3.5" />
              </button>
            )}
          </label>
          <nav aria-label="Sections" className="mt-3 lg:mt-6">
            {GROUPS.map((g) => {
              const secs = visible.filter((s) => s.group === g.id)
              if (!secs.length) return null
              return (
                <div key={g.id} className="lg:mb-6">
                  <p className="hidden border-b border-line pb-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-copper lg:mb-2 lg:block">
                    {g.code}
                  </p>
                  <ol className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-0.5">
                    {secs.map((s) => {
                      const isActive = active === `repo-${s.id}`
                      return (
                        <li key={s.id} className="shrink-0">
                          <a
                            href={`#repo-${s.id}`}
                            aria-current={isActive ? 'location' : undefined}
                            className={cn(
                              'flex min-h-[36px] items-center justify-between gap-3 whitespace-nowrap border-l-2 bg-transparent px-3 py-1.5 text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-copper-bright',
                              isActive
                                ? 'border-copper font-medium text-silk'
                                : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
                            )}
                          >
                            <span>{s.label}</span>
                            <span className={cn('tnum font-mono text-[11px]', isActive ? 'text-copper' : 'text-silk-dim')}>
                              {s.items.length}
                            </span>
                          </a>
                        </li>
                      )
                    })}
                  </ol>
                </div>
              )
            })}
          </nav>
        </aside>

        <div className="min-w-0">
          {dq && (
            <div className="tnum mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3 font-mono text-[12.5px] text-silk-dim">
              <p>
                <span className="text-copper">{count}</span> {count === 1 ? 'match' : 'matches'} for “{q.trim()}”.
              </p>
              <button
                type="button"
                onClick={() => setQ('')}
                className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper transition-colors hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
              >
                Reset filter
              </button>
            </div>
          )}
          {dq && count === 0 && (
            <p className="py-12 text-[15.5px] text-silk-dim">
              No repositories match “{q.trim()}”. Try another keyword or clear the filter.
            </p>
          )}
          {GROUPS.map((g) => {
            const secs = visible.filter((s) => s.group === g.id)
            if (!secs.length) return null
            const groupTotal = secs.reduce((n, s) => n + s.items.length, 0)
            return (
              <div key={g.id} className="mb-16">
                <header className="relative mb-9 border-b border-line pb-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] uppercase tracking-[0.11em] text-copper">{g.code}</span>
                    <span className="tnum font-mono text-[11.5px] text-silk-dim">{groupTotal} repos</span>
                  </div>
                  <h2 className="mt-1.5 font-display text-[clamp(1.85rem,3.4vw,2.5rem)] font-[740] tracking-[-0.02em] [font-stretch:82%]">
                    {g.label}
                  </h2>
                  <p className="mt-1.5 max-w-[68ch] text-silk-dim">{g.lede}</p>
                  <span aria-hidden className="absolute -bottom-px left-0 h-px w-28 bg-copper" />
                  <span aria-hidden className="absolute -bottom-[3.5px] left-28 size-[7px] rotate-45 border border-signal bg-mask" />
                </header>
                {secs.map((s) => (
                  <section key={s.id} id={`repo-${s.id}`} aria-labelledby={`repo-${s.id}-h`} className="mb-14 scroll-mt-32">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1">
                      <h3 id={`repo-${s.id}-h`} className="font-display text-[23px] font-[720] tracking-[-0.015em] [font-stretch:84%]">
                        {s.label}
                      </h3>
                      <span className="tnum font-mono text-[11.5px] text-silk-dim">{s.items.length} entries</span>
                    </div>
                    <p className="mt-1 max-w-[68ch] text-[15px] text-silk-dim">{s.blurb}</p>
                    <ul className="mt-5 divide-y divide-line border-y border-line">
                      {s.items.map((r) => (
                        <RepoRow key={r.repo} r={r} />
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function RepoRow({ r }: { r: RepoEntry }) {
  const [owner] = r.repo.split('/')
  return (
    <li className="py-5 transition-colors hover:bg-mask-raised/25">
      <div className="flex items-start gap-3.5">
        <img
          src={`https://github.com/${owner}.png?size=80`}
          alt=""
          loading="lazy"
          width={32}
          height={32}
          className="mt-0.5 size-8 shrink-0 rounded-[2px] bg-mask-sunken"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <a
              href={`https://github.com/${r.repo}`}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex max-w-full flex-wrap items-baseline gap-x-2.5 gap-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
            >
              <span className="font-display text-[19px] font-[700] leading-tight tracking-[-0.01em] [font-stretch:86%] text-silk transition-colors group-hover:text-copper-bright">
                {r.name}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[12px] text-silk-dim transition-colors group-hover:text-copper">
                <span className="truncate">{r.repo}</span>
                <ArrowUpRight aria-hidden className="size-3.5 shrink-0" />
              </span>
            </a>
          </div>

          <p className="mt-2 max-w-[74ch] text-[15px] leading-relaxed text-silk/95">
            <Rich text={r.what} />
          </p>
          <p className="mt-1.5 max-w-[74ch] text-[13.5px] text-silk-dim">
            Best for {r.bestFor.replace(/^[A-Z]/, (c) => c.toLowerCase())}
          </p>

          {!!r.highlights?.length && (
            <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11.5px] text-silk-dim">
              {r.highlights.map((h, i) => (
                <span key={h} className="inline-flex items-center gap-2">
                  {i > 0 && (
                    <span aria-hidden className="text-copper/60">
                      ·
                    </span>
                  )}
                  <span>{h}</span>
                </span>
              ))}
            </p>
          )}

          {r.install && <InstallLine cmd={r.install} />}

          <details className="group mt-3.5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="inline-flex min-h-[32px] cursor-pointer list-none items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper transition-colors hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright">
              <ChevronDown aria-hidden className="size-3.5 transition-transform group-open:rotate-180" />
              How to use it
            </summary>
            <ol className="mt-2.5 max-w-[72ch] space-y-2 border-l border-line-strong pl-4">
              {r.howToUse.map((h, i) => (
                <li key={i} className="text-[14.5px] leading-relaxed">
                  <span className="tnum mr-2.5 font-mono text-[11px] text-copper">{String(i + 1).padStart(2, '0')}</span>
                  <Rich text={h} />
                </li>
              ))}
            </ol>
          </details>
        </div>
      </div>
    </li>
  )
}

function InstallLine({ cmd }: { cmd: string }) {
  const [copied, setCopied] = useState(false)
  const text = cmd.replace(/^`|`$/g, '')
  return (
    <div className="mt-3 flex items-center gap-3 border-l-2 border-copper/60 py-0.5 pl-3">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12.5px] text-silk" title={text}>
        {text}
      </code>
      <button
        type="button"
        aria-label={copied ? 'Copied install command' : 'Copy install command'}
        onClick={() => {
          navigator.clipboard?.writeText(text)
          setCopied(true)
          setTimeout(() => setCopied(false), 1400)
        }}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 px-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-silk-dim transition-colors hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper-bright"
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-ok" />
            <span className="text-ok">Copied</span>
          </>
        ) : (
          <>
            <Copy className="size-3.5" />
            <span className="hidden sm:inline">Copy</span>
          </>
        )}
      </button>
    </div>
  )
}
