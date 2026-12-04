import { HardDrive, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useProgress } from '@/lib/progress'
import { applyTheme, useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'
import { BackupDialog } from './BackupDialog'
import { CommandPalette } from './CommandPalette'
import { ThemeSwitcher } from './ThemeSwitcher'

const nav = [
  { to: '/languages', label: 'Languages' },
  { to: '/roadmaps', label: 'Roadmaps' },
  { to: '/coa', label: 'Architecture' },
  { to: '/linux', label: 'Linux' },
  { to: '/git', label: 'Git' },
  { to: '/hardware', label: 'Hardware' },
  { to: '/dsa/algorithms', label: 'Algorithms' },
  { to: '/repos', label: 'Repos' },
  { to: '/library', label: 'Library' },
  { to: '/certifications', label: 'Certifications' },
  { to: '/projects', label: 'Projects' },
]

export function Shell() {
  const [open, setOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  const theme = useTheme((s) => s.theme)
  const solderedCount = useProgress((s) => Object.keys(s.done).length)
  const location = useLocation()
  useEffect(() => applyTheme(theme), [theme])
  useEffect(() => {
    const path = location.pathname
    const segs = path.split('/').filter(Boolean)
    const nice = (s: string) => s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    const routeMeta = (): [string, string] => {
      if (segs.length === 0) return ['Tracewise — Computer Engineering Study Atlas', 'Offline-first computer engineering study atlas: 56 languages, 27 roadmaps, 77 algorithms, and 3D architecture.']
      if (segs[0] === 'coa' && segs[1] === 'lab') return ['Logic Gates, 4-Bit ALU & Cache Lab · Tracewise', 'Interactive 4-bit ripple-carry ALU, logic gates, and direct-mapped vs 2-way CPU cache simulator.']
      if (segs[0] === 'coa' && segs[1] === 'explore') return ['3D Motherboard Explorer · Tracewise', 'Interactive 3D ATX motherboard explorer with live copper data-packet journeys.']
      if (segs[0] === 'coa') return [segs[1] ? `${nice(segs[1])} · Architecture · Tracewise` : 'Computer Architecture · Tracewise', 'Interactive 3D computer organisation and architecture walkthroughs from transistors to OS boot.']
      if (segs[0] === 'roadmaps') return [segs[2] ? `${nice(segs[2])} · ${nice(segs[1])} Roadmap · Tracewise` : segs[1] ? `${nice(segs[1])} Roadmap · Tracewise` : 'Career Roadmaps · Tracewise', '27 interactive PCB career roadmaps with prerequisite DAGs, official resources, and step-by-step study pages.']
      if (segs[0] === 'languages') return [segs[1] ? `${nice(segs[1])} Curriculum · Tracewise` : '56 Programming Languages · Tracewise', 'Structured programming language curricula from hello world to runtime internals with projects and live sandboxes.']
      if (segs[0] === 'dsa' && segs[1] === 'algorithms') return [segs[2] ? `${nice(segs[2])} · Algorithm Atlas · Tracewise` : '77 Interactive Algorithms · Tracewise', 'Animated step-by-step algorithm visualizations with custom inputs, clickable pseudocode, and 6-language implementations.']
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
      }
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="flex min-h-dvh flex-col bg-mask text-silk">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-copper focus:px-3 focus:py-2 focus:text-mask">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-[color-mix(in_oklab,var(--mask)_88%,transparent)] backdrop-blur-md">
        <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-0 bottom-[-1px] h-px opacity-75" />
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-5 px-4 md:px-8">
          <NavLink to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Tracewise board">
            <Logo />
            <span className="font-display text-[19px] font-[760] tracking-[-0.01em] [font-stretch:84%]">Tracewise</span>
          </NavLink>
          <nav aria-label="Sections" className="hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto lg:flex">
            {nav.map((n) => (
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
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-9 items-center gap-2 rounded-[4px] border border-line bg-mask-sunken/60 px-2.5 text-sm text-silk-dim transition-colors hover:border-copper/60 hover:text-silk"
            >
              <Search className="size-4" aria-hidden />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded-[3px] border border-line px-1 font-mono text-[10.5px] sm:inline">Ctrl K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setBackupOpen(true)}
              aria-label={`Progress and backup (${solderedCount} items soldered)`}
              title="Progress & JSON Backup"
              className="flex h-9 items-center gap-1.5 rounded-[4px] border border-line bg-mask-sunken/60 px-2.5 font-mono text-[12px] text-silk-dim transition-colors hover:border-copper/60 hover:text-silk"
            >
              <HardDrive className="size-3.5 text-copper" aria-hidden />
              <span className="tabular-nums">{solderedCount}</span>
            </button>
            <ThemeSwitcher />
          </div>
        </div>
        <nav aria-label="Sections" className="flex gap-1 overflow-x-auto border-t border-line px-3 py-1.5 lg:hidden">
          {nav.map((n) => (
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
      <footer className="border-t border-line bg-mask-sunken/50">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-5 font-mono text-[12px] text-silk-dim md:px-8">
          <span className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-copper" aria-hidden />
            TRACEWISE REV 2.0 · OFFLINE-FIRST COMPUTER ENGINEERING ATLAS
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/coa/explore" className="hover:text-copper-bright">3D Motherboard</Link>
            <Link to="/coa/lab" className="hover:text-copper-bright">Logic &amp; Cache Lab</Link>
            <Link to="/lab/visuals" className="hover:text-copper-bright">Visual Lab</Link>
            <Link to="/dsa" className="hover:text-copper-bright">DSA Track</Link>
            <button type="button" onClick={() => setBackupOpen(true)} className="hover:text-copper-bright">
              Backup &amp; Sync
            </button>
          </div>
        </div>
      </footer>
      <CommandPalette open={open} onOpenChange={setOpen} />
      <BackupDialog open={backupOpen} onOpenChange={setBackupOpen} />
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
