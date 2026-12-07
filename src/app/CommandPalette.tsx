import Fuse from 'fuse.js'
import { CornerDownLeft, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { buildSearchIndex } from './search-index'

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const { fuse, totalIndexed } = useMemo(() => {
    const items = buildSearchIndex()
    return {
      totalIndexed: items.length,
      fuse: new Fuse(items, {
        keys: [{ name: 'title', weight: 3 }, 'kind', 'hint'],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    }
  }, [])
  const results = useMemo(() => (q.trim() ? fuse.search(q, { limit: 40 }).map((r) => r.item) : []), [q, fuse])

  const updateQuery = (next: string) => {
    setQ(next)
    setActive(0)
  }

  const go = (href: string) => {
    onOpenChange(false)
    updateQuery('')
    navigate(href)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby="cmdk-desc" className="rounded-[2px] border-line-strong bg-mask-raised text-silk">
        <DialogTitle className="sr-only">Search Tracewise</DialogTitle>
        <DialogDescription id="cmdk-desc" className="sr-only">
          Search languages, lessons, roadmaps, books and certifications
        </DialogDescription>

        {/* Peripheral mono header telemetry bar */}
        <div className="flex items-center justify-between gap-3 border-b border-line bg-mask-sunken/80 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em]">
          <span className="text-copper">OMNI-INDEX // CTRL+K</span>
          <span className="tnum text-silk-dim">
            {q.trim() ? `${results.length} MATCH${results.length === 1 ? '' : 'ES'}` : `${totalIndexed} INDEXED`}
          </span>
        </div>

        {/* Search input well */}
        <div className="flex items-center gap-3 border-b border-line bg-mask-raised px-4">
          <Search className="size-4 shrink-0 text-copper" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => updateQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(a + 1, Math.max(0, results.length - 1)))
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(a - 1, 0))
              }
              if (e.key === 'Enter' && results[active]) go(results[active].href)
            }}
            placeholder="Search lessons, languages, roadmaps, books…"
            aria-label="Search"
            className="h-14 w-full bg-transparent text-[16px] text-silk outline-none placeholder:text-silk-dim"
          />
          {q && (
            <button
              type="button"
              onClick={() => updateQuery('')}
              aria-label="Clear search query"
              className="grid size-9 shrink-0 place-items-center border-0 bg-transparent text-silk-dim transition-colors hover:text-copper"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>

        {/* Search results listbox — hairline-divided rows, zero badge boxes */}
        <ul role="listbox" className="max-h-[54vh] divide-y divide-line overflow-y-auto">
          {q && results.length === 0 && (
            <li className="px-4 py-8 text-center text-[15px] text-silk-dim">
              Nothing matches “{q}”. Try a language, a tool or a concept.
            </li>
          )}
          {!q && (
            <li className="px-4 py-8 text-center text-[15px] text-silk-dim">
              Type to search across everything you can study here.
            </li>
          )}
          {results.map((r, i) => {
            const isActive = i === active
            return (
              <li key={r.href + r.title} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(r.href)}
                  className={cn(
                    'flex min-h-[44px] w-full items-center justify-between gap-3 border-l-2 px-4 py-2.5 text-left transition-colors',
                    isActive
                      ? 'border-copper bg-mask-sunken text-silk'
                      : 'border-transparent bg-transparent text-silk hover:bg-mask-sunken/45',
                  )}
                >
                  <span className="flex min-w-0 items-baseline gap-2.5">
                    <span
                      className={cn(
                        'tnum shrink-0 font-mono text-[10.5px]',
                        isActive ? 'text-copper' : 'text-silk-dim',
                      )}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate font-medium">{r.title}</span>
                    {r.hint && (
                      <span className="hidden truncate text-[13.5px] text-silk-dim sm:inline">
                        {r.hint.slice(0, 70)}
                      </span>
                    )}
                  </span>
                  <span className="flex shrink-0 items-center gap-2.5">
                    <span
                      className={cn(
                        'font-mono text-[10.5px] uppercase tracking-[0.08em]',
                        isActive ? 'text-signal' : 'text-silk-dim',
                      )}
                    >
                      {r.kind}
                    </span>
                    {isActive && <CornerDownLeft className="size-3.5 text-copper" aria-hidden />}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        {/* Peripheral footer keyboard hints */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-mask-sunken/70 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.07em] text-silk-dim">
          <div className="flex items-center gap-3">
            <span>↑↓ MOVE</span>
            <span>↵ OPEN</span>
            <span>ESC CLOSE</span>
          </div>
          <span>FUSE.JS // INSTANT</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
