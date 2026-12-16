import { Link, useParams } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { CodeBlock } from '@/components/ui/code-block'
import { Tag } from '@/components/ui/tag'
import { byId, functionCatalog, languageCatalog, useLanguage } from '@/content'
import { CurriculumLayout } from '@/features/curriculum/CurriculumLayout'
import { LanguageFunctionsTab } from '@/features/functions/LanguageFunctionsTab'
import { DatumRule, LithoFiducial, WaferCornerWatermark } from '@/features/igloo/SiliconDecor'
import NotFound from './NotFound'

export default function LanguagePage() {
  const { id } = useParams()
  const l = useLanguage(id)
  if (l === undefined) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-14 md:px-8">
        <div className="h-44 animate-pulse border-y border-line bg-mask-raised/40" />
        <div className="mt-8 h-96 animate-pulse border-b border-line bg-mask-sunken/40" />
      </div>
    )
  }
  if (!l) return <NotFound what="language" />
  const fnMeta = functionCatalog.find((entry) => entry.langId === l.id)
  const header = (
    <header className="relative grid gap-8 border-y border-line py-7 lg:grid-cols-[minmax(0,1fr)_420px]">
      <WaferCornerWatermark className="pointer-events-none absolute right-0 top-2 hidden h-24 w-44 opacity-55 lg:block" />
      <div className="relative">
        <div className="mb-3 flex items-center gap-2.5">
          <LithoFiducial code={`DIE-LANG // ${l.family.toUpperCase()}`} />
          <span aria-hidden className="font-mono text-[11px] text-line-strong">/</span>
          <Link to="/languages" className="font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim hover:text-copper-bright">Languages</Link>
        </div>
        <h1 className="mt-1 text-[clamp(2.8rem,7vw,5.2rem)] font-[790] leading-[0.95] tracking-[-0.03em] [font-stretch:75%]">{l.name}</h1>
        <p className="mt-3 max-w-[58ch] text-[19px] text-silk-dim">{l.tagline}</p>
        <dl className="mt-6 grid max-w-[640px] grid-cols-2 gap-x-6 gap-y-3 border-y border-line py-3 text-[15px] sm:grid-cols-4">
          <div><dt className="text-silk-dim">First appeared</dt><dd className="tnum">{l.year}</dd></div>
          <div><dt className="text-silk-dim">Created by</dt><dd>{l.creators}</dd></div>
          <div className="col-span-2"><dt className="text-silk-dim">Typing</dt><dd>{l.typing}</dd></div>
        </dl>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
          {[...l.paradigms, ...l.usedFor].map((t) => <li key={t}><Tag>{t}</Tag></li>)}
        </ul>
        {fnMeta && (
          <div className="mt-4 flex flex-wrap items-center gap-4 pt-1 font-mono text-[12.5px]">
            <Link
              to={`/languages/${l.id}?tab=functions`}
              className="inline-flex items-center gap-1.5 border-b border-copper pb-0.5 text-copper transition-colors hover:text-copper-bright"
            >
              <span>Browse {fnMeta.functionCount} explained functions</span>
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
            <Link
              to={`/functions/${l.id}`}
              className="inline-flex items-center gap-1 text-silk-dim transition-colors hover:text-copper-bright"
            >
              <span>Open in Function Atlas</span>
              <ArrowUpRight className="size-3" aria-hidden />
            </Link>
          </div>
        )}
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
      extraTabs={
        fnMeta
          ? [
              {
                id: 'functions',
                label: `Functions (${fnMeta.functionCount})`,
                content: <LanguageFunctionsTab langId={l.id} />,
              },
            ]
          : []
      }
      aside={
        l.related?.length ? (
          <div>
            <LithoFiducial code="REL // RELATED" className="mb-2" />
            <h2 className="text-sm text-silk-dim">Related languages</h2>
            <ul className="mt-2 border-t border-line">
              {l.related.map((r) => {
                const rl = byId(languageCatalog, r)
                return (
                  <li key={r} className="border-b border-line">
                    {rl ? (
                      <Link to={`/languages/${r}`} className="block border-l-2 border-transparent py-2 pl-3 text-copper transition-colors hover:border-copper hover:text-copper-bright">
                        {rl.name}
                      </Link>
                    ) : (
                      <span className="block border-l-2 border-transparent py-2 pl-3 text-silk-dim">{r}</span>
                    )}
                  </li>
                )
              })}
            </ul>
            <DatumRule accentWidth="45%" className="mt-3" />
          </div>
        ) : null
      }
    />
  )
}
