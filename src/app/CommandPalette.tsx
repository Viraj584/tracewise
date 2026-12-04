import type Fuse from 'fuse.js'
import { CornerDownLeft, Cpu, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import type { SearchItem } from './search-index'

let fusePromise: Promise<Fuse<SearchItem>> | null = null
function loadFuse() {
  return (fusePromise ??= Promise.all([import('fuse.js'), import('./search-index')]).then(async ([{ default: FuseCtor }, { buildSearchIndex }]) => {
    const items = await buildSearchIndex()
    return new FuseCtor(items, {
      keys: [{ name: 'title', weight: 3 }, 'kind', 'hint'],
      threshold: 0.35,
      ignoreLocation: true,
    })
  }))
}

const QUICK_JUMPS: SearchItem[] = [
  { title: '2-Month DSA & LeetCode Practice Hub', kind: 'LeetCode · Codeforces · 8-Week Plan', href: '/dsa/practice' },
  { title: 'Computer organisation & architecture', kind: '3D + 10 chapters', href: '/coa' },
  { title: 'Interactive Hardware Workbench', kind: 'ALU · Cache · Float · TLB · Pipeline', href: '/coa/lab' },
  { title: 'Algorithm Race & Pathfinding Grid', kind: 'Side-by-side comparison', href: '/dsa/algorithms/race' },
  { title: 'Timed Mock Drills', kind: 'Interview readiness', href: '/drills' },
  { title: 'Notes Vault & Proof-of-Work Portfolio', kind: 'Personal workspace', href: '/notes' },
  { title: 'Roadmaps', kind: '27 role graphs', href: '/roadmaps' },
  { title: 'Languages', kind: '56 curricula', href: '/languages' },
]

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const [fuse, setFuse] = useState<Fuse<SearchItem> | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open || fuse) return
    let alive = true
    loadFuse().then((instance) => {
      if (alive) setFuse(instance)
    })
    return () => {
      alive = false
    }
  }, [open, fuse])

  const results = useMemo(() => {
    const trimmed = q.trim()
    if (!trimmed) return QUICK_JUMPS
    if (!fuse) return []
    return fuse.search(trimmed, { limit: 40 }).map((r) => r.item)
  }, [q, fuse])

  const go = (href: string) => {
    onOpenChange(false)
    setQ('')
    setActive(0)
    navigate(href)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby="cmdk-desc" className="overflow-hidden border-copper/40">
        <DialogTitle className="sr-only">Search Tracewise</DialogTitle>
        <DialogDescription id="cmdk-desc" className="sr-only">
          Search languages, lessons, roadmaps, COA chapters, algorithms, books, repos and certifications
        </DialogDescription>
        <div className="flex items-center gap-3 border-b border-line bg-mask-sunken/70 px-4">
          <Search className="size-4 text-copper" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)))
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(a - 1, 0))
              }
              if (e.key === 'Enter' && results[active]) go(results[active].href)
            }}
            placeholder="Search lessons, COA, algorithms, languages, roadmaps, repos, books…"
            aria-label="Search"
            className="h-14 w-full bg-transparent text-[16.5px] text-silk outline-none placeholder:text-silk-dim"
          />
          <kbd className="hidden rounded-[3px] border border-line px-1.5 py-0.5 font-mono text-[11px] text-silk-dim sm:inline">Esc</kbd>
        </div>
        {!q.trim() && (
          <div className="flex items-center gap-2 border-b border-line/60 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-copper">
            <Cpu className="size-3.5" aria-hidden />
            Quick routes · type to search everything
          </div>
        )}
        <ul role="listbox" className="max-h-[56vh] overflow-y-auto p-2">
          {q.trim() && !fuse && <li className="px-3 py-6 text-silk-dim">Indexing study atlas…</li>}
          {q.trim() && fuse && results.length === 0 && (
            <li className="px-3 py-6 text-silk-dim">Nothing matches “{q.trim()}”. Try a language, algorithm, COA chapter, or tool.</li>
          )}
          {results.map((r, i) => (
            <li key={`${r.href}-${r.title}-${i}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r.href)}
                className={`flex w-full items-baseline justify-between gap-4 rounded-[4px] border px-3 py-2 text-left transition-colors ${
                  i === active ? 'border-copper/60 bg-mask text-silk' : 'border-transparent text-silk'
                }`}
              >
                <span className="truncate">
                  <span className="font-medium">{r.title}</span>
                  {r.hint && <span className="ml-2 text-sm text-silk-dim">{r.hint.slice(0, 72)}</span>}
                </span>
                <span className="flex shrink-0 items-center gap-2 text-xs font-mono text-silk-dim">
                  <span>{r.kind}</span>
                  {i === active && <CornerDownLeft className="size-3 text-copper-bright" aria-hidden />}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
