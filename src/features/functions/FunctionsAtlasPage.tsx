import Fuse from 'fuse.js'
import { ArrowLeft, ArrowLeftRight, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight, Link2, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/ui/page'
import { languageCatalog, type LanguageMeta } from '@/content'
import { functionCatalog, functionSearchIndex } from '@/content/functions-catalog'
import { loadLanguageFunctions, useLanguageFunctions } from '@/content/functions-loader'
import {
  FUNCTION_CATEGORIES,
  type FunctionCategory,
  type FunctionSearchEntry,
  type LanguageFunction,
} from '@/content/functions-types'
import type { LanguageFamily } from '@/content/schema'
import { DatumRule, LithoFiducial, WaferCornerWatermark } from '@/features/igloo/SiliconDecor'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import NotFound from '@/features/pages/NotFound'
import { AnnotatedCodeExample } from './AnnotatedCodeExample'
import { FunctionLedger } from './FunctionLedger'

const FAMILIES: { id: LanguageFamily; label: string }[] = [
  { id: 'systems', label: 'Systems' },
  { id: 'web', label: 'Web' },
  { id: 'scripting', label: 'Scripting' },
  { id: 'jvm', label: 'JVM' },
  { id: 'dotnet', label: '.NET' },
  { id: 'functional', label: 'Functional' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'data', label: 'Data' },
  { id: 'query', label: 'Query' },
  { id: 'scientific', label: 'Scientific' },
  { id: 'shell', label: 'Shell' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'legacy', label: 'Legacy' },
  { id: 'logic', label: 'Logic' },
  { id: 'blockchain', label: 'Smart contracts' },
  { id: 'esoteric', label: 'Esoteric' },
]

const STARTER_QUERIES = [
  'remove whitespace',
  'capitalize',
  'split string',
  'read input',
  'sort',
  'filter',
  'read file',
  'parse json',
]

export default function FunctionsAtlasPage() {
  const { langId } = useParams()
  if (langId) return <LanguageFunctionDetailView langId={langId} />
  return <FunctionsAtlasHub />
}

function LanguageFunctionDetailView({ langId }: { langId: string }) {
  const navigate = useNavigate()
  const reference = useLanguageFunctions(langId)

  if (reference === undefined) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-14 md:px-8" aria-busy="true">
        <div className="h-36 animate-pulse border-y border-line bg-mask-raised/40" />
        <div className="mt-8 h-96 animate-pulse border-b border-line bg-mask-sunken/40" />
      </div>
    )
  }

  if (!reference) return <NotFound what="language function reference" />

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <header className="relative pt-10 pb-6 md:pt-12">
        <WaferCornerWatermark className="pointer-events-none absolute right-0 top-6 hidden h-24 w-44 opacity-50 lg:block" />
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <LithoFiducial code={`FN-ATLAS // ${reference.langId.toUpperCase()}`} />
          <span aria-hidden className="font-mono text-[11px] text-line-strong">/</span>
          <Link
            to="/functions"
            className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim transition-colors hover:text-copper-bright"
          >
            <ArrowLeft className="size-3" aria-hidden />
            <span>All 56 languages</span>
          </Link>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6 pb-6">
          <div className="max-w-[66ch]">
            <h1 className="text-[clamp(2.3rem,5.5vw,4rem)] font-[780] leading-[0.96] tracking-[-0.03em] [font-stretch:78%]">
              {reference.langName} functions
            </h1>
            <p className="mt-3 max-w-[60ch] text-[17.5px] leading-relaxed text-silk-dim">
              Plain-English explanations and commented runnable examples distilled from {reference.officialDocsName}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 border-b border-line-strong py-1.5 font-mono text-[12px] text-silk-dim">
              <span className="uppercase tracking-[0.08em]">Jump:</span>
              <select
                aria-label="Switch programming language"
                value={reference.langId}
                onChange={(e) => navigate(`/functions/${e.target.value}`)}
                className="min-h-[36px] bg-transparent pr-2 font-mono text-[13px] text-silk focus:outline-none"
              >
                {functionCatalog.map((item) => (
                  <option key={item.langId} value={item.langId} className="bg-mask text-silk">
                    {item.langName} ({item.functionCount})
                  </option>
                ))}
              </select>
            </label>

            <Link
              to={`/languages/${reference.langId}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 border-b border-copper px-1 font-mono text-[12.5px] text-copper transition-colors hover:text-copper-bright"
            >
              <BookOpen className="size-3.5" aria-hidden />
              <span>Full {reference.langName} curriculum</span>
            </Link>
          </div>
        </div>
        <DatumRule accentWidth="34%" />
      </header>

      <FunctionLedger reference={reference} />
    </div>
  )
}

function FunctionsAtlasHub() {
  const [searchParams, setSearchParams] = useSearchParams()
  const validLangIds = useMemo(() => new Set(functionCatalog.map((c) => c.langId)), [])
  const validCats = useMemo(() => new Set(FUNCTION_CATEGORIES.map((c) => c.id)), [])

  const initCompare = searchParams.get('compare')?.split(',').map((s) => s.trim().toLowerCase()) ?? []
  const initCatParam = searchParams.get('cat')?.trim().toLowerCase() ?? ''
  const initLangParam = searchParams.get('lang')?.trim().toLowerCase() ?? ''

  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const [selectedLang, setSelectedLang] = useState<string>(() =>
    validLangIds.has(initLangParam) ? initLangParam : 'all',
  )
  const [selectedCategory, setSelectedCategory] = useState<'all' | FunctionCategory>(() =>
    !initCompare.length && validCats.has(initCatParam as FunctionCategory)
      ? (initCatParam as FunctionCategory)
      : 'all',
  )
  const [expandedKey, setExpandedKey] = useState<string | null>(null)
  const [previewFn, setPreviewFn] = useState<LanguageFunction | null>(null)
  const [previewLoading, setPreviewLoading] = useState(false)

  // Side-by-side comparator state (supports ?compare=python,rust&cat=strings)
  const [compareOpen, setCompareOpen] = useState(() => initCompare.length === 2)
  const [leftLang, setLeftLang] = useState(() => (validLangIds.has(initCompare[0] ?? '') ? initCompare[0] : 'python'))
  const [rightLang, setRightLang] = useState(() =>
    validLangIds.has(initCompare[1] ?? '') ? initCompare[1] : 'javascript',
  )
  const [compareCat, setCompareCat] = useState<FunctionCategory>(() =>
    validCats.has(initCatParam as FunctionCategory) ? (initCatParam as FunctionCategory) : 'strings',
  )

  useEffect(() => {
    const next = new URLSearchParams()
    if (query.trim()) next.set('q', query.trim())
    if (selectedLang !== 'all') next.set('lang', selectedLang)
    if (compareOpen) {
      next.set('compare', `${leftLang},${rightLang}`)
      next.set('cat', compareCat)
    } else if (selectedCategory !== 'all') {
      next.set('cat', selectedCategory)
    }
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true })
    }
  }, [compareCat, compareOpen, leftLang, query, rightLang, searchParams, selectedCategory, selectedLang, setSearchParams])

  const done = useProgress((s) => s.done)

  const fuse = useMemo(
    () =>
      new Fuse(functionSearchIndex, {
        keys: [
          { name: 'name', weight: 2.5 },
          { name: 'keywords', weight: 2.0 },
          { name: 'summary', weight: 1.4 },
          { name: 'langName', weight: 1.2 },
          { name: 'signature', weight: 0.8 },
        ],
        threshold: 0.34,
        ignoreLocation: true,
      }),
    [],
  )

  const searchResults = useMemo(() => {
    const q = query.trim()
    let pool: FunctionSearchEntry[]
    if (q) {
      pool = fuse.search(q).map((r) => r.item)
    } else if (selectedLang !== 'all' || selectedCategory !== 'all') {
      pool = functionSearchIndex
    } else {
      return []
    }
    return pool
      .filter((item) => (selectedLang === 'all' || item.langId === selectedLang))
      .filter((item) => (selectedCategory === 'all' || item.category === selectedCategory))
      .slice(0, 40)
  }, [fuse, query, selectedCategory, selectedLang])

  const togglePreview = async (item: FunctionSearchEntry) => {
    const key = `${item.langId}:${item.id}`
    if (expandedKey === key) {
      setExpandedKey(null)
      setPreviewFn(null)
      return
    }
    setExpandedKey(key)
    setPreviewFn(null)
    setPreviewLoading(true)
    try {
      const ref = await loadLanguageFunctions(item.langId)
      const found = ref?.functions.find((f) => f.id === item.id) ?? null
      setPreviewFn(found)
    } finally {
      setPreviewLoading(false)
    }
  }

  const catalogByLang = useMemo(() => new Map(functionCatalog.map((c) => [c.langId, c])), [])
  const familyGroups = useMemo(() => {
    const byFamily = new Map<LanguageFamily, LanguageMeta[]>()
    for (const meta of languageCatalog) {
      if (!catalogByLang.has(meta.id)) continue
      const list = byFamily.get(meta.family) ?? []
      list.push(meta)
      byFamily.set(meta.family, list)
    }
    return FAMILIES.map((f) => ({
      ...f,
      items: (byFamily.get(f.id) ?? []).sort((a, b) => a.name.localeCompare(b.name)),
    })).filter((g) => g.items.length > 0)
  }, [catalogByLang])

  const totalUnderstood = useMemo(
    () => Object.keys(done).filter((k) => k.startsWith('fn:')).length,
    [done],
  )

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <PageHeader
        code="DIE-FN // OFFICIAL DOCS"
        title="Function Atlas"
        lede={`${functionSearchIndex.length} essential functions across all ${functionCatalog.length} programming languages — distilled from official documentation into plain-English explanations and line-by-line commented examples.`}
        aside={
          <div className="text-left sm:text-right">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">Understood</div>
            <div className="tnum font-mono text-[24px] font-semibold text-silk">
              {totalUnderstood}
              <span className="text-silk-dim"> / {functionSearchIndex.length}</span>
            </div>
          </div>
        }
      />

      {/* Cross-language "How do I...?" instant search */}
      <section aria-labelledby="cross-search-h" className="mb-14">
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3">
          <h2 id="cross-search-h" className="font-mono text-[12px] uppercase tracking-[0.12em] text-copper">
            Search across all {functionCatalog.length} languages by goal or function name
          </h2>
          <button
            type="button"
            onClick={() => setCompareOpen((v) => !v)}
            aria-expanded={compareOpen}
            className={cn(
              'inline-flex min-h-[38px] items-center gap-2 border-b font-mono text-[12.5px] transition-colors',
              compareOpen
                ? 'border-copper text-copper-bright'
                : 'border-line-strong text-silk-dim hover:border-copper hover:text-copper-bright',
            )}
          >
            <ArrowLeftRight className="size-3.5" aria-hidden />
            <span>{compareOpen ? 'Hide side-by-side comparator' : 'Compare two languages side by side'}</span>
          </button>
        </div>

        <div className="grid gap-4 border-y border-line py-4 md:grid-cols-[minmax(0,1fr)_200px_200px]">
          <label className="relative block">
            <span className="sr-only">Search functions across all languages</span>
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-silk-dim"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try "remove whitespace", "capitalize", "strip", "split", "map"...'
              className="min-h-[44px] w-full rounded-none border-x-0 border-t-0 border-b border-line-strong bg-transparent py-2 pl-9 pr-3 text-[16px] placeholder:text-silk-dim/70 focus:border-copper focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="sr-only">Filter by language</span>
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              className="min-h-[44px] w-full border-b border-line-strong bg-transparent py-2 font-mono text-[13px] text-silk focus:border-copper focus:outline-none"
            >
              <option value="all" className="bg-mask text-silk">
                All {functionCatalog.length} languages
              </option>
              {functionCatalog.map((c) => (
                <option key={c.langId} value={c.langId} className="bg-mask text-silk">
                  {c.langName} ({c.functionCount})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="sr-only">Filter by category</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as 'all' | FunctionCategory)}
              className="min-h-[44px] w-full border-b border-line-strong bg-transparent py-2 font-mono text-[13px] text-silk focus:border-copper focus:outline-none"
            >
              <option value="all" className="bg-mask text-silk">
                All categories
              </option>
              {FUNCTION_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-mask text-silk">
                  {cat.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Starter intent chips */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px]">
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim">Quick lookups:</span>
          {STARTER_QUERIES.map((sq) => (
            <button
              key={sq}
              type="button"
              onClick={() => setQuery(sq)}
              className={cn(
                'min-h-[32px] border-b transition-colors',
                query.toLowerCase() === sq
                  ? 'border-copper text-copper-bright'
                  : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
              )}
            >
              {sq}
            </button>
          ))}
          {(query || selectedLang !== 'all' || selectedCategory !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setSelectedLang('all')
                setSelectedCategory('all')
                setExpandedKey(null)
              }}
              className="ml-auto font-mono text-[12px] text-copper hover:text-copper-bright hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        {/* Live search results */}
        {(query.trim() || selectedLang !== 'all' || selectedCategory !== 'all') && (
          <div className="mt-6" aria-live="polite">
            <div className="mb-2 font-mono text-[12px] text-silk-dim">
              {searchResults.length === 0
                ? `No functions matched "${query.trim()}". Try broader words like "trim", "print", or "sort".`
                : `Showing ${searchResults.length} matching function${searchResults.length === 1 ? '' : 's'} — click any row to preview its commented example.`}
            </div>
            <ul className="border-t border-line">
              {searchResults.map((item) => {
                const key = `${item.langId}:${item.id}`
                const isOpen = expandedKey === key
                return (
                  <li key={key} className="border-b border-line">
                    <div className="flex flex-wrap items-center gap-3 py-3">
                      <button
                        type="button"
                        onClick={() => void togglePreview(item)}
                        aria-expanded={isOpen}
                        className="group flex min-h-[40px] min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper"
                      >
                        {isOpen ? (
                          <ChevronDown className="size-4 shrink-0 text-copper" aria-hidden />
                        ) : (
                          <ChevronRight className="size-4 shrink-0 text-silk-dim group-hover:text-copper" aria-hidden />
                        )}
                        <span className="shrink-0 font-mono text-[11.5px] uppercase tracking-[0.08em] text-tin-hi">
                          {item.langName}
                        </span>
                        <span className="shrink-0 font-mono text-[15px] font-semibold text-silk group-hover:text-copper-bright">
                          {item.name}
                        </span>
                        <span className="hidden truncate font-mono text-[12.5px] text-silk-dim md:inline">
                          {item.signature}
                        </span>
                        <span className="hidden truncate text-[14px] text-silk-dim lg:inline">
                          — {item.summary}
                        </span>
                      </button>

                      <Link
                        to={`/functions/${item.langId}#fn-${item.id}`}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1 font-mono text-[12px] text-copper hover:text-copper-bright hover:underline"
                      >
                        <span>Full page</span>
                        <ArrowUpRight className="size-3.5" aria-hidden />
                      </Link>
                    </div>

                    {isOpen && (
                      <div className="pb-5 pl-7">
                        <p className="mb-3 max-w-[64ch] text-[15.5px] text-silk">{item.summary}</p>
                        {previewLoading ? (
                          <div className="h-36 animate-pulse border-y border-line bg-mask-sunken/50" />
                        ) : previewFn ? (
                          <div className="space-y-3">
                            <AnnotatedCodeExample
                              lang={previewFn.example.lang || item.langId}
                              code={previewFn.example.code}
                              output={previewFn.example.output}
                              caption={previewFn.example.caption}
                            />
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px]">
                              <span>
                                <strong className="font-mono text-[11px] uppercase tracking-[0.1em] text-tin-hi">
                                  Returns:{' '}
                                </strong>
                                <span className="text-silk">{previewFn.returns}</span>
                              </span>
                              <a
                                href={previewFn.docUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-[12px] text-copper hover:text-copper-bright hover:underline"
                              >
                                <span>Official docs</span>
                                <ArrowUpRight className="size-3" aria-hidden />
                              </a>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </section>

      {/* Optional Side-by-Side Two-Language Comparator */}
      {compareOpen && (
        <SideBySideComparator
          leftLang={leftLang}
          rightLang={rightLang}
          category={compareCat}
          onLeftChange={setLeftLang}
          onRightChange={setRightLang}
          onCategoryChange={setCompareCat}
        />
      )}

      {/* 56-Language Directory grouped by family */}
      <section aria-labelledby="all-langs-fn-h">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
          <h2
            id="all-langs-fn-h"
            className="font-display text-[28px] font-[750] tracking-[-0.02em] [font-stretch:82%]"
          >
            Browse by language ({functionCatalog.length})
          </h2>
          <span className="font-mono text-[12px] text-silk-dim">
            Select any language for its categorized function ledger & guided walkthrough
          </span>
        </div>

        <div className="space-y-12">
          {familyGroups.map((group) => (
            <div key={group.id}>
              <header className="mb-2 flex items-baseline justify-between border-b-2 border-copper pb-2">
                <h3 className="font-display text-[22px] font-[740] tracking-[-0.015em] [font-stretch:84%]">
                  {group.label}
                </h3>
                <LithoFiducial code={`FAM-${group.id.slice(0, 3).toUpperCase()}`} />
              </header>
              <ul className="grid grid-cols-1 md:grid-cols-2 md:gap-x-10 xl:grid-cols-3">
                {group.items.map((lang) => {
                  const meta = catalogByLang.get(lang.id)
                  if (!meta) return null
                  const prefix = `fn:${lang.id}:`
                  const learned = Object.keys(done).filter((k) => k.startsWith(prefix)).length
                  return (
                    <li key={lang.id} className="border-b border-line">
                      <Link
                        to={`/functions/${lang.id}`}
                        className="signal-row group flex min-h-[56px] items-center justify-between gap-4 py-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2.5">
                            <span className="font-display text-[19px] font-[720] [font-stretch:84%] group-hover:text-copper-bright">
                              {meta.langName}
                            </span>
                            <span className="tnum font-mono text-[12px] text-silk-dim">
                              {meta.functionCount} functions
                            </span>
                          </div>
                          <div className="truncate font-mono text-[11.5px] text-silk-dim/85">
                            {meta.officialDocsName}
                          </div>
                        </div>
                        <div className="shrink-0 text-right font-mono text-[12px]">
                          {learned > 0 ? (
                            <span className="tnum text-ok">
                              {learned}/{meta.functionCount}
                            </span>
                          ) : (
                            <span className="text-copper group-hover:text-copper-bright">Open →</span>
                          )}
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function SideBySideComparator({
  leftLang,
  rightLang,
  category,
  onLeftChange,
  onRightChange,
  onCategoryChange,
}: {
  leftLang: string
  rightLang: string
  category: FunctionCategory
  onLeftChange: (v: string) => void
  onRightChange: (v: string) => void
  onCategoryChange: (v: FunctionCategory) => void
}) {
  const leftRef = useLanguageFunctions(leftLang)
  const rightRef = useLanguageFunctions(rightLang)
  const [copiedCompare, setCopiedCompare] = useState(false)

  const copyCompareUrl = () => {
    const origin =
      typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
        ? window.location.origin
        : 'https://tracewise.cv'
    const url = `${origin}/functions?compare=${encodeURIComponent(leftLang)},${encodeURIComponent(rightLang)}&cat=${encodeURIComponent(category)}`
    navigator.clipboard?.writeText(url)
    setCopiedCompare(true)
    window.setTimeout(() => setCopiedCompare(false), 1800)
  }

  useEffect(() => {
    void loadLanguageFunctions(leftLang)
    void loadLanguageFunctions(rightLang)
  }, [leftLang, rightLang])

  const leftItems = useMemo(
    () => (leftRef?.functions.filter((f) => f.category === category) ?? []).slice(0, 4),
    [leftRef, category],
  )
  const rightItems = useMemo(
    () => (rightRef?.functions.filter((f) => f.category === category) ?? []).slice(0, 4),
    [rightRef, category],
  )

  return (
    <section aria-label="Side-by-side language comparator" className="mb-14 border-y border-line py-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <LithoFiducial code="DIFF // SIDE-BY-SIDE" className="mb-1.5" />
          <h3 className="font-display text-[22px] font-[740] [font-stretch:84%]">
            Compare how two languages handle the same task
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[13px]">
          <select
            aria-label="Left language"
            value={leftLang}
            onChange={(e) => onLeftChange(e.target.value)}
            className="min-h-[40px] border-b border-copper bg-transparent pr-2 text-silk focus:outline-none"
          >
            {functionCatalog.map((c) => (
              <option key={c.langId} value={c.langId} className="bg-mask text-silk">
                {c.langName}
              </option>
            ))}
          </select>
          <span className="text-silk-dim">vs</span>
          <select
            aria-label="Right language"
            value={rightLang}
            onChange={(e) => onRightChange(e.target.value)}
            className="min-h-[40px] border-b border-copper bg-transparent pr-2 text-silk focus:outline-none"
          >
            {functionCatalog.map((c) => (
              <option key={c.langId} value={c.langId} className="bg-mask text-silk">
                {c.langName}
              </option>
            ))}
          </select>
          <select
            aria-label="Category to compare"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value as FunctionCategory)}
            className="min-h-[40px] border-b border-line-strong bg-transparent pr-2 text-silk-dim focus:border-copper focus:outline-none"
          >
            {FUNCTION_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id} className="bg-mask text-silk">
                {c.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={copyCompareUrl}
            className="inline-flex min-h-[40px] items-center gap-1.5 border-b border-line-strong px-1 font-mono text-[12px] text-silk-dim transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper"
          >
            {copiedCompare ? <Check className="size-3.5 text-ok" aria-hidden /> : <Link2 className="size-3.5" aria-hidden />}
            <span className={copiedCompare ? 'text-ok' : undefined}>
              {copiedCompare ? 'Link copied' : 'Share comparison'}
            </span>
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {[
          { ref: leftRef, items: leftItems, langId: leftLang },
          { ref: rightRef, items: rightItems, langId: rightLang },
        ].map(({ ref, items, langId }) => (
          <div key={langId} className="min-w-0 space-y-5">
            <div className="flex items-baseline justify-between border-b border-copper pb-2">
              <span className="font-display text-[20px] font-[740] [font-stretch:84%]">
                {ref?.langName ?? langId}
              </span>
              <Link
                to={`/functions/${langId}`}
                className="font-mono text-[12px] text-copper hover:text-copper-bright hover:underline"
              >
                All functions →
              </Link>
            </div>
            {ref === undefined ? (
              <div className="h-44 animate-pulse border-y border-line bg-mask-sunken/40" />
            ) : items.length === 0 ? (
              <p className="py-4 text-[14.5px] text-silk-dim">
                No entries in this category for {ref?.langName ?? langId}. Try another category above.
              </p>
            ) : (
              items.map((fn) => (
                <div key={fn.id} className="space-y-2 border-b border-line pb-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <Link
                      to={`/functions/${langId}#fn-${fn.id}`}
                      className="font-mono text-[16px] font-semibold text-silk hover:text-copper-bright"
                    >
                      {fn.name}
                    </Link>
                    <code className="truncate font-mono text-[12px] text-copper-bright">{fn.signature}</code>
                  </div>
                  <p className="text-[14.5px] text-silk-dim">{fn.summary}</p>
                  <AnnotatedCodeExample
                    lang={fn.example.lang || ref?.shikiLang || langId}
                    code={fn.example.code}
                    output={fn.example.output}
                  />
                </div>
              ))
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
