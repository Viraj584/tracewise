import { ArrowLeft, Check, ChevronDown, LayoutGrid, Pause, Play, Search, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { AtlasIndexDrawer } from '@/features/igloo/AtlasIndexDrawer'
import { disposeAudio, playPaletteTick, setAudioMuted } from '@/features/igloo/sound-engine'
import { useWorldStore } from '@/features/igloo/world-store'
import { applyTheme, getPaletteSpec, PALETTES, type PaletteId, useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'
import { CommandPalette } from './CommandPalette'

const ROUTE_COORDS: readonly { prefix: string; label: string }[] = [
  { prefix: '/dsa/algorithms', label: 'ALGORITHMS' },
  { prefix: '/dsa', label: 'DSA' },
  { prefix: '/languages', label: 'LANGUAGES' },
  { prefix: '/coa', label: 'ARCHITECTURE' },
  { prefix: '/repos', label: 'REPOS' },
  { prefix: '/roadmaps', label: 'ROADMAPS' },
  { prefix: '/library', label: 'LIBRARY' },
  { prefix: '/certifications', label: 'CERTIFICATIONS' },
  { prefix: '/projects', label: 'PROJECTS' },
  { prefix: '/linux', label: 'LINUX' },
  { prefix: '/git', label: 'GIT' },
  { prefix: '/hardware', label: 'HARDWARE' },
  { prefix: '/lab/visuals', label: 'VISUAL LAB' },
]

const PALETTE_SHORT: Record<PaletteId, string> = {
  silicon: 'Silicon',
  glacial: 'Glacial',
  wafer: 'Wafer',
  blueprint: 'Blueprint',
  cleanroom: 'Cleanroom',
}

function getRouteCoord(pathname: string): string {
  const match = ROUTE_COORDS.find((r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`))
  if (match) return match.label
  const seg = pathname.split('/').filter(Boolean)[0]
  return seg ? seg.replace(/-/g, ' ').toUpperCase() : 'ATLAS'
}

export function Shell() {
  const [open, setOpen] = useState(false)
  const [indexOpen, setIndexOpen] = useState(false)
  const [paletteOpenPath, setPaletteOpenPath] = useState<string | null>(null)
  const paletteMenuRef = useRef<HTMLDivElement>(null)
  const paletteBtnRef = useRef<HTMLButtonElement>(null)

  const { theme, palette, setPalette } = useTheme()
  const activePalette = getPaletteSpec(palette)
  const ambientPaused = useWorldStore((s) => s.ambientPaused)
  const toggleAmbient = useWorldStore((s) => s.toggleAmbient)
  const soundEnabled = useWorldStore((s) => s.soundEnabled)
  const toggleSound = useWorldStore((s) => s.toggleSound)
  const location = useLocation()
  const isHome = location.pathname === '/'
  const routeCoord = isHome ? null : getRouteCoord(location.pathname)
  const paletteOpen = paletteOpenPath === location.pathname
  const closePalette = () => setPaletteOpenPath(null)

  useEffect(() => applyTheme(theme, palette), [theme, palette])

  useEffect(() => {
    setAudioMuted(!soundEnabled)
  }, [soundEnabled])

  useEffect(() => () => disposeAudio(), [])

  useEffect(() => {
    if (!paletteOpen) return
    const onPointerDown = (e: PointerEvent) => {
      if (paletteMenuRef.current && !paletteMenuRef.current.contains(e.target as Node)) {
        setPaletteOpenPath(null)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setPaletteOpenPath(null)
        paletteBtnRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [paletteOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIndexOpen(false)
        setPaletteOpenPath(null)
        setOpen((o) => !o)
      }
      if (
        e.key === '/' &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          e.target instanceof HTMLSelectElement ||
          (e.target instanceof HTMLElement && e.target.isContentEditable)
        )
      ) {
        e.preventDefault()
        setIndexOpen(false)
        setPaletteOpenPath(null)
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    /* Sticky safeguard: NEVER add overflow-* or transform on ancestors of <Outlet /> */
    <div className={cn('min-h-dvh text-silk', isHome ? 'bg-transparent' : 'bg-mask')}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-copper focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-[0.08em] focus:text-mask"
      >
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-[color-mix(in_oklab,var(--mask)_92%,transparent)] backdrop-blur-sm">
        <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-0 bottom-[-1px] h-px opacity-75" />
        <span
          key={location.pathname}
          aria-hidden
          className="silicon-shutter pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px]"
        />

        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <NavLink
              to="/"
              className="group flex min-h-[40px] shrink-0 items-center gap-2.5 pr-0.5 transition-colors"
              aria-label="Tracewise home"
            >
              <Logo />
              <span className="font-display text-[15.5px] font-[760] uppercase tracking-[0.06em] text-silk transition-colors group-hover:text-copper sm:text-[16px]">
                TRACEWISE
              </span>
              {isHome && (
                <span
                  aria-hidden
                  className="tnum hidden font-mono text-[10.5px] tracking-[0.08em] text-silk-dim lg:inline"
                >
                  // 2.0
                </span>
              )}
            </NavLink>

            {!isHome && routeCoord && (
              <>
                <span aria-hidden className="hidden h-4 w-px shrink-0 bg-line min-[420px]:block" />
                <span
                  aria-current="location"
                  className="hidden min-w-0 truncate font-mono text-[11px] uppercase tracking-[0.08em] text-silk-dim min-[420px]:inline"
                >
                  <span aria-hidden className="text-copper">
                    //
                  </span>{' '}
                  {routeCoord}
                </span>
                <span aria-hidden className="hidden h-4 w-px shrink-0 bg-line sm:block" />
                <Link
                  to="/"
                  className="hidden min-h-[40px] shrink-0 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-silk-dim transition-colors hover:text-copper sm:inline-flex"
                  aria-label="Back to 3D processor stack"
                >
                  <ArrowLeft className="size-3.5 shrink-0" aria-hidden />
                  <span>Stack</span>
                </Link>
              </>
            )}
          </div>

          {/* Borderless utility rail separated by 1px datum hairlines */}
          <div className="ml-auto flex shrink-0 items-center">
            <div ref={paletteMenuRef} className="relative">
              <button
                ref={paletteBtnRef}
                type="button"
                onClick={() => {
                  setOpen(false)
                  setIndexOpen(false)
                  setPaletteOpenPath((cur) => (cur === location.pathname ? null : location.pathname))
                }}
                aria-label={`Color palette: ${activePalette.name} (${activePalette.wadaId})`}
                aria-haspopup="menu"
                aria-expanded={paletteOpen}
                aria-controls="tracewise-palette-menu"
                title={`Palette: ${activePalette.name} (${activePalette.wadaId})`}
                className={cn(
                  'inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-2 border-0 bg-transparent px-2 text-silk-dim transition-colors hover:text-copper sm:px-2.5',
                  paletteOpen && 'text-copper',
                )}
              >
                <span aria-hidden className="inline-flex items-center gap-1">
                  <span
                    className="size-2 rounded-full ring-1 ring-line-strong"
                    style={{ backgroundColor: activePalette.swatches[1] }}
                  />
                  <span
                    className="size-2 rounded-full ring-1 ring-line-strong"
                    style={{ backgroundColor: activePalette.swatches[2] }}
                  />
                </span>
                <span className="ta-track-breathe hidden font-mono text-[11px] uppercase tracking-[0.08em] sm:inline">
                  {PALETTE_SHORT[activePalette.id]}
                </span>
                <ChevronDown
                  className={cn(
                    'size-3.5 shrink-0 opacity-75 transition-transform duration-200',
                    paletteOpen && 'rotate-180 opacity-100',
                  )}
                  aria-hidden
                />
              </button>

              {paletteOpen && (
                <div
                  id="tracewise-palette-menu"
                  role="menu"
                  aria-label="Sanzo Wada color palettes"
                  className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(296px,calc(100vw-24px))] overflow-hidden rounded-[2px] border border-line-strong bg-mask-raised text-silk shadow-[0_24px_64px_-20px_rgba(0,0,0,0.72)]"
                >
                  <span
                    aria-hidden
                    className="copper-bus pointer-events-none absolute inset-x-0 top-0 h-px opacity-90"
                  />
                  <div className="flex items-center justify-between border-b border-line bg-mask-sunken/70 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.09em] text-silk-dim">
                    <span>COLOR PALETTE</span>
                    <span className="tnum text-copper">5 WADA</span>
                  </div>
                  <div className="divide-y divide-line">
                    {PALETTES.map((p) => {
                      const isActive = p.id === activePalette.id
                      return (
                        <button
                          key={p.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isActive}
                          onClick={() => {
                            setPalette(p.id)
                            if (soundEnabled) playPaletteTick()
                            closePalette()
                          }}
                          className={cn(
                            'group flex min-h-[44px] w-full items-center gap-3 border-l-2 px-3 py-2 text-left transition-colors',
                            isActive
                              ? 'border-copper bg-mask-sunken/85 text-silk'
                              : 'border-transparent bg-transparent text-silk-dim hover:border-copper/60 hover:bg-mask-sunken/45 hover:text-silk',
                          )}
                        >
                          <span
                            aria-hidden
                            className="inline-flex h-5 w-9 shrink-0 overflow-hidden rounded-[1px] border border-line-strong"
                          >
                            {p.swatches.map((hex, i) => (
                              <span key={`${p.id}-${i}`} className="h-full flex-1" style={{ backgroundColor: hex }} />
                            ))}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-display text-[13.5px] font-[660] tracking-[-0.01em] text-silk transition-colors group-hover:text-copper">
                              {p.name}
                            </span>
                            <span className="tnum block font-mono text-[10px] uppercase tracking-[0.08em] text-silk-dim">
                              {p.wadaId} · {p.mode}
                            </span>
                          </span>
                          <span className="grid size-4 shrink-0 place-items-center">
                            {isActive && <Check className="size-3.5 text-copper" aria-hidden />}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <span aria-hidden className="h-4 w-px shrink-0 bg-line" />

            <button
              type="button"
              onClick={() => {
                closePalette()
                setOpen(false)
                setIndexOpen(true)
              }}
              aria-label="Open Atlas Index"
              aria-haspopup="dialog"
              aria-expanded={indexOpen}
              className={cn(
                'inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 border-0 bg-transparent px-2 text-silk-dim transition-colors hover:text-copper sm:px-2.5',
                indexOpen && 'text-copper',
              )}
            >
              <LayoutGrid className="size-4 shrink-0" aria-hidden />
              <span className="ta-track-breathe hidden font-mono text-[11px] uppercase tracking-[0.08em] sm:inline">
                Index
              </span>
            </button>

            <span aria-hidden className="h-4 w-px shrink-0 bg-line" />

            <button
              type="button"
              onClick={() => {
                closePalette()
                setIndexOpen(false)
                setOpen(true)
              }}
              aria-label="Search Tracewise"
              className={cn(
                'group inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-2 border-0 bg-transparent px-2 text-silk-dim transition-colors hover:text-copper sm:px-2.5',
                open && 'text-copper',
              )}
            >
              <Search className="size-4 shrink-0" aria-hidden />
              <span className="ta-track-breathe hidden font-mono text-[11px] uppercase tracking-[0.08em] md:inline">
                Search
              </span>
              <kbd className="hidden font-mono text-[10px] uppercase tracking-[0.06em] text-silk-dim/75 transition-colors group-hover:text-copper/90 lg:inline">
                Ctrl K
              </kbd>
            </button>

            <span aria-hidden className="h-4 w-px shrink-0 bg-line" />

            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled
                setAudioMuted(!next)
                toggleSound()
                if (next) playPaletteTick()
              }}
              aria-label={soundEnabled ? 'Mute tactile soundscape' : 'Enable tactile soundscape'}
              aria-pressed={soundEnabled}
              title={soundEnabled ? 'Tactile audio on — click to mute' : 'Enable subtle tactile audio'}
              className={cn(
                'inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 border-0 bg-transparent px-2 text-silk-dim transition-colors hover:text-copper',
                soundEnabled && 'text-copper',
              )}
            >
              {soundEnabled ? <Volume2 className="size-4 shrink-0" aria-hidden /> : <VolumeX className="size-4 shrink-0" aria-hidden />}
              <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.08em] xl:inline">
                {soundEnabled ? 'Sound' : 'Muted'}
              </span>
            </button>

            <span aria-hidden className="h-4 w-px shrink-0 bg-line" />

            <button
              type="button"
              onClick={toggleAmbient}
              aria-label={ambientPaused ? 'Resume 3D motion' : 'Pause 3D motion'}
              aria-pressed={ambientPaused}
              title={ambientPaused ? 'Resume 3D motion' : 'Pause 3D motion'}
              className={cn(
                'grid min-h-[40px] min-w-[40px] place-items-center border-0 bg-transparent px-2 text-silk-dim transition-colors hover:text-copper',
                ambientPaused && 'text-copper',
              )}
            >
              {ambientPaused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      <main id="main" className={cn('relative z-10 pt-14', isHome && 'bg-transparent')}>
        <div key={location.pathname} className={isHome ? undefined : 'tw-page-in'}>
          <Outlet />
        </div>
      </main>

      <AtlasIndexDrawer open={indexOpen} onOpenChange={setIndexOpen} />
      <CommandPalette open={open} onOpenChange={setOpen} />
      <ScrollRestoration />
    </div>
  )
}

function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" role="img" aria-hidden className="shrink-0">
      <title>Tracewise 5-layer silicon wafer stack</title>
      {/* L0 Package Substrate — quiet base slate wafer */}
      <polygon
        points="12,17.2 21,19.4 12,21.6 3,19.4"
        fill="var(--line-strong)"
        fillOpacity="0.34"
        stroke="var(--silk-dim)"
        strokeOpacity="0.48"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      {/* L1 Silicon Interposer — slate routing wafer */}
      <polygon
        points="12,13.6 21,15.8 12,18 3,15.8"
        fill="var(--line-strong)"
        fillOpacity="0.46"
        stroke="var(--silk-dim)"
        strokeOpacity="0.6"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      {/* L2 Execution Core Die — Antwarp Blue (#007190) optical dielectric middle bar */}
      <polygon
        points="12,10 21,12.2 12,14.4 3,12.2"
        fill="var(--tin)"
        fillOpacity="0.92"
        stroke="var(--signal)"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      {/* L3 I/O Fabric Mesh — upper slate wafer */}
      <polygon
        points="12,6.4 21,8.6 12,10.8 3,8.6"
        fill="var(--line-strong)"
        fillOpacity="0.54"
        stroke="var(--silk-dim)"
        strokeOpacity="0.68"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      {/* L4 Tensor Array & IHS — warm silicon copper (#f3a257) active top bar */}
      <polygon
        points="12,2.6 21,4.8 12,7 3,4.8"
        fill="var(--copper)"
        stroke="var(--copper-bright)"
        strokeWidth="0.95"
        strokeLinejoin="round"
        className="transition-transform duration-200 group-hover:-translate-y-[0.75px]"
      />
    </svg>
  )
}
