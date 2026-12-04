import { Link, useParams } from 'react-router'
import { LevelTag, Tag } from '@/components/ui/tag'
import { byId, distros } from '@/content'
import { Cheatsheet, CurriculumLayout } from '@/features/curriculum/CurriculumLayout'
import NotFound from './NotFound'
import { DistroLogo } from './distro-logo'

export default function DistroPage() {
  const { id } = useParams()
  const d = byId(distros, id)
  if (!d) return <NotFound what="distro" />
  return (
    <CurriculumLayout
      key={d.id}
      name={d.name}
      scope={`distro:${d.id}`}
      header={
        <header className="pb-8 pt-10">
          <Link to="/linux" className="text-sm text-silk-dim hover:text-copper-bright">Linux</Link>
          <div className="mt-2 flex items-center gap-5">
            <DistroLogo id={d.id} size="lg" />
            <h1 className="text-[clamp(2.6rem,6vw,4.6rem)] font-[790] leading-[0.95] tracking-[-0.03em] [font-stretch:76%]">{d.name}</h1>
          </div>
          <p className="mt-3 max-w-[60ch] text-[18px] text-silk-dim">{d.summary}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <LevelTag level={d.difficulty} />
            {d.basedOn && <Tag>based on {d.basedOn}</Tag>}
            <Tag>{d.packageManager}</Tag>
            <Tag>{d.initSystem}</Tag>
            <Tag>{d.releaseModel} release</Tag>
          </div>
          <p className="mt-3 text-[15px] text-silk-dim">Best for: {d.bestFor.join(', ')}</p>
        </header>
      }
      stages={[d.install, ...d.mastery]}
      visual="linux-boot"
      projects={d.projects}
      resources={[]}
      extraTabs={[{ id: 'cheatsheet', label: 'Cheatsheet', content: <Cheatsheet rows={d.cheatsheet} /> }]}
    />
  )
}
