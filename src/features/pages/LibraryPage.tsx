import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { SectionRule } from '@/components/ui/board'
import { PageHeader } from '@/components/ui/page'
import { LevelTag, Tag } from '@/components/ui/tag'
import { books, languages, roadmaps, tracks } from '@/content'
import { cn } from '@/lib/utils'

const topicName = (id: string) =>
  roadmaps.find((r) => r.id === id)?.title ?? tracks.find((t) => t.id === id)?.title ?? languages.find((l) => l.id === id)?.name ?? id.replace(/-/g, ' ')

export default function LibraryPage() {
  const [params] = useSearchParams()
  const [topic, setTopic] = useState<string>('all')
  const focus = params.get('book')
  const topics = useMemo(() => {
    const counts = new Map<string, number>()
    books.forEach((b) => b.topics.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)))
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t)
  }, [])
  const order = { foundation: 0, core: 1, advanced: 2, expert: 3 }
  const list = (topic === 'all' ? books : books.filter((b) => b.topics.includes(topic))).toSorted(
    (a, b) => order[a.level] - order[b.level] || a.title.localeCompare(b.title),
  )

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader title="Library" lede={`${books.length} books that working engineers actually recommend, sorted by what they teach.`} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Topics" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-1.5 lg:max-h-[75vh] lg:flex-col lg:flex-nowrap lg:overflow-y-auto">
            {['all', ...topics].map((t) => (
              <li key={t}>
                <button
                  type="button"
                  aria-pressed={topic === t}
                  onClick={() => setTopic(t)}
                  className={cn('w-full rounded-[3px] px-2.5 py-1 text-left text-[15px] capitalize', topic === t ? 'bg-copper text-mask' : 'text-silk-dim hover:bg-mask-raised hover:text-silk')}
                >
                  {t === 'all' ? 'Everything' : topicName(t)}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <section>
          <SectionRule title={topic === 'all' ? 'All books' : topicName(topic)} note={list.length + ' books'} className="mb-3" />
          <ol className="grid gap-x-10 xl:grid-cols-2">
            {list.map((b) => (
              <li key={b.id} className={cn('group relative flex gap-4 border-t border-line py-5', focus === b.id && 'rounded-[4px] bg-mask-raised px-3')}>
                <Spine title={b.title} />
                <div className="min-w-0 before:absolute before:-left-4 before:inset-y-5 before:w-px before:bg-copper/0 before:transition-colors group-hover:before:bg-copper/45 group-focus-within:before:bg-copper/45">
                  <h2 className="text-[20px] font-[700] leading-snug [font-stretch:90%]">
                    {b.url ? <a href={b.url} target="_blank" rel="noreferrer" className="hover:text-copper-bright">{b.title}</a> : b.title}
                  </h2>
                  <p className="text-[15px] text-silk-dim">{b.authors}, {b.year}</p>
                  <p className="mt-2 max-w-[60ch] text-[15.5px]">{b.why}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <LevelTag level={b.level} />
                    {b.free && <Tag>free to read</Tag>}
                  </div>
                </div>
              </li>
            ))}
          </ol>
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
