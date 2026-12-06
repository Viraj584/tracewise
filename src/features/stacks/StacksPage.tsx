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
import { BoardPanel, LegendRow, SectionRule } from '@/components/ui/board'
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
    badgeClass: 'border-ok/40 bg-ok/15 text-ok',
    borderClass: 'border-ok/35',
  },
  caution: {
    label: 'Use with caution',
    badgeClass: 'border-copper/45 bg-copper-soft text-copper-bright',
    borderClass: 'border-copper/40',
  },
  'anti-pattern': {
    label: 'Broken / anti-pattern',
    badgeClass: 'border-led/45 bg-led/15 text-led',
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
      {/* Header Board Panel */}
      <BoardPanel className="mt-8">
        <div className="grid gap-6 px-5 py-7 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-center lg:px-8">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.1em] text-copper">
              <span className="size-1.5 rounded-full bg-copper" aria-hidden />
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

          <div className="rounded-[4px] border border-line bg-mask-sunken/80 px-4 py-3">
            <LegendRow label="stack blueprints" value={STACK_BLUEPRINTS.length} />
            <LegendRow label="target domains" value={STACK_CATEGORIES.length} />
            <LegendRow label="runnable repo labs" value={`${LAB_COUNT} labs`} />
            <LegendRow label="compat rules" value={COMPATIBILITY_RULES.length} />
            <div className="mt-2 flex items-center justify-between border-t border-line/70 pt-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-silk-dim">studied</span>
              <PinMeter
                ratio={STACK_BLUEPRINTS.length ? studiedCount / STACK_BLUEPRINTS.length : 0}
                label="Studied tech stacks"
                pins={10}
              />
            </div>
          </div>
        </div>
      </BoardPanel>

      {/* Workspace Mode Switcher */}
      <nav
        aria-label="Stack Atlas workspaces"
        className="mt-6 flex flex-wrap items-center gap-2 border-b border-line pb-4"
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
                'inline-flex items-center gap-2 rounded-[4px] border px-3.5 py-2 text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                active
                  ? 'border-copper bg-copper text-mask'
                  : 'border-line-strong bg-mask-raised text-silk hover:border-copper hover:text-copper-bright',
              )}
            >
              <Icon className="size-4" aria-hidden />
              <span>{label}</span>
              <span
                className={cn(
                  'rounded-[3px] px-1.5 py-0.5 font-mono text-[11px] [font-variant-numeric:tabular-nums]',
                  active ? 'bg-mask/20 text-mask' : 'bg-mask-sunken text-silk-dim',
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
                'inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                category === 'all'
                  ? 'border-copper bg-copper-soft text-copper-bright'
                  : 'border-line bg-mask-raised text-silk-dim hover:border-line-strong hover:text-silk',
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
                    'inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                    active
                      ? 'border-copper bg-copper-soft text-copper-bright'
                      : 'border-line bg-mask-raised text-silk-dim hover:border-line-strong hover:text-silk',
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
            <div className="rounded-[6px] border border-copper/40 bg-mask-raised/90 px-4 py-3">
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
          <div className="grid gap-3 rounded-[6px] border border-line bg-mask-raised p-4 md:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 size-4 text-silk-dim" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search React, Kotlin, Compose, Postgres, Go, Caddy…"
                aria-label="Search tech stacks"
                className="w-full rounded-[4px] border border-line-strong bg-mask-sunken py-2 pl-9 pr-3 text-[13.5px] text-silk placeholder:text-silk-dim focus:border-copper focus:outline-none"
              />
            </label>

            <select
              aria-label="Filter by team scale"
              value={scale}
              onChange={(e) => setScale(e.target.value as StackScale | 'all')}
              className="rounded-[4px] border border-line-strong bg-mask-sunken px-3 py-2 text-[13px] text-silk focus:border-copper focus:outline-none"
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
              className="rounded-[4px] border border-line-strong bg-mask-sunken px-3 py-2 text-[13px] text-silk focus:border-copper focus:outline-none"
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
              className="rounded-[4px] border border-line-strong bg-mask-sunken px-3 py-2 text-[13px] text-silk focus:border-copper focus:outline-none"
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
              className="rounded-[4px] border border-line-strong bg-mask-sunken px-3 py-2 text-[13px] text-silk focus:border-copper focus:outline-none"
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
                    className="inline-flex items-center gap-1 rounded-[4px] border border-line bg-mask-sunken px-2.5 py-1 text-[12px] text-copper-bright hover:border-copper"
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
            <div className="rounded-[6px] border border-line bg-mask-raised p-8 text-center">
              <p className="text-[15px] text-silk">No stack blueprints match those filters.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 rounded-[4px] border border-copper bg-copper-soft px-3.5 py-1.5 text-[13px] font-semibold text-copper-bright hover:bg-copper hover:text-mask"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredStacks.map((stack) => {
                const studied = Boolean(done[`stack:${stack.id}`])
                const compared = compareIds.includes(stack.id)
                const cat = categoryById[stack.category]
                return (
                  <article
                    key={stack.id}
                    className={cn(
                      'flex flex-col rounded-[6px] border bg-mask-raised p-4 transition-colors',
                      studied ? 'border-ok/45' : 'border-line hover:border-copper/75',
                    )}
                  >
                    {/* Card top row */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-[3px] border border-copper/45 bg-copper-soft px-1.5 py-0.5 font-mono text-[11px] font-semibold text-copper-bright">
                          {stack.refCode}
                        </span>
                        {cat && (
                          <span className="rounded-[3px] border border-line bg-mask-sunken px-1.5 py-0.5 text-[11.5px] text-silk-dim">
                            {cat.shortLabel}
                          </span>
                        )}
                        <span className="rounded-[3px] border border-line bg-mask-sunken px-1.5 py-0.5 text-[11.5px] capitalize text-silk-dim">
                          {stack.difficulty}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleProgress(`stack:${stack.id}`)}
                        aria-pressed={studied}
                        title={studied ? 'Marked as studied' : 'Mark stack as studied'}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                          studied
                            ? 'border-ok/50 bg-ok/15 text-ok'
                            : 'border-line bg-mask-sunken text-silk-dim hover:border-copper hover:text-silk',
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn('size-2 rounded-full', studied ? 'bg-ok' : 'border border-copper/70')}
                        />
                        {studied ? 'Studied' : 'Solder'}
                      </button>
                    </div>

                    {/* Title + tagline */}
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

                    {/* Pipeline mono bar */}
                    <div className="mt-3 rounded-[4px] border border-line bg-mask-sunken px-2.5 py-2 font-mono text-[11.5px] leading-[1.45] text-copper-bright">
                      {stack.pipeline}
                    </div>

                    {/* Key reason */}
                    <p className="mt-3 flex-1 text-[13.5px] leading-[1.55] text-silk/90">{stack.chooseBecause}</p>

                    {/* Metadata chips */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {stack.primaryLanguages.slice(0, 3).map((lang) => (
                        <span key={lang} className="rounded-[3px] border border-line bg-mask-sunken/70 px-1.5 py-0.5 font-mono text-[11px] text-silk-dim">
                          {lang}
                        </span>
                      ))}
                      {stack.localLabPath && (
                        <span className="inline-flex items-center gap-1 rounded-[3px] border border-copper/45 bg-copper-soft px-1.5 py-0.5 font-mono text-[11px] text-copper-bright">
                          <FlaskConical className="size-3" aria-hidden />
                          Lab included
                        </span>
                      )}
                    </div>

                    {/* Footer actions */}
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                      <button
                        type="button"
                        onClick={() => toggleCompare(stack.id)}
                        disabled={!compared && compareIds.length >= 3}
                        aria-pressed={compared}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-[4px] border px-2.5 py-1 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-copper disabled:cursor-not-allowed disabled:opacity-45',
                          compared
                            ? 'border-copper bg-copper-soft text-copper-bright'
                            : 'border-line bg-mask-sunken text-silk-dim hover:border-line-strong hover:text-silk',
                        )}
                      >
                        <GitCompareArrows className="size-3.5" aria-hidden />
                        {compared ? 'Pinned' : 'Compare'}
                      </button>

                      <button
                        type="button"
                        onClick={() => openStack(stack)}
                        className="rounded-[4px] border border-line-strong bg-mask-sunken px-3 py-1 text-[12.5px] font-semibold text-silk transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper"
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
                    'rounded-[4px] border px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-copper',
                    ruleFilter === item.id
                      ? 'border-copper bg-copper-soft text-copper-bright'
                      : 'border-line bg-mask-raised text-silk-dim hover:text-silk',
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
                    className={cn('rounded-[6px] border bg-mask-raised p-4', meta.borderClass)}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={cn('inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 font-mono text-[11px] font-semibold', meta.badgeClass)}>
                        {rule.verdict === 'golden' && <CheckCircle2 className="size-3.5" aria-hidden />}
                        {rule.verdict === 'caution' && <AlertTriangle className="size-3.5" aria-hidden />}
                        {rule.verdict === 'anti-pattern' && <ShieldAlert className="size-3.5" aria-hidden />}
                        {meta.label}
                      </span>
                      <span className="font-mono text-[11.5px] text-copper-bright">{rule.combination}</span>
                    </div>
                    <h3 className="mt-2.5 text-[15.5px] font-[720] text-silk">{rule.title}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.55] text-silk-dim">{rule.explanation}</p>
                    <p className="mt-2.5 rounded-[4px] border border-line bg-mask-sunken px-3 py-2 text-[13px] text-silk">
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
                <article key={concept.id} className="rounded-[6px] border border-line bg-mask-raised p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-copper-bright">
                      Layer {idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-1 text-[16px] font-[720] text-silk">{concept.layer}</h3>
                  <p className="mt-1 text-[13.5px] text-silk-dim">{concept.question}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {concept.options.map((opt) => (
                      <span key={opt} className="rounded-[3px] border border-line bg-mask-sunken px-1.5 py-0.5 font-mono text-[11px] text-silk">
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
                  className="grid gap-4 rounded-[6px] border border-line bg-mask-raised p-5 md:grid-cols-[88px_minmax(0,1fr)]"
                >
                  <div className="flex items-start md:flex-col">
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-copper/50 bg-copper-soft px-2.5 py-1 font-mono text-[12px] font-bold text-copper-bright [font-variant-numeric:tabular-nums]">
                      <Sparkles className="size-3.5" aria-hidden />
                      Stage {stage.step}
                    </span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[17px] font-[730] text-silk">{stage.title}</h3>
                      {stage.localLabPath && (
                        <code className="rounded-[3px] border border-copper/45 bg-mask-sunken px-2 py-0.5 font-mono text-[12px] text-copper-bright">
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
                            className="inline-flex items-center gap-1.5 rounded-[4px] border border-line-strong bg-mask-sunken px-2.5 py-1 text-[12.5px] font-medium text-silk transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-copper"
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
