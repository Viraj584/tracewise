import { Link } from 'react-router'
import { PageHeader } from '@/components/ui/page'
import { LevelTag, Tag } from '@/components/ui/tag'
import { distros, tracks } from '@/content'
import { Cheatsheet, CurriculumLayout } from '@/features/curriculum/CurriculumLayout'
import NotFound from './NotFound'

export default function TrackPage({ id }: { id: string }) {
  const t = tracks.find((x) => x.id === id)
  if (!t) return <NotFound what="track" />
  const extra = []
  if (t.cheatsheet?.length) extra.push({ id: 'cheatsheet', label: 'Cheatsheet', content: <Cheatsheet rows={t.cheatsheet} /> })
  if (id === 'linux' && distros.length)
    extra.unshift({ id: 'distros', label: `Distros (${distros.length})`, content: <DistroGrid /> })
  return (
    <CurriculumLayout
      scope={`track:${t.id}`}
      header={<PageHeader title={t.title} lede={t.summary} />}
      stages={t.stages}
      visual={t.visual}
      projects={t.projects}
      resources={[...t.books, ...t.resources]}
      extraTabs={extra}
    />
  )
}

function DistroGrid() {
  return (
    <ul className="grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
      {distros.map((d) => (
        <li key={d.id} className="bg-mask">
          <Link to={`/linux/${d.id}`} className="group flex h-full flex-col gap-2 p-5 hover:bg-mask-raised">
            <span className="font-display text-2xl font-[720] [font-stretch:84%] group-hover:text-copper-bright">{d.name}</span>
            <span className="line-clamp-2 text-[15px] text-silk-dim">{d.summary}</span>
            <span className="mt-auto flex flex-wrap gap-1.5 pt-2">
              <LevelTag level={d.difficulty} />
              <Tag>{d.packageManager}</Tag>
              <Tag>{d.releaseModel}</Tag>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
