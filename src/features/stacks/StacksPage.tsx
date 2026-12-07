import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  GitCompareArrows,
  Layers,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { SectionRule } from '@/components/ui/board'
import {
  COMPATIBILITY_RULES,
  getStackById,
  LAYER_CONCEPTS,
  STACK_BLUEPRINTS,
  STACK_CATEGORIES,
  STACK_LEARNING_STAGES,
  type CompatibilityRule,
  type CostProfile,
  type OfflineSupport,
  type StackBlueprint,
  type StackCategoryId,
  type StackDifficulty,
  type StackScale,
} from '@/content/stacks'
import { DatumRule, LithoFiducial } from '@/features/igloo/SiliconDecor'
import { PinMeter } from '@/features/pages/catalog-ui'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import { StackComparator } from './StackComparator'
import { StackDetailDrawer } from './StackDetailDrawer'
import { StackWizard } from './StackWizard'

type WorkspaceTab = 'explore' | 'wizard' | 'compare' | 'guide'

const VALID_TABS = new Set<WorkspaceTab>(['explore', 'wizard', 'compare', 'guide'])

const DEFAULT_COMPARE_IDS = [
  'nextjs-drizzle-postgres',
  'android-kotlin-compose-room',
  'go-chi-sqlc-postgres',
]

const VERDICT_META: Record<
  CompatibilityRule['verdict'],
  { label: string; badgeClass: string; borderClass: string }
> = {
  golden: {
    label: 'Golden pair',
    badgeClass: 'text-ok',
    borderClass: 'border-ok/35',
  },
  caution: {
    label: 'Use with caution',
    badgeClass: 'text-copper-bright',
    borderClass: 'border-copper/40',
  },
  'anti-pattern': {
    label: 'Broken / anti-pattern',
    badgeClass: 'text-led',
    borderClass: 'border-led/40',
  },
}

const LAB_COUNT = 7

