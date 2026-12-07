import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { CodeBlock } from '@/components/ui/code-block'
import { SolderPad } from '@/components/ui/solder-pad'
import { LevelTag, Tag } from '@/components/ui/tag'
import { useAlgo } from '@/content/algorithms'
import { ALGO_CATEGORIES, ALGO_LANGS, ALGORITHMS, algoKey } from '@/content/algorithms/catalog'
import type { AlgoLang } from '@/content/schema'
import { LithoFiducial } from '@/features/igloo/SiliconDecor'
import { cn } from '@/lib/utils'
import { LinkRow } from '../curriculum/Guide'
import { Rich } from '../curriculum/Rich'
import NotFound from '../pages/NotFound'
import { AlgoPlayer } from './Player'
import { hasTracer } from './tracers'

const byId = new Map(ALGORITHMS.map((a) => [a.id, a]))
const LANG_KEY = 'tracewise-algo-lang'
const readLang = (): AlgoLang => {
  try {
    return (localStorage.getItem(LANG_KEY) as AlgoLang) || 'python'
  } catch {
    return 'python'
  }
}
const DIFF = { easy: 'text-ok', medium: 'text-copper-bright', hard: 'text-led' }

export default function AlgorithmPage() {
  const { id = '' } = useParams()
  const meta = byId.get(id)
  const d = useAlgo(id)
  const [lang, setLang] = useState<AlgoLang>(readLang)
  if (!meta) return <NotFound what="algorithm" />
  const cat = ALGO_CATEGORIES.find((c) => c.id === meta.category)!
  const idx = ALGORITHMS.indexOf(meta)
  const prev = ALGORITHMS[idx - 1]
  const next = ALGORITHMS[idx + 1]
  const pick = (l: AlgoLang) => {
    setLang(l)
    try {
      localStorage.setItem(LANG_KEY, l)
    } catch {
      /* private mode */
    }
  }

  return (
    <article className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <nav aria-label="Breadcrumb" className="pt-8 text-[14px] text-silk-dim">
        <Link to="/dsa" className="hover:text-silk">DSA</Link>
        <span className="mx-2">/</span>
        <Link to="/dsa/algorithms" className="hover:text-silk">Algorithm atlas</Link>
        <span className="mx-2">/</span>
        <Link to={`/dsa/algorithms#cat-${cat.id}`} className="hover:text-silk">{cat.label}</Link>
      </nav>

      <header className="relative pb-8 pt-4">
        <LithoFiducial
          code={`ATLAS // ${cat.label.toUpperCase()} · TRACER ${String(idx + 1).padStart(2, '0')}/${String(ALGORITHMS.length).padStart(2, '0')}`}
          className="mb-3"
        />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[70ch]">
            <h1 className="text-[clamp(2.2rem,5vw,3.6rem)] font-[750] tracking-[-0.028em] [font-stretch:82%]">{meta.name}</h1>
            {d && <p className="mt-3 text-[18px] text-silk-dim">{d.summary}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <LevelTag level={meta.level} />
              {d && <Tag className="font-mono">{d.complexity.worst} time</Tag>}
              {d && <Tag className="font-mono">{d.complexity.space} space</Tag>}
              {meta.prereqs.length > 0 && (
                <span className="text-[14px] text-silk-dim">
                  Learn first:{' '}
                  {meta.prereqs.map((p, i) => (
                    <span key={p}>
                      {i > 0 && ', '}
                      <Link to={`/dsa/algorithms/${p}`} className="text-silk underline decoration-copper/50 underline-offset-4 hover:decoration-copper">
                        {byId.get(p)?.name ?? p}
                      </Link>
                    </span>
                  ))}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 border-y border-line px-1 py-2.5 text-[15px] transition-colors hover:border-copper/60">
            <SolderPad id={algoKey(id)} label={meta.name} />
            I have learned this
          </div>
        </div>
      </header>

      {hasTracer(id) ? (
        <AlgoPlayer id={id} />
      ) : (
        <p className="flex items-center gap-3 border-y border-line px-4 py-4 text-silk-dim">
          <LithoFiducial code="TRACER // PENDING" className="text-silk-dim" />
          <span>The animation for this one is still being built.</span>
        </p>
      )}

      {d === undefined && <div className="mt-10 h-64 animate-pulse border-y border-line bg-mask-raised/40" />}
      {d === null && <p className="mt-10 text-silk-dim">The write-up for this algorithm is still being written.</p>}
      {d && (
        <div className="mt-14 grid gap-14 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-14">
            {/* idea */}
            <section>
              <h2 className="text-3xl font-[720] [font-stretch:84%]">The idea</h2>
              <p className="mt-3 max-w-[70ch] text-[17px] leading-relaxed"><Rich text={d.intuition} /></p>
              <h3 className="mt-8 font-display text-[20px] font-[700] [font-stretch:86%]">Reach for it when</h3>
              <ul className="mt-3 space-y-2">
                {d.whenToUse.map((w, i) => (
                  <li key={i} className="flex gap-3 text-[15.5px]">
                    <span aria-hidden className="mt-2 size-2 shrink-0 rotate-45 border-2 border-copper" />
                    <span><Rich text={w} /></span>
                  </li>
                ))}
              </ul>
            </section>

            {/* steps */}
            <section>
              <h2 className="text-3xl font-[720] [font-stretch:84%]">Step by step</h2>
              <ol className="mt-4 space-y-3">
                {d.steps.map((s, i) => (
                  <li key={i} className="flex gap-3 text-[16px]">
                    <span className="tnum mt-0.5 grid size-6 shrink-0 place-items-center border border-copper/60 font-mono text-[11.5px] text-copper-bright">{i + 1}</span>
                    <span><Rich text={s} /></span>
                  </li>
                ))}
              </ol>
              <dl className="mt-6 grid grid-cols-2 divide-x divide-line border-y border-line sm:grid-cols-4">
                {(
                  [
                    ['Best', d.complexity.best],
                    ['Average', d.complexity.average],
                    ['Worst', d.complexity.worst],
                    ['Space', d.complexity.space],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="px-4 py-3">
                    <dt className="text-[12.5px] text-silk-dim">{k}</dt>
                    <dd className="tnum font-mono text-[16px] text-silk">{v ?? '—'}</dd>
                  </div>
                ))}
              </dl>
              {d.complexity.note && <p className="mt-2 text-[14px] text-silk-dim"><Rich text={d.complexity.note} /></p>}
            </section>

            {/* code */}
            <section>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-3xl font-[720] [font-stretch:84%]">In your language</h2>
                <div role="tablist" aria-label="Language" className="flex flex-wrap border-b border-line">
                  {ALGO_LANGS.map((l) => (
                    <button
                      key={l.id}
                      role="tab"
                      type="button"
                      aria-selected={lang === l.id}
                      onClick={() => pick(l.id)}
                      className={cn(
                        '-mb-px border-b-2 px-3 py-1.5 text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright',
                        lang === l.id
                          ? 'border-copper text-copper-bright'
                          : 'border-transparent text-silk-dim hover:text-silk',
                      )}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-[14px] text-silk-dim">Each program is complete and prints the same output in every language. Try writing it yourself from the pseudocode first.</p>
              <CodeBlock key={lang} snippet={{ lang: ALGO_LANGS.find((l) => l.id === lang)!.shiki, code: d.code[lang] ?? '' }} className="max-h-[640px] overflow-auto" />
              {d.langNotes?.[lang] && (
                <p className="flex gap-2 text-[15px]">
                  <span className="shrink-0 font-mono text-[12.5px] leading-6 text-copper">{ALGO_LANGS.find((l) => l.id === lang)!.label}</span>
                  <span><Rich text={d.langNotes[lang]!} /></span>
                </p>
              )}
            </section>

            {/* pitfalls */}
            <section>
              <h2 className="text-3xl font-[720] [font-stretch:84%]">Bugs people write</h2>
              <ul className="mt-4 grid gap-x-10 md:grid-cols-2">
                {d.pitfalls.map((p, i) => (
                  <li key={i} className="flex gap-3 border-b border-line py-3 text-[15.5px] last:border-b-0 md:last:border-b-0">
                    <span aria-hidden className="tnum mt-0.5 shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-copper">{String(i + 1).padStart(2, '0')}</span>
                    <span><Rich text={p} /></span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* side: learn + practice */}
          <aside className="min-w-0 space-y-10 xl:sticky xl:top-24 xl:self-start">
            <section>
              <h2 className="font-display text-[22px] font-[720] [font-stretch:84%]">Where to learn it</h2>
              <ul className="-mx-2 mt-2">
                {d.learn.map((l) => (
                  <LinkRow key={l.url + (l.part ?? '')} l={l} />
                ))}
              </ul>
            </section>
            <section>
              <h2 className="font-display text-[22px] font-[720] [font-stretch:84%]">Practise on</h2>
              <p className="text-[14px] text-silk-dim">Easiest first. Solve them without looking at the code above.</p>
              <ol className="mt-3">
                {d.practice.map((p, i) => (
                  <li key={p.url} className="border-b border-line last:border-0">
                    <a href={p.url} target="_blank" rel="noreferrer" className="group flex items-baseline gap-3 py-2.5">
                      <span className="w-4 shrink-0 font-mono text-[12px] text-silk-dim">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="text-[15.5px] text-silk group-hover:text-copper-bright">{p.title}</span>
                        <span className="block text-[13px] text-silk-dim">
                          {p.site} · <span className={DIFF[p.difficulty]}>{p.difficulty}</span>
                        </span>
                      </span>
                      <ExternalLink aria-hidden className="size-3.5 shrink-0 text-silk-dim opacity-0 group-hover:opacity-100" />
                    </a>
                  </li>
                ))}
              </ol>
            </section>
            {!!d.related?.length && (
              <section>
                <h2 className="font-display text-[22px] font-[720] [font-stretch:84%]">Related</h2>
                <div className="mt-3 flex flex-wrap border-b border-line">
                  {d.related.map((r) => (
                    <Link
                      key={r}
                      to={`/dsa/algorithms/${r}`}
                      className="-mb-px border-b-2 border-transparent px-2.5 py-1 text-[14px] text-silk-dim transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
                    >
                      {byId.get(r)?.name ?? r}
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
      )}

      <nav aria-label="Next and previous" className="mt-20 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
        {prev ? (
          <Link to={`/dsa/algorithms/${prev.id}`} className="group flex items-center gap-3">
            <ArrowLeft aria-hidden className="size-4 text-silk-dim" />
            <span>
              <span className="block text-[13px] text-silk-dim">Previous</span>
              <span className="group-hover:text-copper-bright">{prev.name}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/dsa/algorithms/${next.id}`} className="group flex items-center justify-end gap-3 text-right">
            <span>
              <span className="block text-[13px] text-silk-dim">Next</span>
              <span className="group-hover:text-copper-bright">{next.name}</span>
            </span>
            <ArrowRight aria-hidden className="size-4 text-silk-dim" />
          </Link>
        )}
      </nav>
    </article>
  )
}
