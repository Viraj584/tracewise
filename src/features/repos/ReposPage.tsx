import { useDeferredValue, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Check, ChevronDown, Copy, Search, X } from 'lucide-react'
import { PageHeader } from '@/components/ui/page'
import { repoData, type RepoSection } from '@/content/repos'
import type { RepoEntry } from '@/content/schema'
import { cn } from '@/lib/utils'
import { Rich } from '../curriculum/Rich'
import { useScrollSpy } from '../pages/use-scroll-spy'

const GROUPS: { id: RepoSection['group']; label: string; tag: string; lede: string }[] = [
  { id: 'learn', label: 'Repositories to learn from', tag: 'Learning', lede: 'Roadmaps, books, interview prep, build-your-own projects and reference material that engineers keep coming back to.' },
  { id: 'design', label: 'UI craft and motion', tag: 'Interface', lede: 'Open-source libraries for the surface of a product: motion, composed components, charts, type, icons and the tooling that checks the result.' },
  { id: 'ai', label: 'AI skills, plugins and MCP', tag: 'AI agents', lede: 'Skill libraries and servers that teach coding agents (Claude Code, Codex, Cursor, Copilot) new workflows. Install counts are from the skills.sh registry.' },
]

export default function ReposPage() {
  const { sections, repos } = repoData
  const [params, setParams] = useSearchParams()
  const urlQ = params.get('q') ?? ''
  const [q, setQ] = useState(urlQ)
  const [prevUrlQ, setPrevUrlQ] = useState(urlQ)
  if (urlQ !== prevUrlQ) {
    setPrevUrlQ(urlQ)
    setQ(urlQ)
  }
  const updateQ = (next: string) => {
    setQ(next)
    setParams(next.trim() ? { q: next } : {}, { replace: true })
  }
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
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="sticky top-14 z-10 -mx-4 border-b border-line bg-mask/90 px-4 py-2 backdrop-blur lg:top-24 lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <label className="relative block">
            <span className="sr-only">Filter repositories</span>
            <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-silk-dim" />
            <input
              value={q}
              onChange={(e) => updateQ(e.target.value)}
              placeholder="Filter, e.g. mcp, rust, interview"
              className="w-full rounded-[6px] border border-line bg-mask-sunken py-2 pl-9 pr-8 text-[15px] placeholder:text-silk-dim/70 focus:border-copper focus:outline-none"
            />
            {q && (
              <button
                type="button"
                aria-label="Clear repository filter"
                onClick={() => updateQ('')}
                className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-[3px] text-silk-dim hover:text-silk"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            )}
          </label>
          <nav aria-label="Sections" className="mt-2 lg:mt-5">
            {GROUPS.map((g) => {
              const secs = visible.filter((s) => s.group === g.id)
              if (!secs.length) return null
              return (
                <div key={g.id} className="lg:mb-5">
                  <p className="hidden px-3 pb-1 font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper lg:block">{g.tag}</p>
                  <ol className="flex gap-1 overflow-x-auto lg:flex-col">
                    {secs.map((s) => (
                      <li key={s.id} className="shrink-0">
                        <a
                          href={`#repo-${s.id}`}
                          aria-current={active === `repo-${s.id}` ? 'location' : undefined}
                          className={cn(
                            'flex justify-between gap-3 whitespace-nowrap rounded-[4px] px-3 py-1 text-[14.5px] transition-colors',
                            active === `repo-${s.id}` ? 'bg-mask-raised text-silk' : 'text-silk-dim hover:text-silk',
                          )}
                        >
                          {s.label}
                          <span className="font-mono text-[11.5px]">{s.items.length}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )
            })}
          </nav>
        </aside>

        <div className="min-w-0">
          {dq && <p className="mb-6 text-silk-dim">{count} match “{q.trim()}”.</p>}
          {GROUPS.map((g) => {
            const secs = visible.filter((s) => s.group === g.id)
            if (!secs.length) return null
            return (
              <div key={g.id} className="mb-16">
                <header className="mb-8 border-b-2 border-copper pb-4">
                  <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.6rem)] font-[750] tracking-[-0.015em] [font-stretch:80%]">{g.label}</h2>
                  <p className="mt-1 max-w-[70ch] text-silk-dim">{g.lede}</p>
                </header>
                {secs.map((s) => (
                  <section key={s.id} id={`repo-${s.id}`} aria-labelledby={`repo-${s.id}-h`} className="mb-12 scroll-mt-32">
                    <h3 id={`repo-${s.id}-h`} className="font-display text-[26px] font-[740] [font-stretch:82%]">{s.label}</h3>
                    <p className="text-[15px] text-silk-dim">{s.blurb}</p>
                    <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-2">
                      {s.items.map((r) => (
                        <RepoCard key={r.repo} r={r} />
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

function RepoCard({ r }: { r: RepoEntry }) {
  const [owner] = r.repo.split('/')
  const [imgFailed, setImgFailed] = useState(false)
  const initials = owner.slice(0, 2).toUpperCase()
  return (
    <li className="chip-card flex flex-col rounded-[6px] border border-line bg-mask-raised/55 transition-colors hover:border-copper/60">
      <div className="flex gap-3 p-4 pb-3">
        {imgFailed ? (
          <span
            aria-hidden
            className="grid size-9 shrink-0 place-items-center rounded-[5px] border border-chip-edge bg-chip font-mono text-[12px] font-semibold text-copper-bright"
          >
            {initials}
          </span>
        ) : (
          <img
            src={`https://github.com/${owner}.png?size=80`}
            alt=""
            loading="lazy"
            width={36}
            height={36}
            onError={() => setImgFailed(true)}
            className="size-9 shrink-0 rounded-[5px] border border-line bg-mask-sunken"
          />
        )}
        <div className="min-w-0 flex-1">
          <a href={`https://github.com/${r.repo}`} target="_blank" rel="noreferrer" className="group block">
            <span className="block truncate font-display text-[19px] font-[700] leading-tight [font-stretch:86%] group-hover:text-copper-bright">{r.name}</span>
            <span className="block truncate font-mono text-[12.5px] text-silk-dim">{r.repo}</span>
          </a>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4">
        <p className="text-[15px]"><Rich text={r.what} /></p>
        <p className="mt-2 text-[13.5px] text-silk-dim">Best for {r.bestFor.replace(/^[A-Z]/, (c) => c.toLowerCase())}</p>
        {!!r.highlights?.length && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {r.highlights.map((h) => (
              <li key={h} className="max-w-full break-words rounded-[3px] border border-line px-1.5 py-0.5 font-mono text-[11.5px] text-silk-dim">
                {h}
              </li>
            ))}
          </ul>
        )}
        {r.install && <InstallLine cmd={r.install} />}
        <details className="group mt-auto pt-3 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[14px] text-copper-bright hover:text-copper">
            <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
            How to use it
          </summary>
          <ol className="mt-2 space-y-2 border-l-2 border-copper/40 pl-4">
            {r.howToUse.map((h, i) => (
              <li key={i} className="text-[14.5px]">
                <span className="mr-2 font-mono text-[11.5px] text-copper">{i + 1}</span>
                <Rich text={h} />
              </li>
            ))}
          </ol>
        </details>
      </div>
    </li>
  )
}

function InstallLine({ cmd }: { cmd: string }) {
  const [copied, setCopied] = useState(false)
  const text = cmd.replace(/^`|`$/g, '')
  return (
    <div className="mt-3 flex items-center gap-2 rounded-[4px] border border-line bg-mask-sunken py-1 pl-3 pr-1">
      <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-silk" title={text}>
        {text}
      </code>
      <button
        type="button"
        aria-label="Copy install command"
        onClick={() => {
          navigator.clipboard?.writeText(text)
          setCopied(true)
          setTimeout(() => setCopied(false), 1400)
        }}
        className="grid size-7 shrink-0 place-items-center rounded-[3px] text-silk-dim hover:bg-mask-raised hover:text-silk"
      >
        {copied ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  )
}
