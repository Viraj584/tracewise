import { useMemo, useState } from 'react'
import { Moon, Pause, Play, Search, Sun } from 'lucide-react'
import { VISUAL_IDS, type VisualId } from '@/content/schema'
import { cn } from '@/lib/utils'
import { VISUAL_CATEGORIES, VISUAL_META } from './meta'
import type { VisualCategory } from './types'
import { VisualFrame } from './VisualFrame'

export default function VisualGallery() {
  const [category, setCategory] = useState<'All' | VisualCategory>('All')
  const [query, setQuery] = useState('')
  const [compactMode, setCompactMode] = useState(false)
  const [playAll, setPlayAll] = useState(true)
  const [lightTheme, setLightTheme] = useState(() =>
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'light',
  )

  const toggleTheme = () => {
    setLightTheme((prev) => {
      const next = !prev
      if (typeof document !== 'undefined') {
        if (next) {
          document.documentElement.setAttribute('data-theme', 'light')
        } else {
          document.documentElement.removeAttribute('data-theme')
        }
      }
      return next
    })
  }

  const filteredIds = useMemo<VisualId[]>(() => {
    const q = query.trim().toLowerCase()
    return VISUAL_IDS.filter((id) => {
      const meta = VISUAL_META[id]
      if (category !== 'All' && meta.category !== category) return false
      if (!q) return true
      return (
        id.toLowerCase().includes(q) ||
        meta.title.toLowerCase().includes(q) ||
        meta.designator.toLowerCase().includes(q) ||
        meta.summary.toLowerCase().includes(q)
      )
    })
  }, [category, query])

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-silk sm:text-4xl">
            Visual instruments lab
          </h1>
          <p className="mt-2 max-w-[65ch] font-body text-silk-dim">
            All {VISUAL_IDS.length} animated explainers registered in Tracewise. Animations pause
            automatically when off-screen or when reduced motion is enabled.
          </p>
        </div>

        {/* Bench controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlayAll((p) => !p)}
            aria-pressed={playAll}
            className="inline-flex h-9 items-center gap-2 rounded-[4px] border border-line-strong bg-mask-raised px-3 font-body text-sm font-semibold text-silk transition-colors hover:border-copper hover:text-copper-bright"
          >
            {playAll ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
            {playAll ? 'Pause all' : 'Play all'}
          </button>

          <button
            type="button"
            onClick={() => setCompactMode((c) => !c)}
            aria-pressed={compactMode}
            className={cn(
              'inline-flex h-9 items-center rounded-[4px] border px-3 font-body text-sm font-semibold transition-colors',
              compactMode
                ? 'border-copper bg-copper/15 text-copper-bright'
                : 'border-line-strong bg-mask-raised text-silk hover:border-copper',
            )}
          >
            {compactMode ? 'Width: 280px compact' : 'Width: standard'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={lightTheme}
            className="inline-flex h-9 items-center gap-2 rounded-[4px] border border-line-strong bg-mask-raised px-3 font-body text-sm font-semibold text-silk transition-colors hover:border-copper hover:text-copper-bright"
          >
            {lightTheme ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
            {lightTheme ? 'Soldermask dark' : 'Fab drawing light'}
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter visuals by category">
          <FilterChip active={category === 'All'} onClick={() => setCategory('All')}>
            All ({VISUAL_IDS.length})
          </FilterChip>
          {VISUAL_CATEGORIES.map((cat) => (
            <FilterChip key={cat} active={category === cat} onClick={() => setCategory(cat)}>
              {cat}
            </FilterChip>
          ))}
        </div>

        <label className="relative block w-full lg:w-72">
          <span className="sr-only">Filter visuals</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-silk-dim"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, id, or U01…"
            className="h-9 w-full rounded-[4px] border border-line-strong bg-mask-sunken pl-9 pr-3 font-body text-sm text-silk placeholder:text-silk-dim focus:border-copper focus:outline-none"
          />
        </label>
      </div>

      {/* Results count */}
      <p className="mt-4 font-body text-sm text-silk-dim">
        Showing {filteredIds.length} of {VISUAL_IDS.length} visuals
      </p>

      {/* Grid */}
      {filteredIds.length === 0 ? (
        <div className="mt-6 rounded-[6px] border border-line-strong bg-mask-raised p-8 text-center">
          <p className="font-body text-silk">No visuals match &ldquo;{query}&rdquo;.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCategory('All')
            }}
            className="mt-3 rounded-[4px] border border-copper bg-copper/15 px-3 py-1.5 font-body text-sm font-semibold text-copper-bright hover:bg-copper/25"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div
          className={cn(
            'mt-4 grid gap-5',
            compactMode
              ? 'grid-cols-[repeat(auto-fill,280px)] justify-start'
              : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
          )}
        >
          {filteredIds.map((id) => {
            const meta = VISUAL_META[id]
            return (
              <div key={`${id}-${playAll ? 'play' : 'pause'}`} className="flex flex-col gap-1.5">
                <VisualFrame
                  id={id}
                  title={meta.title}
                  designator={meta.designator}
                  compact={compactMode}
                  defaultPlaying={playAll}
                />
                <div className="flex items-center justify-between px-0.5 text-xs text-silk-dim">
                  <code className="font-mono text-[11px] text-copper">{id}</code>
                  <span className="font-body">{meta.category}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        'rounded-[4px] border px-2.5 py-1 font-body text-xs font-semibold transition-colors',
        active
          ? 'border-copper bg-copper text-mask'
          : 'border-line-strong bg-mask-raised text-silk-dim hover:border-copper hover:text-silk',
      )}
    >
      {children}
    </button>
  )
}
