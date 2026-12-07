import { Link, useParams } from 'react-router'
import { LevelTag, Tag } from '@/components/ui/tag'
import { byId, distros } from '@/content'
import { Cheatsheet, CurriculumLayout } from '@/features/curriculum/CurriculumLayout'
import { DatumRule, LithoFiducial, WaferCornerWatermark } from '@/features/igloo/SiliconDecor'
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
        <header className="relative border-y border-line py-7">
          <WaferCornerWatermark className="pointer-events-none absolute right-0 top-2 hidden h-24 w-44 opacity-55 lg:block" />
          <div className="relative mb-3 flex items-center gap-2.5">
            <LithoFiducial code="DIE-OS" />
            <span aria-hidden className="font-mono text-[11px] text-line-strong">/</span>
            <Link to="/linux" className="font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim hover:text-copper-bright">Linux</Link>
          </div>
          <div className="relative mt-2 flex items-center gap-5">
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
          <DatumRule className="mt-6" accentWidth="34%" />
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
