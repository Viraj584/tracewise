import { Moon, Search, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { applyTheme, useTheme } from '@/lib/theme'
import { CommandPalette } from './CommandPalette'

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
  const { theme, toggle } = useTheme()
  const location = useLocation()
  useEffect(() => applyTheme(theme), [theme])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o) }
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); setOpen(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-dvh bg-mask text-silk">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-copper focus:px-3 focus:py-2 focus:text-mask">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-line bg-[color-mix(in_oklab,var(--mask)_88%,transparent)] backdrop-blur-md">
        <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-0 bottom-[-1px] h-px opacity-70" />
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-6 px-4 md:px-8">
          <NavLink to="/" className="flex items-center gap-2.5" aria-label="Tracewise board">
            <Logo />
            <span className="font-display text-[19px] font-[750] tracking-[-0.01em] [font-stretch:85%]">Tracewise</span>
          </NavLink>
          <nav aria-label="Sections" className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex">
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
          <div className="ml-auto flex items-center gap-1">
            <button type="button" onClick={() => setOpen(true)} className="flex h-9 items-center gap-2 rounded-[4px] border border-line px-3 text-sm text-silk-dim hover:border-line-strong hover:text-silk">
              <Search className="size-4" aria-hidden />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded-[3px] border border-line px-1 text-[11px] sm:inline">Ctrl K</kbd>
            </button>
            <button type="button" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} className="grid size-9 place-items-center rounded-[4px] text-silk-dim hover:text-silk">
              {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>
        <nav aria-label="Sections" className="flex gap-1 overflow-x-auto border-t border-line px-3 py-1.5 lg:hidden">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => cn('whitespace-nowrap rounded-[3px] px-2.5 py-1 text-sm text-silk-dim', isActive && 'bg-mask-raised text-silk shadow-[inset_0_-2px_0_var(--copper)]')}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main">
        <div key={location.pathname} className="tw-page-in">
          <Outlet />
        </div>
      </main>
      <CommandPalette open={open} onOpenChange={setOpen} />
      <ScrollRestoration />
    </div>
  )
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" role="img" aria-hidden>
      <title>Tracewise</title>
      <path d="M2 16h6l5-5h7" fill="none" stroke="var(--copper)" strokeWidth="2" strokeLinecap="round" />
      <path d="M2 6h4l3 3" fill="none" stroke="var(--copper)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="19" cy="11" r="2.4" fill="var(--tin)" />
      <circle cx="9" cy="9" r="1.6" fill="none" stroke="var(--copper)" strokeWidth="1.4" />
    </svg>
  )
}
