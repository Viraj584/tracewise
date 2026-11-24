import { DistroCatalog } from './DistroCatalog'
import { PageHeader } from '@/components/ui/page'
import { distros, tracks } from '@/content'
import { Cheatsheet, CurriculumLayout } from '@/features/curriculum/CurriculumLayout'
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
      name={t.title.replace(/ mastery$/i, '')}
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