export default function StacksPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tab') as WorkspaceTab | null
  const activeTab: WorkspaceTab = rawTab && VALID_TABS.has(rawTab) ? rawTab : 'explore'
  const selectedId = searchParams.get('stack')

  const done = useProgress((s) => s.done)
  const toggleProgress = useProgress((s) => s.toggle)

  // Explore matrix filters
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<StackCategoryId | 'all'>('all')
  const [scale, setScale] = useState<StackScale | 'all'>('all')
  const [difficulty, setDifficulty] = useState<StackDifficulty | 'all'>('all')
  const [offline, setOffline] = useState<OfflineSupport | 'all'>('all')
  const [cost, setCost] = useState<CostProfile | 'all'>('all')
  const [labsOnly, setLabsOnly] = useState(false)
  const [ruleFilter, setRuleFilter] = useState<CompatibilityRule['verdict'] | 'all'>('all')

  // Side-by-side comparison pins (up to 3)
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    DEFAULT_COMPARE_IDS.filter((id) => Boolean(getStackById(id))),
  )

  const categoryById = useMemo(
    () => Object.fromEntries(STACK_CATEGORIES.map((c) => [c.id, c])),
    [],
  )

  const selectedStack = useMemo(() => getStackById(selectedId) ?? null, [selectedId])

  const studiedCount = useMemo(
    () => STACK_BLUEPRINTS.filter((s) => Boolean(done[`stack:${s.id}`])).length,
    [done],
  )

  const setTab = (tab: WorkspaceTab) => {
    const next = new URLSearchParams(searchParams)
    if (tab === 'explore') next.delete('tab')
    else next.set('tab', tab)
    setSearchParams(next, { replace: true })
  }

  const openStack = (stack: StackBlueprint) => {
    const next = new URLSearchParams(searchParams)
    next.set('stack', stack.id)
    setSearchParams(next, { replace: false })
  }

  const closeStack = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('stack')
    setSearchParams(next, { replace: true })
  }

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id)
      if (prev.length >= 3) return prev
      return [...prev, id]
    })
  }

  const pinFromWizard = (ids: string[]) => {
    setCompareIds(ids.slice(0, 3))
    setTab('compare')
  }

  const filteredStacks = useMemo(() => {
    const q = query.trim().toLowerCase()
    return STACK_BLUEPRINTS.filter((s) => {
      if (category !== 'all' && s.category !== category) return false
      if (scale !== 'all' && !s.scale.includes(scale)) return false
      if (difficulty !== 'all' && s.difficulty !== difficulty) return false
      if (offline !== 'all' && s.offline !== offline) return false
      if (cost !== 'all' && s.cost !== cost) return false
      if (labsOnly && !s.localLabPath) return false
      if (!q) return true
      const haystack = [
        s.refCode,
        s.name,
        s.tagline,
        s.pipeline,
        s.summary,
        s.primaryLanguages.join(' '),
        s.tags.join(' '),
        s.layers.map((l) => `${l.role} ${l.tech}`).join(' '),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [query, category, scale, difficulty, offline, cost, labsOnly])

  const filteredRules = useMemo(() => {
    if (ruleFilter === 'all') return COMPATIBILITY_RULES
    return COMPATIBILITY_RULES.filter((r) => r.verdict === ruleFilter)
  }, [ruleFilter])

  const hasActiveFilters =
    Boolean(query.trim()) ||
    category !== 'all' ||
    scale !== 'all' ||
    difficulty !== 'all' ||
    offline !== 'all' ||
    cost !== 'all' ||
    labsOnly

  const resetFilters = () => {
    setQuery('')
    setCategory('all')
    setScale('all')
    setDifficulty('all')
    setOffline('all')
    setCost('all')
    setLabsOnly(false)
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-8">
      <header className="mt-8 space-y-5">
        <DatumRule />
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.1em] text-copper">
            <LithoFiducial />
            Architecture workbench · 8 target domains
          </p>
          <h1 className="mt-2 max-w-[26ch] text-[clamp(1.9rem,3.6vw,3rem)] font-[780] tracking-[-0.025em] [font-stretch:80%]">
            Tech Stack Atlas: choose, trace, and compare real architectures.
          </h1>
          <p className="mt-3 max-w-[64ch] text-[15.5px] leading-[1.6] text-silk-dim">
            A stack is how one user action becomes durable state—whether in the browser, on an Android device, or across an HTTP server, database, and reverse proxy. Explore{' '}
            {STACK_BLUEPRINTS.length} production-tested combinations across websites, web apps, Android & mobile, backend APIs, databases, DevOps servers, realtime/AI, and desktop/IoT.
          </p>
        </div>

        <dl className="grid grid-cols-5 divide-x divide-line border-y border-line py-3">
          {[
            ['Stack blueprints', STACK_BLUEPRINTS.length],
            ['Target domains', STACK_CATEGORIES.length],
            ['Runnable labs', LAB_COUNT],
            ['Compatibility rules', COMPATIBILITY_RULES.length],
          ].map(([label, value]) => (
            <div key={label} className="px-1.5 first:pl-0 sm:px-4">
              <dt className="text-xs text-silk-dim [overflow-wrap:anywhere]">{label}</dt>
              <dd className="font-mono text-lg tabular-nums text-silk">{value}</dd>
            </div>
          ))}
          <div className="min-w-0 pl-1.5 sm:pl-4">
            <dt className="text-xs text-silk-dim">Studied</dt>
            <dd className="font-mono text-lg tabular-nums text-silk">{studiedCount}</dd>
            <dd className="hidden lg:block">
              <PinMeter ratio={studiedCount / STACK_BLUEPRINTS.length} label="Studied tech stacks" pins={10} />
            </dd>
          </div>
        </dl>
      </header>

      {/* Workspace Mode Switcher */}
      <nav
        aria-label="Stack Atlas workspaces"
        className="mt-6 flex flex-wrap items-center gap-x-5 border-b border-line"
      >
        {(
          [
            { id: 'explore', label: 'Explore matrix', count: STACK_BLUEPRINTS.length, icon: Layers },
            { id: 'wizard', label: 'Decision wizard', count: 5, icon: Compass },
            { id: 'compare', label: 'Side-by-side compare', count: compareIds.length, icon: GitCompareArrows },
            { id: 'guide', label: 'Compatibility & learning path', count: COMPATIBILITY_RULES.length, icon: BookOpen },
          ] as const
        ).map(({ id, label, count, icon: Icon }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex items-center gap-2 border-b-2 px-3.5 py-2 text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                active
                  ? 'border-copper text-copper-bright'
                  : 'border-transparent text-silk hover:border-copper hover:text-copper-bright',
              )}
            >
              <Icon className="size-4" aria-hidden />
              <span>{label}</span>
              <span
                className={cn(
                  'font-mono text-[11px] [font-variant-numeric:tabular-nums]',
                  active ? 'text-copper-bright' : 'text-silk-dim',
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </nav>

      {/* WORKSPACE 1: EXPLORE MATRIX */}
      {activeTab === 'explore' && (
        <section className="mt-6 space-y-6" aria-label="Explore stack combinations">
          {/* Category rail */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory('all')}
              aria-pressed={category === 'all'}
              className={cn(
                'inline-flex items-center gap-1.5 border-b-2 px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                category === 'all'
                  ? 'border-copper text-copper-bright'
                  : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
              )}
            >
              <span>All domains</span>
              <span className="font-mono text-[11px] [font-variant-numeric:tabular-nums]">{STACK_BLUEPRINTS.length}</span>
            </button>

            {STACK_CATEGORIES.map((cat) => {
              const count = STACK_BLUEPRINTS.filter((s) => s.category === cat.id).length
              const active = category === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex items-center gap-1.5 border-b-2 px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                    active
                      ? 'border-copper text-copper-bright'
                      : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
                  )}
                >
                  <span className="font-mono text-[10.5px] text-copper">{cat.refCode}</span>
                  <span>{cat.shortLabel}</span>
                  <span className="font-mono text-[11px] opacity-80 [font-variant-numeric:tabular-nums]">{count}</span>
                </button>
              )
            })}
          </div>

          {/* Active category mental model banner */}
          {category !== 'all' && categoryById[category] && (
            <div className="border-y border-copper/40 px-4 py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[16px] font-[720] text-silk">
                  <span className="mr-2 font-mono text-[12px] text-copper-bright">{categoryById[category].refCode}</span>
                  {categoryById[category].label}
                </h2>
                <span className="text-[13px] text-silk-dim">{categoryById[category].description}</span>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-copper-bright">
                Mental model: {categoryById[category].mentalModel}
              </p>
            </div>
          )}

          {/* Filter & Search controls */}
          <div className="grid gap-3 border-y border-line py-4 md:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 size-4 text-silk-dim" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search React, Kotlin, Compose, Postgres, Go, Caddy…"
                aria-label="Search tech stacks"
                className="w-full border-b border-line-strong py-2 pl-9 pr-3 text-[13.5px] text-silk placeholder:text-silk-dim focus:border-copper focus-visible:outline-2 focus-visible:outline-copper"
              />
            </label>

            <select
              aria-label="Filter by team scale"
              value={scale}
              onChange={(e) => setScale(e.target.value as StackScale | 'all')}
              className="min-w-0 bg-transparent border-b border-line-strong px-3 py-2 text-[13px] text-silk [&>option]:bg-mask focus:border-copper focus-visible:outline-2 focus-visible:outline-copper"
            >
              <option value="all">Scale: All</option>
              <option value="solo">Solo / Indie</option>
              <option value="startup">Startup</option>
              <option value="enterprise">Enterprise</option>
            </select>

            <select
              aria-label="Filter by difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as StackDifficulty | 'all')}
              className="min-w-0 bg-transparent border-b border-line-strong px-3 py-2 text-[13px] text-silk [&>option]:bg-mask focus:border-copper focus-visible:outline-2 focus-visible:outline-copper"
            >
              <option value="all">Difficulty: All</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>

            <select
              aria-label="Filter by offline support"
              value={offline}
              onChange={(e) => setOffline(e.target.value as OfflineSupport | 'all')}
              className="min-w-0 bg-transparent border-b border-line-strong px-3 py-2 text-[13px] text-silk [&>option]:bg-mask focus:border-copper focus-visible:outline-2 focus-visible:outline-copper"
            >
              <option value="all">Offline: Any</option>
              <option value="full">Full offline</option>
              <option value="partial">Partial / cached</option>
              <option value="online-only">Online-only</option>
            </select>

            <select
              aria-label="Filter by cost profile"
              value={cost}
              onChange={(e) => setCost(e.target.value as CostProfile | 'all')}
              className="min-w-0 bg-transparent border-b border-line-strong px-3 py-2 text-[13px] text-silk [&>option]:bg-mask focus:border-copper focus-visible:outline-2 focus-visible:outline-copper"
            >
              <option value="all">Cost: Any</option>
              <option value="free-tier">Free tier</option>
              <option value="low-vps">Low fixed VPS</option>
              <option value="managed-usage">Managed usage</option>
              <option value="enterprise-cloud">Enterprise cloud</option>
            </select>

            <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-5">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-silk-dim">
                  <input
                    type="checkbox"
                    checked={labsOnly}
                    onChange={(e) => setLabsOnly(e.target.checked)}
                    className="accent-copper"
                  />
                  <span>
                    Only stacks with runnable repo labs (
                    <code className="font-mono text-[12px] text-copper-bright">stack-atlas/</code>)
                  </span>
                </label>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 border-b border-line px-2.5 py-1 text-[12px] text-copper-bright hover:border-copper"
                  >
                    <X className="size-3.5" aria-hidden />
                    Clear filters
                  </button>
                )}
              </div>

              <p className="font-mono text-[12px] text-silk-dim [font-variant-numeric:tabular-nums]">
                Showing {filteredStacks.length} of {STACK_BLUEPRINTS.length} stacks
              </p>
            </div>
          </div>

          {/* Stack IC Grid */}
          {filteredStacks.length === 0 ? (
            <div className="border-y border-line py-8 text-center">
              <p className="text-[15px] text-silk">No stack blueprints match those filters.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 border-b border-copper px-3.5 py-1.5 text-[13px] font-semibold text-copper-bright hover:text-silk"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="border-t border-line">
              {filteredStacks.map((stack) => {
                const studied = Boolean(done[`stack:${stack.id}`])
                const compared = compareIds.includes(stack.id)
                const cat = categoryById[stack.category]
                return (
                  <article
                    key={stack.id}
                    className={cn(
                      'grid items-start gap-4 border-b py-5 hover:bg-mask-raised/25 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_8rem]',
                      studied ? 'border-ok/45' : 'border-line hover:border-copper/75',
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-copper-bright">
                          {stack.refCode}
                        </span>
                        {cat && (
                          <span className="text-[11.5px] text-silk-dim">
                            {cat.shortLabel}
                          </span>
                        )}
                        <span className="text-[11.5px] capitalize text-silk-dim">
                          {stack.difficulty}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-[16.5px] font-[730] leading-[1.3] text-silk">
                        <button
                          type="button"
                          onClick={() => openStack(stack)}
                          className="text-left transition-colors hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper"
                        >
                          {stack.name}
                        </button>
                      </h3>
                      <p className="mt-1 text-[13.5px] leading-[1.5] text-silk-dim">{stack.tagline}</p>
                    </div>
                    <div className="min-w-0">
                      <div className="border-l-2 border-copper/75 pl-3 font-mono text-xs leading-relaxed text-silk-dim">
                        {stack.pipeline}
                      </div>

                      <p className="mt-3 text-[13.5px] leading-[1.55] text-silk/90">{stack.chooseBecause}</p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {stack.primaryLanguages.slice(0, 3).map((lang) => (
                          <span key={lang} className="font-mono text-[11px] text-silk-dim">
                            {lang}
                          </span>
                        ))}
                        {stack.localLabPath && (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-copper-bright">
                            <FlaskConical className="size-3" aria-hidden />
                            Lab included
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Stack actions */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 lg:flex-col lg:items-start">
                      <button
                        type="button"
                        onClick={() => toggleProgress(`stack:${stack.id}`)}
                        aria-pressed={studied}
                        title={studied ? 'Marked as studied' : 'Mark stack as studied'}
                        className={cn(
                          'inline-flex items-center gap-1 border-b px-2 py-0.5 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                          studied
                            ? 'border-ok/50 text-ok'
                            : 'border-transparent text-silk-dim hover:border-copper hover:text-silk',
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn('size-2 rounded-full', studied ? 'bg-ok' : 'border border-copper/70')}
                        />
                        {studied ? 'Studied' : 'Solder'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(stack.id)}
                        disabled={!compared && compareIds.length >= 3}
                        aria-pressed={compared}
                        className={cn(
                          'inline-flex items-center gap-1 border-b-2 px-2.5 py-1 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-copper disabled:cursor-not-allowed disabled:opacity-45',
                          compared
                            ? 'border-copper text-copper-bright'
                            : 'border-transparent text-silk-dim hover:border-line-strong hover:text-silk',
                        )}
                      >
                        <GitCompareArrows className="size-3.5" aria-hidden />
                        {compared ? 'Pinned' : 'Compare'}
                      </button>

                      <button
                        type="button"
                        onClick={() => openStack(stack)}
                        className="border-b border-line-strong px-3 py-1 text-[12.5px] font-semibold text-silk transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper"
                      >
                        Inspect blueprint
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* WORKSPACE 2: DECISION WIZARD */}
      {activeTab === 'wizard' && (
        <section className="mt-6" aria-label="Architecture decision wizard">
          <StackWizard
            stacks={STACK_BLUEPRINTS}
            compareIds={compareIds}
            onSelectStack={openStack}
            onPinForCompare={pinFromWizard}
          />
        </section>
      )}

      {/* WORKSPACE 3: SIDE-BY-SIDE COMPARATOR */}
      {activeTab === 'compare' && (
        <section className="mt-6" aria-label="Side-by-side stack comparator">
          <StackComparator
            allStacks={STACK_BLUEPRINTS}
            compareIds={compareIds}
            onSetCompareIds={setCompareIds}
            onSelectStack={openStack}
          />
        </section>
      )}

      {/* WORKSPACE 4: COMPATIBILITY MATRIX, LAYER ANATOMY & LEARNING PATH */}
      {activeTab === 'guide' && (
        <div className="mt-8 space-y-12">
          {/* Compatibility Matrix */}
          <section aria-labelledby="compat-heading">
            <SectionRule
              id="compat-heading"
              title="Compatibility matrix: golden pairs vs. broken anti-patterns"
              note="Not every column mixes cleanly — know which boundaries hold in production"
            />

            <div className="mb-4 flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: `All rules (${COMPATIBILITY_RULES.length})` },
                  { id: 'golden', label: 'Golden pairs' },
                  { id: 'caution', label: 'Cautions' },
                  { id: 'anti-pattern', label: 'Broken / anti-patterns' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRuleFilter(item.id)}
                  aria-pressed={ruleFilter === item.id}
                  className={cn(
                    'border-b-2 px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                    ruleFilter === item.id
                      ? 'border-copper text-copper-bright'
                      : 'border-transparent text-silk-dim hover:text-silk',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredRules.map((rule) => {
                const meta = VERDICT_META[rule.verdict]
                return (
                  <article
                    key={rule.id}
                    className={cn('border-b py-4', meta.borderClass)}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={cn('inline-flex items-center gap-1 font-mono text-[11px] font-semibold', meta.badgeClass)}>
                        {rule.verdict === 'golden' && <CheckCircle2 className="size-3.5" aria-hidden />}
                        {rule.verdict === 'caution' && <AlertTriangle className="size-3.5" aria-hidden />}
                        {rule.verdict === 'anti-pattern' && <ShieldAlert className="size-3.5" aria-hidden />}
                        {meta.label}
                      </span>
                      <span className="font-mono text-[11.5px] text-copper-bright">{rule.combination}</span>
                    </div>
                    <h3 className="mt-2.5 text-[15.5px] font-[720] text-silk">{rule.title}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.55] text-silk-dim">{rule.explanation}</p>
                    <p className="mt-2.5 border-l-2 border-copper/75 pl-3 text-[13px] text-silk">
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-copper-bright">
                        Recommendation:{' '}
                      </span>
                      {rule.betterAlternative}
                    </p>
                  </article>
                )
              })}
            </div>
          </section>

          {/* 9-Layer Anatomy Glossary */}
          <section aria-labelledby="layers-anatomy-heading">
            <SectionRule
              id="layers-anatomy-heading"
              title="The 9 layers of a real software stack"
              note="Understand what problem each layer solves before adding another tool"
            />
            <div className="grid gap-3 md:grid-cols-3">
              {LAYER_CONCEPTS.map((concept, idx) => (
                <article key={concept.id} className="border-y border-line py-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-copper-bright">
                      Layer {idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-1 text-[16px] font-[720] text-silk">{concept.layer}</h3>
                  <p className="mt-1 text-[13.5px] text-silk-dim">{concept.question}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {concept.options.map((opt) => (
                      <span key={opt} className="font-mono text-[11px] text-silk">
                        {opt}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 border-t border-line pt-2.5 text-[12.5px] leading-[1.5] text-silk-dim">
                    {concept.ruleOfThumb}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* 6-Stage Learning Progression */}
          <section aria-labelledby="learning-path-heading">
            <SectionRule
              id="learning-path-heading"
              title="Six-stage stack mastery path"
              note="Build one boundary at a time — paired directly with the 7 runnable labs in stack-atlas/"
            />
            <ol className="space-y-4">
              {STACK_LEARNING_STAGES.map((stage) => (
                <li
                  key={stage.id}
                  className="grid gap-4 border-y border-line py-5 md:grid-cols-[88px_minmax(0,1fr)]"
                >
                  <div className="flex items-start md:flex-col">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold text-copper-bright [font-variant-numeric:tabular-nums]">
                      <Sparkles className="size-3.5" aria-hidden />
                      Stage {stage.step}
                    </span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[17px] font-[730] text-silk">{stage.title}</h3>
                      {stage.localLabPath && (
                        <code className="font-mono text-[12px] text-copper-bright">
                          {stage.localLabPath}
                        </code>
                      )}
                    </div>
                    <p className="mt-1.5 max-w-[72ch] text-[14.5px] leading-[1.6] text-silk-dim">{stage.goal}</p>
                    <p className="mt-2 text-[13.5px] text-ok">
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em]">Milestone: </span>
                      {stage.milestone}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {stage.recommendedStackIds.map((id) => {
                        const blueprint = getStackById(id)
                        if (!blueprint) return null
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => openStack(blueprint)}
                            className="inline-flex items-center gap-1.5 border-b border-line-strong px-2.5 py-1 text-[12.5px] font-medium text-silk transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper"
                          >
                            <span className="font-mono text-[11px] text-copper-bright">{blueprint.refCode}</span>
                            <span>{blueprint.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}

      {/* Slide-over Blueprint Inspector */}
      <StackDetailDrawer
        stack={selectedStack}
        categoryMeta={selectedStack ? categoryById[selectedStack.category] : undefined}
        studied={selectedStack ? Boolean(done[`stack:${selectedStack.id}`]) : false}
        compared={selectedStack ? compareIds.includes(selectedStack.id) : false}
        compareLimitReached={compareIds.length >= 3}
        onClose={closeStack}
        onToggleStudied={(id) => toggleProgress(`stack:${id}`)}
        onToggleCompare={toggleCompare}
      />
    </div>
  )
}
