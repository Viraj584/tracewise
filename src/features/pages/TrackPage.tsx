import { DistroCatalog } from './DistroCatalog'
import { PageHeader } from '@/components/ui/page'
import { distros, tracks } from '@/content'
import { Cheatsheet, CurriculumLayout } from '@/features/curriculum/CurriculumLayout'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { ALGORITHMS } from '@/content/algorithms/catalog'
import NotFound from './NotFound'

export default function TrackPage({ id }: { id: string }) {
  const t = tracks.find((x) => x.id === id)
  if (!t) return <NotFound what="track" />
  const extra = []
  if (t.cheatsheet?.length) extra.push({ id: 'cheatsheet', label: 'Cheatsheet', content: <Cheatsheet rows={t.cheatsheet} /> })
  if (id === 'linux' && distros.length)
    extra.unshift({ id: 'distros', label: `Distros (${distros.length})`, content: <DistroCatalog /> })
  return (
    <CurriculumLayout
      key={t.id}
      name={t.title.replace(/ mastery$/i, '')}
      scope={`track:${t.id}`}
      header={
        <PageHeader
          title={t.title}
          lede={t.summary}
          aside={
            id === 'dsa' ? (
              <div className="flex flex-col gap-2.5">
                <Link to="/dsa/practice" className="group flex items-center justify-between gap-4 rounded-[8px] border border-copper bg-copper/10 px-4 py-3 transition-colors hover:border-copper-bright hover:bg-copper/15">
                  <span>
                    <span className="block font-display text-[19px] font-[740] [font-stretch:84%] text-copper-bright">2-Month DSA &amp; LeetCode Hub</span>
                    <span className="block text-[13.5px] text-silk-dim">LeetCode, Codeforces, AtCoder, CSES + 8-week schedule &amp; problem counter</span>
                  </span>
                  <ArrowRight aria-hidden className="size-5 shrink-0 text-copper-bright" />
                </Link>
                <Link to="/dsa/algorithms" className="group flex items-center justify-between gap-4 rounded-[8px] border border-copper/50 bg-mask-raised/60 px-4 py-3 transition-colors hover:border-copper hover:bg-mask-raised">
                  <span>
                    <span className="block font-display text-[19px] font-[720] [font-stretch:84%] group-hover:text-copper-bright">Algorithm atlas</span>
                    <span className="block text-[13.5px] text-silk-dim">{ALGORITHMS.length} animated algorithms in 6 languages, with custom inputs</span>
                  </span>
                  <ArrowRight aria-hidden className="size-5 shrink-0 text-copper" />
                </Link>
              </div>
            ) : undefined
          }
        />
      }
      stages={t.stages}
      visual={t.visual}
      projects={t.projects}
      resources={[...t.books, ...t.resources]}
      extraTabs={extra}
    />
  )
}
