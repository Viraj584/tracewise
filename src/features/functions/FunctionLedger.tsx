import { AlertTriangle, ArrowUpRight, Check, CheckCircle2, Circle, Compass, Link2, Search, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  FUNCTION_CATEGORIES,
  type FunctionCategory,
  type FunctionLevel,
  type LanguageFunction,
  type LanguageFunctionReference,
} from '@/content/functions-types'
import { DatumRule, LithoFiducial } from '@/features/igloo/SiliconDecor'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { AnnotatedCodeExample } from './AnnotatedCodeExample'

const LEVELS: { id: 'all' | FunctionLevel; label: string }[] = [
  { id: 'all', label: 'All levels' },
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
]

const functionProgressKey = (langId: string, fnId: string) => `fn:${langId}:${fnId}`

export function FunctionLedger({ reference }: { reference: LanguageFunctionReference }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | FunctionCategory>('all')
  const [moduleFilter, setModuleFilter] = useState<string>('all')
  const [level, setLevel] = useState<'all' | FunctionLevel>('all')
  const [onlyUnlearned, setOnlyUnlearned] = useState(false)
  const [visibleLimit, setVisibleLimit] = useState(60)
  const [flashId, setFlashId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copyShareLink = useCallback(
    (fnId: string) => {
      const origin =
        typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
          ? window.location.origin
          : 'https://tracewise.cv'
      const url = `${origin}/functions/${reference.langId}#fn-${fnId}`
      navigator.clipboard?.writeText(url)
      setCopiedId(fnId)
      window.setTimeout(() => setCopiedId((cur) => (cur === fnId ? null : cur)), 1800)
    },
    [reference.langId],
  )

  const done = useProgress((s) => s.done)
  const toggle = useProgress((s) => s.toggle)

  const byId = useMemo(() => new Map(reference.functions.map((fn) => [fn.id, fn])), [reference.functions])

  const understoodCount = useMemo(
    () => reference.functions.filter((fn) => functionProgressKey(reference.langId, fn.id) in done).length,
    [done, reference.functions, reference.langId],
  )
  const progressPct = reference.functions.length ? Math.round((understoodCount / reference.functions.length) * 100) : 0

  const categoryCounts = useMemo(() => {
    const counts = new Map<FunctionCategory, number>()
    for (const fn of reference.functions) {
      counts.set(fn.category, (counts.get(fn.category) ?? 0) + 1)
    }
    return FUNCTION_CATEGORIES.map((cat) => ({ ...cat, count: counts.get(cat.id) ?? 0 })).filter((c) => c.count > 0)
  }, [reference.functions])

  const moduleCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const fn of reference.functions) {
      if (!fn.module) continue
      counts.set(fn.module, (counts.get(fn.module) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  }, [reference.functions])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return reference.functions.filter((fn) => {
      if (category !== 'all' && fn.category !== category) return false
      if (moduleFilter !== 'all' && (fn.module ?? '') !== moduleFilter) return false
      if (level !== 'all' && fn.level !== level) return false
      if (onlyUnlearned && functionProgressKey(reference.langId, fn.id) in done) return false
      if (!q) return true
      const paramText = (fn.params ?? [])
        .map((p) => `${p.name} ${p.type ?? ''} ${p.default ?? ''} ${p.description}`)
        .join(' ')
      const haystack = [
        fn.name,
        fn.signature,
        fn.module ?? '',
        fn.summary,
        fn.returns,
        fn.gotcha ?? '',
        paramText,
        ...(fn.keywords ?? []),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [category, done, level, moduleFilter, onlyUnlearned, query, reference.functions, reference.langId])

  const hasActiveFilter = Boolean(query.trim()) || category !== 'all' || moduleFilter !== 'all' || level !== 'all' || onlyUnlearned
  const shownList = useMemo(
    () => (hasActiveFilter ? filtered : filtered.slice(0, visibleLimit)),
    [filtered, hasActiveFilter, visibleLimit],
  )

  const grouped = useMemo(() => {
    const map = new Map<FunctionCategory, LanguageFunction[]>()
    for (const fn of shownList) {
      const list = map.get(fn.category) ?? []
      list.push(fn)
      map.set(fn.category, list)
    }
    return FUNCTION_CATEGORIES.map((cat) => ({ ...cat, items: map.get(cat.id) ?? [] })).filter((g) => g.items.length > 0)
  }, [shownList])

  const jumpToFunction = useCallback((fnId: string) => {
    setQuery('')
    setCategory('all')
    setModuleFilter('all')
    setLevel('all')
    setOnlyUnlearned(false)
    setVisibleLimit(reference.functions.length)
    requestAnimationFrame(() => {
      const el = document.getElementById(`fn-${fnId}`)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        setFlashId(fnId)
        window.setTimeout(() => setFlashId((cur) => (cur === fnId ? null : cur)), 1800)
      }
    })
  }, [reference.functions.length])

  // Support #fn-<id> deep-link landing on initial mount
  useEffect(() => {
    const hash = window.location.hash
    if (!hash.startsWith('#fn-')) return
    const targetId = decodeURIComponent(hash.slice(4))
    if (!byId.has(targetId)) return
    const timer = window.setTimeout(() => jumpToFunction(targetId), 120)
    return () => window.clearTimeout(timer)
  }, [byId, jumpToFunction])

  return (
    <div className="space-y-10">
      {/* Official docs orientation datum band */}
      <section aria-label="Function reference overview" className="relative border-y border-line py-5">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-[66ch] space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <LithoFiducial code={`FN-REF // ${reference.langId.toUpperCase()}`} />
              <span className="tnum font-mono text-[12px] text-silk-dim">
                {reference.functions.length} essential functions
              </span>
              <span aria-hidden className="text-line-strong">·</span>
              <a
                href={reference.officialDocsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[12px] text-copper transition-colors hover:text-copper-bright hover:underline"
              >
                <span>{reference.officialDocsName}</span>
                <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </div>
            <p className="text-[16px] leading-relaxed text-silk-dim">{reference.beginnerNote}</p>
          </div>

          <div className="min-w-[180px] text-left sm:text-right">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">Mastery tally</div>
            <div className="tnum mt-0.5 font-mono text-[22px] font-semibold text-silk">
              {understoodCount}
              <span className="text-silk-dim"> / {reference.functions.length}</span>
            </div>
            <div className="mt-1.5 h-[2px] w-full bg-line">
              <div
                className="h-full bg-copper transition-[width] duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Beginner walkthrough spotlight (e.g., CS50-style input -> strip -> capitalize -> print) */}
      {reference.walkthrough && (
        <section
          aria-labelledby="fn-walkthrough-heading"
          className="relative border-b border-line pb-8"
        >
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-copper">
                <Sparkles className="size-3.5" aria-hidden />
                <span>Start here · Guided walkthrough</span>
              </div>
              <h2
                id="fn-walkthrough-heading"
                className="font-display text-[26px] font-[740] leading-tight tracking-[-0.02em] [font-stretch:84%]"
              >
                {reference.walkthrough.title}
              </h2>
              <p className="max-w-[54ch] text-[15.5px] leading-relaxed text-silk-dim">
                {reference.walkthrough.subtitle}
              </p>

              {reference.walkthrough.fnIds.length > 0 && (
                <div className="pt-2">
                  <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim">
                    Functions used in this example (click to inspect):
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-2.5">
                    {reference.walkthrough.fnIds.map((id, i) => {
                      const target = byId.get(id)
                      if (!target) return null
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => jumpToFunction(id)}
                          className="group inline-flex min-h-[36px] items-center gap-2 border-b border-transparent py-1 font-mono text-[13.5px] text-copper transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper"
                        >
                          <span className="tnum text-[11px] text-silk-dim">0{i + 1}</span>
                          <span>{target.name}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <AnnotatedCodeExample
              lang={reference.shikiLang}
              code={reference.walkthrough.code}
              output={reference.walkthrough.output}
              caption="Read the comments line by line, then click any function on the left to see its full reference."
            />
          </div>
        </section>
      )}

      {/* Main two-column filter rail + open hairline function ledger */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[232px_minmax(0,1fr)]">
        <aside aria-label="Filter functions" className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <label className="relative mb-5 block">
            <span className="sr-only">Search {reference.langName} functions</span>
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-silk-dim"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search fn, param (e.g. "sep", "split")`}
              className="min-h-[44px] w-full rounded-none border-x-0 border-t-0 border-b border-line bg-transparent py-2 pl-9 pr-2 text-[15px] placeholder:text-silk-dim/70 focus:border-copper focus:outline-none"
            />
          </label>

          {/* Category rail */}
          <div className="mb-6">
            <div className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-silk-dim">Categories</div>
            <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:block lg:overflow-visible lg:px-0">
              <li className="shrink-0">
                <button
                  type="button"
                  onClick={() => setCategory('all')}
                  aria-pressed={category === 'all'}
                  className={cn(
                    'flex min-h-[38px] w-full items-center justify-between gap-3 whitespace-nowrap border-b-2 px-1 py-1.5 text-left text-[14.5px] transition-colors lg:border-b-0 lg:border-l-2 lg:pl-3',
                    category === 'all'
                      ? 'border-copper text-silk'
                      : 'border-transparent text-silk-dim hover:text-silk lg:border-line',
                  )}
                >
                  <span>All functions</span>
                  <span className="tnum font-mono text-[12px] text-silk-dim">{reference.functions.length}</span>
                </button>
              </li>
              {categoryCounts.map((cat) => (
                <li key={cat.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    aria-pressed={category === cat.id}
                    className={cn(
                      'flex min-h-[38px] w-full items-center justify-between gap-3 whitespace-nowrap border-b-2 px-1 py-1.5 text-left text-[14.5px] transition-colors lg:border-b-0 lg:border-l-2 lg:pl-3',
                      category === cat.id
                        ? 'border-copper text-silk'
                        : 'border-transparent text-silk-dim hover:text-silk lg:border-line',
                    )}
                  >
                    <span>{cat.label}</span>
                    <span className="tnum font-mono text-[12px] text-silk-dim">{cat.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Module / Header filter (for rich stdlib docs) */}
          {moduleCounts.length > 1 && (
            <div className="mb-5 border-t border-line pt-4">
              <div className="mb-2 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-silk-dim">
                <span>Modules & headers</span>
                {moduleFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setModuleFilter('all')}
                    className="text-copper hover:text-copper-bright"
                  >
                    All
                  </button>
                )}
              </div>
              <div className="flex max-h-56 flex-wrap gap-x-3 gap-y-1 overflow-y-auto pr-1">
                {moduleCounts.map((mod) => (
                  <button
                    key={mod.name}
                    type="button"
                    onClick={() => setModuleFilter((cur) => (cur === mod.name ? 'all' : mod.name))}
                    aria-pressed={moduleFilter === mod.name}
                    className={cn(
                      'inline-flex min-h-[30px] items-baseline gap-1.5 border-b py-0.5 font-mono text-[12px] transition-colors',
                      moduleFilter === mod.name
                        ? 'border-copper text-copper-bright'
                        : 'border-transparent text-silk-dim hover:text-silk',
                    )}
                  >
                    <span>{mod.name}</span>
                    <span className="tnum text-[10.5px] opacity-70">{mod.count}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Level selector */}
          <div className="mb-5 border-t border-line pt-4">
            <div className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-silk-dim">Difficulty</div>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {LEVELS.map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setLevel(lv.id)}
                  aria-pressed={level === lv.id}
                  className={cn(
                    'min-h-[36px] border-b-2 py-1 font-mono text-[12px] transition-colors',
                    level === lv.id
                      ? 'border-copper text-copper-bright'
                      : 'border-transparent text-silk-dim hover:text-silk',
                  )}
                >
                  {lv.label}
                </button>
              ))}
              {!hasActiveFilter && filtered.length > shownList.length && (
                <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-5">
                  <span className="tnum font-mono text-[13px] text-silk-dim">
                    Showing {shownList.length} of {filtered.length} {reference.langName} functions
                  </span>
                  <div className="flex items-center gap-5 font-mono text-[13px]">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((n) => n + 60)}
                      className="min-h-[40px] border-b border-copper px-1 text-copper hover:text-copper-bright"
                    >
                      Load 60 more
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleLimit(filtered.length)}
                      className="min-h-[40px] border-b border-line-strong px-1 text-silk-dim hover:border-copper hover:text-silk"
                    >
                      Show all {filtered.length}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Unlearned toggle */}
          <div className="border-t border-line pt-3">
            <button
              type="button"
              onClick={() => setOnlyUnlearned((v) => !v)}
              aria-pressed={onlyUnlearned}
              className={cn(
                'inline-flex min-h-[40px] items-center gap-2 text-[14px] transition-colors',
                onlyUnlearned ? 'text-copper-bright' : 'text-silk-dim hover:text-silk',
              )}
            >
              {onlyUnlearned ? (
                <CheckCircle2 className="size-4 text-copper" aria-hidden />
              ) : (
                <Circle className="size-4" aria-hidden />
              )}
              <span>Hide understood</span>
            </button>
          </div>
        </aside>

        {/* Function entries */}
        <div className="min-w-0">
          {filtered.length === 0 ? (
            <div className="border-y border-line py-12">
              <p className="text-[17px] text-silk">No functions match the current filter.</p>
              <p className="mt-1 text-[14.5px] text-silk-dim">
                Try clearing your search or switching back to all categories and levels.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setCategory('all')
                  setModuleFilter('all')
                  setLevel('all')
                  setOnlyUnlearned(false)
                }}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 border-b border-copper font-mono text-[13px] text-copper hover:text-copper-bright"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-12">
              {grouped.map((group) => (
                <section key={group.id} aria-labelledby={`cat-${group.id}`}>
                  <header className="mb-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b-2 border-copper pb-2.5">
                    <h3
                      id={`cat-${group.id}`}
                      className="font-display text-[24px] font-[740] tracking-[-0.015em] [font-stretch:82%]"
                    >
                      {group.label}
                    </h3>
                    <p className="text-[14.5px] text-silk-dim">{group.blurb}</p>
                    <span className="tnum ml-auto font-mono text-[11.5px] uppercase tracking-[0.1em] text-silk-dim">
                      {group.items.length} {group.items.length === 1 ? 'entry' : 'entries'}
                    </span>
                  </header>

                  <div>
                    {group.items.map((fn) => {
                      const pKey = functionProgressKey(reference.langId, fn.id)
                      const isUnderstood = pKey in done
                      const isFlashing = flashId === fn.id
                      return (
                        <article
                          key={fn.id}
                          id={`fn-${fn.id}`}
                          className={cn(
                            'scroll-mt-28 border-b border-line py-7 transition-colors duration-300',
                            isFlashing && 'bg-copper-soft/40',
                          )}
                        >
                          {/* Function title + signature + official docs + understood button */}
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <h4 className="font-mono text-[20px] font-semibold tracking-[-0.01em] text-silk">
                                  {fn.name}
                                </h4>
                                {fn.module && (
                                  <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-tin-hi">
                                    {fn.module}
                                  </span>
                                )}
                                <span
                                  className={cn(
                                    'font-mono text-[11px] uppercase tracking-[0.08em]',
                                    fn.level === 'beginner'
                                      ? 'text-ok'
                                      : fn.level === 'intermediate'
                                        ? 'text-copper'
                                        : 'text-silk-dim',
                                  )}
                                >
                                  · {fn.level}
                                </span>
                              </div>
                              <div className="overflow-x-auto font-mono text-[13.5px] text-copper-bright">
                                <code>{fn.signature}</code>
                              </div>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-4">
                              <button
                                type="button"
                                onClick={() => copyShareLink(fn.id)}
                                className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-[12px] text-silk-dim transition-colors hover:text-copper-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper"
                                title={`Copy direct link to ${fn.name}`}
                              >
                                {copiedId === fn.id ? (
                                  <Check className="size-3.5 text-ok" aria-hidden />
                                ) : (
                                  <Link2 className="size-3.5" aria-hidden />
                                )}
                                <span className={copiedId === fn.id ? 'text-ok' : undefined}>
                                  {copiedId === fn.id ? 'Link copied' : 'Share'}
                                </span>
                              </button>
                              <a
                                href={fn.docUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[40px] items-center gap-1 font-mono text-[12px] text-silk-dim transition-colors hover:text-copper-bright"
                              >
                                <span>Official docs</span>
                                <ArrowUpRight className="size-3.5" aria-hidden />
                              </a>
                              <button
                                type="button"
                                onClick={() => toggle(pKey)}
                                aria-pressed={isUnderstood}
                                className={cn(
                                  'inline-flex min-h-[40px] items-center gap-1.5 border-b-2 px-1 font-mono text-[12px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper',
                                  isUnderstood
                                    ? 'border-ok text-ok'
                                    : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
                                )}
                              >
                                {isUnderstood ? (
                                  <Check className="size-3.5" aria-hidden />
                                ) : (
                                  <Circle className="size-3.5" aria-hidden />
                                )}
                                <span>{isUnderstood ? 'Understood' : 'Mark understood'}</span>
                              </button>
                            </div>
                          </div>

                          {/* Plain-English summary */}
                          <p className="mt-3 max-w-[66ch] text-[16.5px] leading-relaxed text-silk">
                            {fn.summary}
                          </p>

                          {/* Code example + Parameters / Returns / Gotcha */}
                          <div className="mt-5 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] xl:items-start">
                            <AnnotatedCodeExample
                              lang={fn.example.lang || reference.shikiLang}
                              code={fn.example.code}
                              output={fn.example.output}
                              caption={fn.example.caption}
                            />

                            <div className="space-y-4 text-[14.5px]">
                              {/* Parameters */}
                              {fn.params && fn.params.length > 0 && (
                                <div>
                                  <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">
                                    Parameters
                                  </div>
                                  <dl className="border-t border-line">
                                    {fn.params.map((param) => (
                                      <div
                                        key={param.name}
                                        className="border-b border-line py-2"
                                      >
                                        <dt className="flex flex-wrap items-baseline gap-2 font-mono text-[13px]">
                                          <span className="font-semibold text-silk">{param.name}</span>
                                          {param.type && (
                                            <span className="text-[12px] text-tin-hi">{param.type}</span>
                                          )}
                                          {param.default !== undefined && (
                                            <span className="text-[12px] text-copper">
                                              = {param.default}
                                            </span>
                                          )}
                                          {param.optional && (
                                            <span className="text-[11px] text-silk-dim">(optional)</span>
                                          )}
                                        </dt>
                                        <dd className="mt-0.5 text-silk-dim">{param.description}</dd>
                                      </div>
                                    ))}
                                  </dl>
                                </div>
                              )}

                              {/* Returns */}
                              <div className="border-l-2 border-tin pl-3">
                                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-tin-hi">
                                  Returns
                                </div>
                                <p className="mt-0.5 text-silk">{fn.returns}</p>
                              </div>

                              {/* Beginner gotcha */}
                              {fn.gotcha && (
                                <div className="border-l-2 border-copper pl-3">
                                  <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-copper">
                                    <AlertTriangle className="size-3" aria-hidden />
                                    <span>Watch out</span>
                                  </div>
                                  <p className="mt-0.5 text-silk-dim">{fn.gotcha}</p>
                                </div>
                              )}

                              {/* Related functions */}
                              {fn.related && fn.related.length > 0 && (
                                <div className="pt-1">
                                  <div className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">
                                    <Compass className="size-3" aria-hidden />
                                    <span>Pairs well with</span>
                                  </div>
                                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                                    {fn.related.map((relId) => {
                                      const rel = byId.get(relId)
                                      if (!rel) return null
                                      return (
                                        <button
                                          key={relId}
                                          type="button"
                                          onClick={() => jumpToFunction(relId)}
                                          className="min-h-[32px] font-mono text-[13px] text-copper transition-colors hover:text-copper-bright hover:underline"
                                        >
                                          {rel.name}
                                        </button>
                                      )
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </section>
              ))}
              {!hasActiveFilter && filtered.length > shownList.length && (
                <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-5">
                  <span className="tnum font-mono text-[13px] text-silk-dim">
                    Showing {shownList.length} of {filtered.length} {reference.langName} functions
                  </span>
                  <div className="flex items-center gap-5 font-mono text-[13px]">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((n) => n + 60)}
                      className="min-h-[40px] border-b border-copper px-1 text-copper hover:text-copper-bright"
                    >
                      Load 60 more
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleLimit(filtered.length)}
                      className="min-h-[40px] border-b border-line-strong px-1 text-silk-dim hover:border-copper hover:text-silk"
                    >
                      Show all {filtered.length}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          <DatumRule accentWidth="26%" className="mt-10" />
        </div>
      </div>
    </div>
  )
}
