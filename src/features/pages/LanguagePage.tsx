import { Link, useParams } from 'react-router'
import { CodeBlock } from '@/components/ui/code-block'
import { Tag } from '@/components/ui/tag'
import { byId, languageCatalog, useLanguage } from '@/content'
import { CurriculumLayout } from '@/features/curriculum/CurriculumLayout'
import { DatumRule, LithoFiducial, WaferCornerWatermark } from '@/features/igloo/SiliconDecor'
import NotFound from './NotFound'

export default function LanguagePage() {
  const { id } = useParams()
  const l = useLanguage(id)
  if (l === undefined) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-14 md:px-8">
        <div className="h-44 animate-pulse rounded-[8px] border border-line bg-mask-raised/40" />
        <div className="mt-8 h-96 animate-pulse rounded-[8px] border border-line bg-mask-sunken/40" />
      </div>
    )
  }
  if (!l) return <NotFound what="language" />
  const header = (
    <header className="relative grid gap-8 border-y border-line py-7 lg:grid-cols-[minmax(0,1fr)_420px]">
      <WaferCornerWatermark className="pointer-events-none absolute right-0 top-2 hidden h-24 w-44 opacity-55 lg:block" />
      <div className="relative">
        <div className="mb-3 flex items-center gap-2.5">
          <LithoFiducial code="DIE-LANG" />
          <span aria-hidden className="font-mono text-[11px] text-line-strong">/</span>
          <Link to="/languages" className="font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim hover:text-copper-bright">Languages</Link>
        </div>
        <h1 className="mt-1 text-[clamp(2.8rem,7vw,5.2rem)] font-[790] leading-[0.95] tracking-[-0.03em] [font-stretch:75%]">{l.name}</h1>
        <p className="mt-3 max-w-[58ch] text-[19px] text-silk-dim">{l.tagline}</p>
        <dl className="mt-6 grid max-w-[640px] grid-cols-2 gap-x-6 gap-y-3 border-y border-line py-3 text-[15px] sm:grid-cols-4">
          <div><dt className="text-silk-dim">First appeared</dt><dd className="tabular-nums">{l.year}</dd></div>
          <div><dt className="text-silk-dim">Created by</dt><dd>{l.creators}</dd></div>
          <div className="col-span-2"><dt className="text-silk-dim">Typing</dt><dd>{l.typing}</dd></div>
        </dl>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
          {[...l.paradigms, ...l.usedFor].map((t) => <li key={t}><Tag>{t}</Tag></li>)}
        </ul>
      </div>
      <CodeBlock snippet={{ ...l.hello, caption: l.hello.caption ?? 'Your first program' }} className="relative self-end" />
      <DatumRule className="lg:col-span-2" accentWidth="34%" />
    </header>
  )
  return (
    <CurriculumLayout
      key={l.id}
      name={l.name}
      scope={`lang:${l.id}`}
      header={header}
      stages={l.stages}
      visual={l.visual}
      projects={l.projects}
      resources={[...l.books, ...l.resources]}
      aside={
        l.related?.length ? (
          <div>
            <h2 className="text-sm text-silk-dim">Related languages</h2>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {l.related.map((r) => {
                const rl = byId(languageCatalog, r)
                return <li key={r}>{rl ? <Link to={`/languages/${r}`} className="text-copper hover:underline">{rl.name}</Link> : <span className="text-silk-dim">{r}</span>}</li>
              })}
            </ul>
          </div>
        ) : null
      }
    />
  )
}
