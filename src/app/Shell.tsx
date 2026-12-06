import { ChevronDown, HardDrive, Search, WifiOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router'
import { useProgress } from '@/lib/progress'
import { applyTheme, useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'
import { BackupDialog } from './BackupDialog'
import { CommandPalette } from './CommandPalette'
import { FocusTimer } from './FocusTimer'
import { ShortcutsDialog } from './ShortcutsDialog'
import { ThemeSwitcher } from './ThemeSwitcher'

const PRIMARY_NAV = [
  { to: '/languages', label: 'Languages' },
  { to: '/roadmaps', label: 'Roadmaps' },
  { to: '/stacks', label: 'Stacks' },
  { to: '/coa', label: 'Architecture' },
  { to: '/dsa/algorithms', label: 'Algorithms' },
  { to: '/linux', label: 'Linux' },
  { to: '/git', label: 'Git' },
  { to: '/hardware', label: 'Hardware' },
]

const MORE_NAV = [
  { to: '/dsa/practice', label: 'DSA & LeetCode Hub', hint: '60-day plan & contests' },
  { to: '/coa/lab', label: 'Hardware Lab', hint: 'ALU, Cache, Float32, TLB' },
  { to: '/repos', label: 'Curated Repos', hint: 'Verified tools & skills' },
  { to: '/library', label: 'Library', hint: 'Canonical CS books' },
  { to: '/certifications', label: 'Certifications', hint: 'Role credentials' },
  { to: '/projects', label: 'Projects', hint: 'Portfolio builds' },
  { to: '/drills', label: 'Mock Drills', hint: 'Timed recall tests' },
  { to: '/notes', label: 'Notes Vault', hint: 'Saved scratchpads' },
  { to: '/portfolio', label: 'Portfolio', hint: 'Proof-of-work log' },
]

const MOBILE_NAV = [
  ...PRIMARY_NAV,
  { to: '/dsa/practice', label: 'DSA Hub' },
  { to: '/repos', label: 'Repos' },
  { to: '/library', label: 'Library' },
  { to: '/certifications', label: 'Certs' },
  { to: '/projects', label: 'Projects' },
]

const CHORD_ROUTES: Record<string, string> = {
  h: '/',
  r: '/roadmaps',
  s: '/stacks',
  a: '/dsa/algorithms',
  l: '/coa/lab',
  n: '/notes',
  p: '/portfolio',
  d: '/drills',
}

export function Shell() {
  const [open, setOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))
  const [swReady, setSwReady] = useState(false)
  const chordRef = useRef<number>(0)
  const moreRef = useRef<HTMLDivElement>(null)

  const theme = useTheme((s) => s.theme)
  const solderedCount = useProgress((s) => Object.keys(s.done).length)
  const location = useLocation()
  const navigate = useNavigate()
  const moreActive = MORE_NAV.some((m) => location.pathname === m.to || location.pathname.startsWith(`${m.to}/`))

  useEffect(() => applyTheme(theme), [theme])

  useEffect(() => {
    if (!moreOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false)
    }
    const onDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onDown)
    }
  }, [moreOpen])

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    if ('serviceWorker' in navigator) {
      if (navigator.serviceWorker.controller) setSwReady(true)
      navigator.serviceWorker.ready.then(() => setSwReady(true)).catch(() => {})
    }
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  useEffect(() => {
    const path = location.pathname
    const segs = path.split('/').filter(Boolean)
    const nice = (s: string) => s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    const routeMeta = (): [string, string] => {
      if (segs.length === 0) return ['Tracewise — Computer Engineering Study Atlas', 'Offline-first computer engineering study atlas: 56 languages, 27 roadmaps, 77 algorithms, and 3D architecture.']
      if (segs[0] === 'coa' && segs[1] === 'lab') return ['Interactive Hardware Lab · Tracewise', 'Interactive 4-bit ALU, CPU cache simulator, IEEE-754 float inspector, virtual memory TLB, and 5-stage pipeline lab.']
      if (segs[0] === 'coa' && segs[1] === 'explore') return ['3D Motherboard Explorer · Tracewise', 'Interactive 3D ATX motherboard explorer with live copper data-packet journeys.']
      if (segs[0] === 'coa') return [segs[1] ? `${nice(segs[1])} · Architecture · Tracewise` : 'Computer Architecture · Tracewise', 'Interactive 3D computer organisation and architecture walkthroughs from transistors to OS boot.']
      if (segs[0] === 'roadmaps') return [segs[2] ? `${nice(segs[2])} · ${nice(segs[1])} Roadmap · Tracewise` : segs[1] ? `${nice(segs[1])} Roadmap · Tracewise` : 'Career Roadmaps · Tracewise', '27 interactive PCB career roadmaps with prerequisite DAGs, official resources, and step-by-step study pages.']
      if (segs[0] === 'languages') return [segs[1] ? `${nice(segs[1])} Curriculum · Tracewise` : '56 Programming Languages · Tracewise', 'Structured programming language curricula from hello world to runtime internals with projects and live sandboxes.']
      if (segs[0] === 'dsa' && segs[1] === 'practice') return ['2-Month DSA & LeetCode Practice Hub · Tracewise', 'Direct links to LeetCode, Codeforces, AtCoder, CSES & NeetCode paired with an 8-week DSA mastery plan and pattern cheat-sheet.']
      if (segs[0] === 'dsa' && segs[1] === 'algorithms' && segs[2] === 'race') return ['Algorithm Race · Tracewise', 'Watch two sorting or searching algorithms race side-by-side on the exact same custom input.']
      if (segs[0] === 'dsa' && segs[1] === 'algorithms' && segs[2] === 'pathfinding') return ['Interactive Pathfinding Grid · Tracewise', 'Draw walls and weighted terrain to race BFS, DFS, Dijkstra, and A* on a live PCB grid.']
      if (segs[0] === 'dsa' && segs[1] === 'algorithms') return [segs[2] ? `${nice(segs[2])} · Algorithm Atlas · Tracewise` : '77 Interactive Algorithms · Tracewise', 'Animated step-by-step algorithm visualizations with custom inputs, clickable pseudocode, and 6-language implementations.']
      if (segs[0] === 'notes') return ['Notes & Bookmarks Vault · Tracewise', 'Search across all your personal study notes, bookmarks, and proof-of-work logs, and export as Markdown.']
      if (segs[0] === 'portfolio') return ['Proof-of-Work Portfolio · Tracewise', 'Auto-assembled engineering portfolio of completed roadmaps, GitHub repositories, certifications, and study hours.']
      if (segs[0] === 'drills') return ['Timed Mock Drills · Tracewise', 'Timed self-graded technical interview and engineering readiness drills linked to spaced repetition.']
      if (segs[0] === 'stacks') return ['Tech Stack Atlas · Tracewise', 'Interactive guide to 36 production tech stack combinations across websites, web apps, Android/mobile, backend servers, databases, DevOps, realtime/AI, and desktop/IoT.']
      return [`${nice(segs[0])} · Tracewise`, 'Offline-first computer engineering study atlas with structured curricula, projects, and verified resources.']
    }
    const [title, desc] = routeMeta()
    document.title = title
    const metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc) metaDesc.setAttribute('content', desc)
  }, [location.pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
        return
      }
      const typing =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === '/') {
        e.preventDefault()
        setOpen(true)
        return
      }
      if (e.key === '?') {
        e.preventDefault()
        setShortcutsOpen((o) => !o)
        return
      }
      const lower = e.key.toLowerCase()
      const now = Date.now()
      if (now - chordRef.current < 900 && lower in CHORD_ROUTES) {
        e.preventDefault()
        chordRef.current = 0
        navigate(CHORD_ROUTES[lower])
        return
      }
      if (lower === 'g') {
        chordRef.current = now
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <div className="flex min-h-dvh flex-col bg-mask text-silk">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-copper focus:px-3 focus:py-2 focus:text-mask">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-mask/95 backdrop-blur-sm print:hidden">
        <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-0 bottom-[-1px] h-px opacity-75" />
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-4 md:px-8">
          <NavLink to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Tracewise board">
            <Logo />
            <span className="font-display text-[19px] font-[760] tracking-[-0.01em] [font-stretch:84%]">Tracewise</span>
          </NavLink>
          <nav aria-label="Sections" className="hidden items-center gap-0.5 lg:flex">
            {PRIMARY_NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  cn(
                    'relative whitespace-nowrap px-2.5 py-1 text-[14.5px] text-silk-dim transition-colors hover:text-silk',
                    isActive &&
                      'text-silk after:absolute after:inset-x-2.5 after:-bottom-[13px] after:h-[2px] after:bg-copper before:absolute before:-bottom-[16px] before:left-1/2 before:size-[5px] before:-translate-x-1/2 before:rounded-full before:border before:border-copper-bright before:bg-mask',
                  )
                }
              >
                {n.label}
              </NavLink>
            ))}
            <div ref={moreRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((o) => !o)}
                className={cn(
                  'relative inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1 text-[14.5px] transition-colors hover:text-silk',
                  moreActive || moreOpen ? 'text-silk' : 'text-silk-dim',
                  moreActive &&
                    'after:absolute after:inset-x-2.5 after:-bottom-[13px] after:h-[2px] after:bg-copper',
                )}
              >
                More
                <ChevronDown className={cn('size-3.5 transition-transform', moreOpen && 'rotate-180')} aria-hidden />
              </button>
              {moreOpen && (
                <div
                  role="menu"
                  aria-label="More sections and labs"
                  className="absolute left-0 top-[calc(100%+12px)] z-50 w-[312px] overflow-hidden rounded-[6px] border border-line-strong bg-mask-raised p-1.5 shadow-[0_24px_56px_-18px_rgba(0,0,0,0.65)]"
                >
                  {MORE_NAV.map((m) => (
                    <NavLink
                      key={m.to}
                      to={m.to}
                      role="menuitem"
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-baseline justify-between gap-3 rounded-[4px] px-2.5 py-2 text-[14px] transition-colors',
                          isActive ? 'bg-copper/15 font-semibold text-copper-bright' : 'text-silk hover:bg-mask/60',
                        )
                      }
                    >
                      <span className="whitespace-nowrap">{m.label}</span>
                      <span className="truncate font-mono text-[10.5px] text-silk-dim">{m.hint}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-9 shrink-0 items-center gap-2 rounded-[4px] border border-line bg-mask-sunken/60 px-2.5 text-sm text-silk-dim transition-colors hover:border-copper/60 hover:text-silk"
            >
              <Search className="size-4" aria-hidden />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded-[3px] border border-line px-1 font-mono text-[10.5px] sm:inline">Ctrl K</kbd>
            </button>
            <FocusTimer />
            <button
              type="button"
              onClick={() => setBackupOpen(true)}
              aria-label={`Progress and backup (${solderedCount} items soldered)`}
              title="Progress & JSON Backup"
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] border border-line bg-mask-sunken/60 px-2.5 font-mono text-[12px] text-silk-dim transition-colors hover:border-copper/60 hover:text-silk"
            >
              <HardDrive className="size-3.5 text-copper" aria-hidden />
              <span className="tabular-nums">{solderedCount}</span>
            </button>
            <ThemeSwitcher />
          </div>
        </div>
        <nav aria-label="Sections" className="no-scrollbar flex gap-1 overflow-x-auto border-t border-line px-3 py-1.5 lg:hidden">
          {MOBILE_NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                cn('whitespace-nowrap rounded-[3px] px-2.5 py-1 text-sm text-silk-dim', isActive && 'bg-mask-raised text-silk shadow-[inset_0_-2px_0_var(--copper)]')
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main" className="flex-1">
        <div key={location.pathname} className="tw-page-in">
          <Outlet />
        </div>
      </main>
      <footer className="border-t border-line bg-mask-sunken/50 print:hidden">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-5 font-mono text-[12px] text-silk-dim md:px-8">
          <span className="flex flex-wrap items-center gap-2.5">
            <span className={cn('size-1.5 rounded-full', !online ? 'bg-copper-bright' : swReady ? 'bg-ok' : 'bg-copper')} aria-hidden />
            <span>TRACEWISE REV 2.0</span>
            {!online ? (
              <span className="inline-flex items-center gap-1 rounded-[3px] border border-copper/50 bg-copper/15 px-1.5 py-0.5 text-[10.5px] text-copper-bright">
                <WifiOff className="size-3" aria-hidden /> OFFLINE MODE
              </span>
            ) : swReady ? (
              <span className="rounded-[3px] border border-ok/40 bg-ok/10 px-1.5 py-0.5 text-[10.5px] text-ok">OFFLINE READY</span>
            ) : (
              <span>· OFFLINE-FIRST ATLAS</span>
            )}
          </span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <Link to="/coa/lab" className="hover:text-copper-bright">Hardware Lab</Link>
            <Link to="/dsa/practice" className="hover:text-copper-bright">DSA &amp; LeetCode Hub</Link>
            <Link to="/dsa/algorithms/race" className="hover:text-copper-bright">Algo Race</Link>
            <Link to="/dsa/algorithms/pathfinding" className="hover:text-copper-bright">Pathfinding</Link>
            <Link to="/drills" className="hover:text-copper-bright">Mock Drills</Link>
            <Link to="/notes" className="hover:text-copper-bright">Notes Vault</Link>
            <Link to="/portfolio" className="hover:text-copper-bright">Portfolio</Link>
            <button type="button" onClick={() => setBackupOpen(true)} className="hover:text-copper-bright">
              Backup &amp; Sync
            </button>
            <button type="button" onClick={() => setShortcutsOpen(true)} className="hover:text-copper-bright">
              Shortcuts (?)
            </button>
          </div>
        </div>
      </footer>
      <CommandPalette open={open} onOpenChange={setOpen} />
      <BackupDialog open={backupOpen} onOpenChange={setBackupOpen} />
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      <ScrollRestoration />
    </div>
  )
}

function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" role="img" aria-hidden>
      <title>Tracewise</title>
      <rect x="2" y="2" width="20" height="20" rx="3" fill="var(--chip)" stroke="var(--chip-edge)" strokeWidth="1.2" />
      <path d="M5 17h5l4-4h5" fill="none" stroke="var(--copper)" strokeWidth="2" strokeLinecap="round" />
      <path d="M5 8h4l2.5 2.5" fill="none" stroke="var(--copper)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="19" cy="13" r="2.2" fill="var(--tin)" />
      <circle cx="11.5" cy="10.5" r="1.5" fill="none" stroke="var(--copper-bright)" strokeWidth="1.3" />
    </svg>
  )
}
