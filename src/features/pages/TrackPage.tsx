import { DistroCatalog } from './DistroCatalog'
import { PageHeader } from '@/components/ui/page'
import { distros, tracks } from '@/content'
import { Cheatsheet, CurriculumLayout } from '@/features/curriculum/CurriculumLayout'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { ALGORITHMS } from '@/content/algorithms/catalog'
import { LithoFiducial } from '@/features/igloo/SiliconDecor'
import { DomainPractice } from '@/features/paths/DomainPractice'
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
          code={`DIE // ${t.id.toUpperCase()} TRACK`}
          title={t.title}
          lede={t.summary}
          aside={
            id === 'dsa' ? (
              <div className="min-w-[300px]">
                <LithoFiducial code="REF // DSA PRACTICE" className="mb-2" />
                <div className="border-t border-line">
                <Link to="/dsa/practice" className="signal-row group flex items-center justify-between gap-4 px-1 py-3.5">
                  <span>
                    <span className="tnum mb-1 block font-mono text-[10.5px] uppercase tracking-[0.12em] text-copper/80">01 // Hub</span>
                    <span className="block font-display text-[19px] font-[740] [font-stretch:84%] text-copper-bright">2-Month DSA &amp; LeetCode Hub</span>
                    <span className="block text-[13.5px] text-silk-dim">LeetCode, Codeforces, AtCoder, CSES + 8-week schedule &amp; problem counter</span>
                  </span>
                  <ArrowRight aria-hidden className="size-5 shrink-0 text-copper-bright" />
                </Link>
                <Link to="/dsa/algorithms" className="signal-row group flex items-center justify-between gap-4 px-1 py-3.5">
                  <span>
                    <span className="tnum mb-1 block font-mono text-[10.5px] uppercase tracking-[0.12em] text-copper/80">02 // Atlas</span>
                    <span className="block font-display text-[19px] font-[720] [font-stretch:84%] group-hover:text-copper-bright">Algorithm atlas</span>
                    <span className="block text-[13.5px] text-silk-dim">{ALGORITHMS.length} animated algorithms in 6 languages, with custom inputs</span>
                  </span>
                  <ArrowRight aria-hidden className="size-5 shrink-0 text-copper" />
                </Link>
                </div>
              </div>
            ) : undefined
          }
        />
      }
      stages={t.stages}
      visual={t.visual}
      aside={<DomainPractice domain={t.id} />}
      projects={t.projects}
      resources={[...t.books, ...t.resources]}
      extraTabs={extra}
    />
  )
}
