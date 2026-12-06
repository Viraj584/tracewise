import { Check, Palette } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getThemeMeta, THEMES, useTheme, type ThemeMeta } from '@/lib/theme'
import { cn } from '@/lib/utils'

const DARK_THEMES = THEMES.filter((t) => t.scheme === 'dark')
const LIGHT_THEMES = THEMES.filter((t) => t.scheme === 'light')

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const current = getThemeMeta(theme)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onPointerDown)
    }
  }, [open])

  const pick = (id: ThemeMeta['id']) => {
    setTheme(id)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Board color theme: ${current.name}. Open theme picker`}
        title={`Theme: ${current.name}`}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex h-9 items-center gap-2 rounded-[4px] border bg-mask-sunken/60 px-2.5 text-sm text-silk-dim transition-colors hover:border-copper/60 hover:text-silk',
          open ? 'border-copper text-silk' : 'border-line',
        )}
      >
        <span
          aria-hidden
          className="relative grid size-4 place-items-center rounded-[3px] border border-white/20"
          style={{ backgroundColor: current.swatch.mask }}
        >
          <span className="size-1.5 rounded-full" style={{ backgroundColor: current.swatch.copper }} />
        </span>
        <Palette className="size-3.5 sm:hidden" aria-hidden />
        <span className="hidden whitespace-nowrap font-mono text-[11px] tracking-[0.04em] lg:inline">{current.code}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="PCB soldermask themes"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(320px,calc(100vw-24px))] overflow-hidden rounded-[6px] border border-line-strong bg-mask-raised shadow-[0_24px_56px_-18px_rgba(0,0,0,0.65)]"
        >
          <div className="border-b border-line bg-mask-sunken/70 px-3.5 py-2.5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-copper">Soldermask finish</p>
            <p className="text-[12.5px] text-silk-dim">Pick a board palette for studying</p>
          </div>

          <div className="max-h-[70vh] space-y-3 overflow-y-auto p-2.5">
            <div>
              <p className="px-2 pb-1 font-mono text-[10px] uppercase tracking-[0.08em] text-silk-dim">Dark boards</p>
              <div className="space-y-1">
                {DARK_THEMES.map((t) => (
                  <ThemeOption key={t.id} meta={t} active={t.id === current.id} onSelect={() => pick(t.id)} />
                ))}
              </div>
            </div>

            <div className="border-t border-line/70 pt-2.5">
              <p className="px-2 pb-1 font-mono text-[10px] uppercase tracking-[0.08em] text-silk-dim">Light fab sheets</p>
              <div className="space-y-1">
                {LIGHT_THEMES.map((t) => (
                  <ThemeOption key={t.id} meta={t} active={t.id === current.id} onSelect={() => pick(t.id)} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ThemeOption({ meta, active, onSelect }: { meta: ThemeMeta; active: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-3 rounded-[4px] border px-2.5 py-2 text-left transition-colors',
        active ? 'border-copper/70 bg-mask/80 text-silk' : 'border-transparent text-silk hover:bg-mask/45',
      )}
    >
      {/* Mini PCB swatch with diagonal trace & solder pad */}
      <span
        aria-hidden
        className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-[4px] border"
        style={{ backgroundColor: meta.swatch.mask, borderColor: meta.swatch.copper + '66' }}
      >
        <svg viewBox="0 0 32 32" className="size-full">
          <path d="M4 24h9l7-7h8" fill="none" stroke={meta.swatch.copper} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M4 11h6l4 4" fill="none" stroke={meta.swatch.copper} strokeWidth="1.6" strokeOpacity="0.65" strokeLinecap="round" />
          <circle cx="26" cy="17" r="2.6" fill={meta.swatch.silk} />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-[14px] font-semibold leading-tight">{meta.name}</span>
          <span className="shrink-0 font-mono text-[10px] text-silk-dim">{meta.code}</span>
        </span>
        <span className="block truncate text-[12px] text-silk-dim">{meta.blurb}</span>
      </span>
      {active && <Check className="size-4 shrink-0 text-copper-bright" aria-hidden />}
    </button>
  )
}
