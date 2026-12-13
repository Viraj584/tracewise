import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, BookOpen, Bookmark, Cpu, ExternalLink, Scale, ShieldCheck, Sparkles } from 'lucide-react'
import { CodeBlock } from '@/components/ui/code-block'
import { SolderPad } from '@/components/ui/solder-pad'
import { LevelTag, Tag } from '@/components/ui/tag'
import { useAlgo } from '@/content/algorithms'
import { ALGO_CATEGORIES, ALGO_LANGS, ALGORITHMS, algoKey } from '@/content/algorithms/catalog'
import type { AlgoLang } from '@/content/schema'
import { useStudyStore } from '@/lib/study-store'
import { cn } from '@/lib/utils'
import { LinkRow } from '../curriculum/Guide'
import { Rich } from '../curriculum/Rich'
import NotFound from '../pages/NotFound'
import { PersonalNoteBox, RecallCheckpoint } from '../study/StudyTools'
import { AlgoPlayer } from './Player'
import { TEXTBOOK_LIBRARY, getTextbookDeepDive } from './textbook-notes'
import { hasTracer } from './tracers'

const BOOK_BY_CODE = new Map(TEXTBOOK_LIBRARY.map((b) => [b.code, b]))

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
  const saved = useStudyStore((s) => !!s.bookmarks[algoKey(id)])
  const toggleBookmark = useStudyStore((s) => s.toggleBookmark)
  if (!meta) return <NotFound what="algorithm" />
  const cat = ALGO_CATEGORIES.find((c) => c.id === meta.category)!
  const { primer, deepDive } = getTextbookDeepDive(id, meta.category)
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
      <nav aria-label="Breadcrumb" className="pt-5 text-[14px] text-silk-dim">
        <Link to="/dsa" className="hover:text-silk">DSA</Link>
        <span className="mx-2">/</span>
        <Link to="/dsa/algorithms" className="hover:text-silk">Algorithm atlas</Link>
        <span className="mx-2">/</span>
        <Link to={`/dsa/algorithms#cat-${cat.id}`} className="hover:text-silk">{cat.label}</Link>
      </nav>

      <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 pb-4 pt-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-[clamp(1.8rem,4vw,2.9rem)] font-[750] leading-tight tracking-[-0.025em] [font-stretch:80%]">{meta.name}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <LevelTag level={meta.level} />
            {d && <Tag className="font-mono">{d.complexity.worst} time</Tag>}
            {d && <Tag className="font-mono">{d.complexity.space} space</Tag>}
          </div>
        </div>
        <button
          type="button"
          aria-label={`Favorite ${meta.name}`}
          aria-pressed={saved}
          onClick={() => toggleBookmark(algoKey(id), { title: meta.name, href: `/dsa/algorithms/${id}`, kind: 'Algorithm' })}
          className="inline-flex min-h-11 items-center gap-2 text-sm text-silk-dim hover:text-silk aria-pressed:text-copper"
        >
          <Bookmark className="size-4" fill={saved ? 'currentColor' : 'none'} aria-hidden />
          {saved ? 'Saved' : 'Save'}
        </button>
      </header>

      {hasTracer(id) ? (
        <AlgoPlayer key={id} id={id} />
      ) : (
        <p className="border-y border-line py-6 text-silk-dim">The animation for this one is still being built.</p>
      )}
      <div className="my-5 flex flex-wrap items-center justify-between gap-4 text-[15px]">
        <div className="max-w-[72ch] text-silk-dim">
          {d && <p>{d.summary}</p>}
          {meta.prereqs.length > 0 && (
            <p className="mt-1">
              Learn first{' '}
              {meta.prereqs.map((p, i) => (
                <span key={p}>
                  {i > 0 && ', '}
                  <Link to={`/dsa/algorithms/${p}`} className="text-silk underline decoration-copper/50 underline-offset-4 hover:decoration-copper">
                    {byId.get(p)?.name ?? p}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <SolderPad id={algoKey(id)} label={meta.name} />
          I have learned this
        </div>
      </div>
      <PersonalNoteBox
        studyKey={algoKey(id)}
        title={`Personal notes · ${meta.name}`}
        placeholder={`Edge cases, invariant trick, or complexity notes for ${meta.name}…`}
        compact
      />

      {d === undefined && <div className="mt-10 h-64 animate-pulse border-y border-line bg-mask-raised/25" />}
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
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-copper font-mono text-[11.5px] text-copper-bright">{i + 1}</span>
                    <span><Rich text={s} /></span>
                  </li>
                ))}
              </ol>
              <dl className="mt-6 grid grid-cols-2 border-y border-line sm:grid-cols-4">
                {(
                  [
                    ['Best', d.complexity.best],
                    ['Average', d.complexity.average],
                    ['Worst', d.complexity.worst],
                    ['Space', d.complexity.space],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="border-b border-line px-4 py-3 first:pl-0 sm:border-b-0">
                    <dt className="text-[12.5px] text-silk-dim">{k}</dt>
                    <dd className="tnum font-mono text-[16px] text-silk">{v ?? '—'}</dd>
                  </div>
                ))}
              </dl>
              {d.complexity.note && <p className="mt-2 text-[14px] text-silk-dim"><Rich text={d.complexity.note} /></p>}
            </section>

            {/* textbook deep-dive */}
            {deepDive && (
              <section aria-labelledby="textbook-deep-dive-h" className="space-y-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.09em] text-copper">
                    <BookOpen className="size-3.5" aria-hidden /> Textbook deep-dive · Proof, derivation &amp; trade-offs
                  </p>
                  <h2 id="textbook-deep-dive-h" className="mt-1 text-3xl font-[720] [font-stretch:84%]">
                    Why it works &amp; complete theory
                  </h2>
                </div>

                <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
                  <div className="border-t-2 border-copper pt-4">
                    <h3 className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper-bright">
                      <ShieldCheck className="size-3.5" aria-hidden /> Core invariant &amp; correctness proof
                    </h3>
                    <p className="mt-2 text-[14.5px] font-medium leading-relaxed text-silk">{deepDive.invariant}</p>
                    <p className="mt-2 text-[14px] leading-relaxed text-silk-dim">{deepDive.proofSketch}</p>
                  </div>

                  <div className="border-t border-line pt-4">
                    <h3 className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper">
                      <Cpu className="size-3.5" aria-hidden /> Complexity &amp; memory derivation
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-silk-dim">{deepDive.complexityDerivation}</p>
                    <p className="mt-2.5 border-t border-line pt-2 text-[13px] leading-relaxed text-silk-dim">
                      <strong className="text-silk">Hardware &amp; cache behavior ({cat.label}):</strong> {primer.memoryAndHardware}
                    </p>
                  </div>
                </div>

                <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
                  <div className="border-t border-line pt-4">
                    <h3 className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper">
                      <Scale className="size-3.5" aria-hidden /> Design trade-offs &amp; alternatives (Skiena)
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-silk-dim">{deepDive.tradeoffs}</p>
                  </div>

                  <div className="border-t border-line pt-4">
                    <h3 className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper">
                      <Sparkles className="size-3.5" aria-hidden /> Classic interview &amp; contest twists
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-[14px] text-silk-dim">
                      {deepDive.variations.map((v, i) => (
                        <li key={i} className="flex gap-2">
                          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-copper" />
                          <span>{v}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <details className="border-t border-line px-0 py-3 text-[13.5px]">
                  <summary className="cursor-pointer font-mono text-[11.5px] uppercase tracking-[0.07em] text-copper hover:text-copper-bright">
                    Family foundation · {cat.label} mental model &amp; proof toolkit
                  </summary>
                  <div className="mt-2.5 space-y-2 text-silk-dim">
                    <p><strong className="text-silk">Mental model:</strong> {primer.mentalModel}</p>
                    <p><strong className="text-silk">Primary proof tool:</strong> {primer.coreProofTool}</p>
                  </div>
                </details>
              </section>
            )}

            {/* code */}
            <section>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-3xl font-[720] [font-stretch:84%]">In your language</h2>
                <div role="tablist" aria-label="Language" className="flex flex-wrap gap-1">
                  {ALGO_LANGS.map((l) => (
                    <button
                      key={l.id}
                      role="tab"
                      type="button"
                      aria-selected={lang === l.id}
                      onClick={() => pick(l.id)}
                      className={cn(
                        'border-b-2 px-2.5 py-1 text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                        lang === l.id ? 'border-copper text-copper-bright' : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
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
              <ul className="mt-4 grid gap-0 border-y border-line md:grid-cols-2 md:gap-x-10">
                {d.pitfalls.map((p, i) => (
                  <li key={i} className="border-b border-line py-4 text-[15.5px] last:border-0 md:last:border-b md:[&:nth-last-child(2)]:border-0">
                    <Rich text={p} />
                  </li>
                ))}
              </ul>
            </section>

            {/* active recall checkpoint */}
            {deepDive && deepDive.recall.length > 0 && (
              <section aria-label="Active recall checkpoint">
                <RecallCheckpoint
                  key={id}
                  studyKey={algoKey(id)}
                  heading={`Active recall check · ${meta.name}`}
                  cards={deepDive.recall}
                />
              </section>
            )}
          </div>

          {/* side: learn + textbook chapters + practice */}
          <aside className="min-w-0 space-y-10 xl:sticky xl:top-24 xl:self-start">
            {deepDive && deepDive.chapters.length > 0 && (
              <section className="border-t-2 border-copper/70 pt-4">
                <h2 className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.08em] text-copper">
                  <BookOpen className="size-3.5" aria-hidden /> Exact chapters in your 5 books
                </h2>
                <ul className="mt-3 divide-y divide-line">
                  {deepDive.chapters.map((ref) => {
                    const book = BOOK_BY_CODE.get(ref.book)
                    return (
                      <li key={`${ref.book}-${ref.chapter}`} className="py-2.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-mono text-[12px] font-semibold text-copper-bright">{book?.short ?? ref.book}</span>
                          <span className="tnum font-mono text-[11px] text-silk">{ref.chapter}</span>
                        </div>
                        <p className="mt-1 text-[13px] leading-snug text-silk-dim">{ref.focus}</p>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}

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
                <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                  {d.related.map((r) => (
                    <li key={r}>
                      <Link to={`/dsa/algorithms/${r}`} className="border-b-2 border-transparent pb-0.5 text-[14px] text-silk transition-colors hover:border-copper hover:text-copper-bright">
                        {byId.get(r)?.name ?? r}
                      </Link>
                    </li>
                  ))}
                </ul>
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
