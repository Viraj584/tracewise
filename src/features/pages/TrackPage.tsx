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
              <Link to="/dsa/algorithms" className="group flex items-center gap-4 rounded-[8px] border border-copper/60 bg-mask-raised/60 px-5 py-4 transition-colors hover:border-copper hover:bg-mask-raised">
                <span>
                  <span className="block font-display text-[22px] font-[720] [font-stretch:84%] group-hover:text-copper-bright">Algorithm atlas</span>
                  <span className="block text-[14px] text-silk-dim">{ALGORITHMS.length} animated algorithms in 6 languages, with where to learn and practise each</span>
                </span>
                <ArrowRight aria-hidden className="size-5 shrink-0 text-copper" />
              </Link>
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
