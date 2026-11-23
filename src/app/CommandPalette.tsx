import Fuse from 'fuse.js'
import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { buildSearchIndex } from './search-index'

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const fuse = useMemo(
    () => new Fuse(buildSearchIndex(), { keys: [{ name: 'title', weight: 3 }, 'kind', 'hint'], threshold: 0.35, ignoreLocation: true }),
    [],
  )
  const results = useMemo(() => (q.trim() ? fuse.search(q, { limit: 40 }).map((r) => r.item) : []), [q, fuse])

  useEffect(() => setActive(0), [q])

  const go = (href: string) => {
    onOpenChange(false)
    setQ('')
    navigate(href)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby="cmdk-desc">
        <DialogTitle className="sr-only">Search Tracewise</DialogTitle>
        <DialogDescription id="cmdk-desc" className="sr-only">
          Search languages, lessons, roadmaps, books and certifications
        </DialogDescription>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 text-silk-dim" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
              if (e.key === 'Enter' && results[active]) go(results[active].href)
            }}
            placeholder="Search lessons, languages, roadmaps, books…"
            aria-label="Search"
            className="h-14 w-full bg-transparent text-[17px] text-silk outline-none placeholder:text-silk-dim"
          />
        </div>
        <ul role="listbox" className="max-h-[56vh] overflow-y-auto p-2">
          {q && results.length === 0 && <li className="px-3 py-6 text-silk-dim">Nothing matches “{q}”. Try a language, a tool or a concept.</li>}
          {!q && <li className="px-3 py-6 text-silk-dim">Type to search across everything you can study here.</li>}
          {results.map((r, i) => (
            <li key={r.href + r.title} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r.href)}
                className={`flex w-full items-baseline justify-between gap-4 rounded-[4px] px-3 py-2 text-left ${i === active ? 'bg-mask text-silk' : 'text-silk'}`}
              >
                <span className="truncate">
                  {r.title}
                  {r.hint && <span className="ml-2 text-sm text-silk-dim">{r.hint.slice(0, 70)}</span>}
                </span>
                <span className="shrink-0 text-sm text-silk-dim">{r.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
