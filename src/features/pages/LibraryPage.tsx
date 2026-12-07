import { Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { SectionRule } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { LevelTag, Tag } from '@/components/ui/tag'
import { books, languageCatalog, roadmapCatalog, tracks } from '@/content'
import type { Level } from '@/content/schema'
import { cn } from '@/lib/utils'

const topicName = (id: string) =>
  roadmapCatalog.find((r) => r.id === id)?.title ?? tracks.find((t) => t.id === id)?.title ?? languageCatalog.find((l) => l.id === id)?.name ?? id.replace(/-/g, ' ')

export default function LibraryPage() {
  const [params] = useSearchParams()
  const focus = params.get('book')
  const [topic, setTopic] = useState<string>('all')
  const [level, setLevel] = useState<Level | 'all'>('all')
  const [freeOnly, setFreeOnly] = useState(false)
  const [q, setQ] = useState('')
  const [prevFocus, setPrevFocus] = useState(focus)
  if (focus !== prevFocus) {
    setPrevFocus(focus)
    if (focus) {
      setTopic('all')
      setLevel('all')
      setFreeOnly(false)
      setQ('')
    }
  }

  useEffect(() => {
    if (!focus) return
    requestAnimationFrame(() => document.getElementById(`book-${focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }, [focus])

  const topics = useMemo(() => {
    const counts = new Map<string, number>()
    books.forEach((b) => b.topics.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)))
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t)
  }, [])
  const order = { foundation: 0, core: 1, advanced: 2, expert: 3 }
  const dq = q.trim().toLowerCase()
  const list = books
    .filter((b) => {
      if (topic !== 'all' && !b.topics.includes(topic)) return false
      if (level !== 'all' && b.level !== level) return false
      if (freeOnly && !b.free) return false
      if (dq && ![b.title, b.authors, b.why, ...b.topics].join(' ').toLowerCase().includes(dq)) return false
      return true
    })
    .toSorted((a, b) => order[a.level] - order[b.level] || a.title.localeCompare(b.title))

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader title="Library" code="DIE-LIB" lede={`${books.length} books that working engineers actually recommend, sorted by what they teach.`} />
      <div className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-3 border-b border-line pb-4">
        <label className="relative min-w-[240px] flex-1 max-w-sm">
          <span className="sr-only">Filter books</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-silk-dim" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by title, author, or topic"
            className="w-full rounded-none border-x-0 border-t-0 border-b border-line bg-transparent py-2 pl-9 pr-8 text-[15px] placeholder:text-silk-dim/70 focus:border-copper focus:outline-none"
          />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center text-silk-dim hover:text-silk">
              <X className="size-3.5" aria-hidden />
            </button>
          )}
        </label>
        <div role="group" aria-label="Level" className="flex flex-wrap gap-4">
          {(['all', 'foundation', 'core', 'advanced', 'expert'] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => setLevel(l)}
              className={cn(
                'border-b-2 px-0.5 pb-1 pt-0.5 text-sm capitalize transition-colors',
                level === l ? 'border-copper text-copper-bright' : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
              )}
            >
              {l === 'all' ? 'Any level' : l}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={freeOnly}
          onClick={() => setFreeOnly((f) => !f)}
          className={cn(
            'border-b-2 px-0.5 pb-1 pt-0.5 text-sm transition-colors',
            freeOnly ? 'border-ok text-ok' : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
          )}
        >
          Free to read only
        </button>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Topics" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-1.5 lg:max-h-[75vh] lg:flex-col lg:flex-nowrap lg:gap-0 lg:overflow-y-auto">
            {['all', ...topics].map((t) => (
              <li key={t}>
                <button
                  type="button"
                  aria-pressed={topic === t}
                  onClick={() => setTopic(t)}
                  className={cn(
                    'w-full border-l-2 px-0 py-1 pl-3 text-left text-[15px] capitalize transition-colors lg:text-[14.5px]',
                    topic === t ? 'border-copper text-silk' : 'border-transparent text-silk-dim hover:text-silk',
                  )}
                >
                  {t === 'all' ? 'Everything' : topicName(t)}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <section>
          <SectionRule title={topic === 'all' ? 'All books' : topicName(topic)} note={`${list.length} book${list.length === 1 ? '' : 's'}`} className="mb-3" />
          {list.length === 0 ? (
            <p className="py-8 text-silk-dim">No books match those filters.</p>
          ) : (
            <ol className="grid border-b border-line gap-x-10 xl:grid-cols-2">
              {list.map((b) => (
                <li
                  key={b.id}
                  id={`book-${b.id}`}
                  className={cn(
                    'group relative flex scroll-mt-28 gap-4 border-t border-line py-5',
                    focus === b.id && 'bg-copper/[0.045] shadow-[inset_2px_0_0_var(--copper)]',
                  )}
                >
                  <Spine title={b.title} />
                  <div className="min-w-0 before:absolute before:-left-4 before:inset-y-5 before:w-px before:bg-copper/0 before:transition-colors group-hover:before:bg-copper/45 group-focus-within:before:bg-copper/45">
                    <h2 className="text-[20px] font-[700] leading-snug [font-stretch:90%]">
                      {b.url ? <a href={b.url} target="_blank" rel="noreferrer" className="hover:text-copper-bright">{b.title}</a> : b.title}
                    </h2>
                    <p className="text-[15px] text-silk-dim">{b.authors}, {b.year}</p>
                    <p className="mt-2 max-w-[60ch] text-[15.5px]">{b.why}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <LevelTag level={b.level} />
                      {b.free && <Tag className="border-ok/40 text-ok">free to read</Tag>}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  )
}

/** A book spine, its colour derived from the title so each book keeps a stable look. */
function Spine({ title }: { title: string }) {
  let h = 0
  for (const c of title) h = (h * 31 + c.charCodeAt(0)) % 360
  return (
    <span
      aria-hidden
      className="relative h-24 w-5 shrink-0 rounded-[2px]"
      style={{ background: `oklch(0.42 0.07 ${h})`, boxShadow: 'inset -3px 0 0 rgba(0,0,0,.25), inset 2px 0 0 rgba(255,255,255,.08)' }}
    >
      <span className="absolute inset-x-0 top-3 h-[2px] bg-[rgba(255,220,150,.55)]" />
      <span className="absolute inset-x-0 bottom-3 h-[2px] bg-[rgba(255,220,150,.55)]" />
    </span>
  )
}
