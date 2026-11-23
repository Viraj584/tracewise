import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Corner mounting vias and soldermask substrate wrapper for HTML+SVG hardware boards.
 */
export function BoardSurface({
  designator,
  subtitle,
  status,
  className,
  children,
}: {
  designator: string
  subtitle?: string
  status?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('coa-board relative overflow-hidden rounded-[6px] border border-line-strong bg-mask', className)}>
      <span className="coa-corner-via coa-corner-tl" aria-hidden="true" />
      <span className="coa-corner-via coa-corner-tr" aria-hidden="true" />
      <span className="coa-corner-via coa-corner-bl" aria-hidden="true" />
      <span className="coa-corner-via coa-corner-br" aria-hidden="true" />

      <div className="relative z-1 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-mask-sunken/70 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="shrink-0 rounded-[3px] border border-line-strong bg-chip px-1.5 py-0.5 font-mono text-[11px] font-semibold text-copper-bright">
            {designator}
          </span>
          {subtitle && (
            <span className="truncate font-body text-xs text-silk-dim">
              {subtitle}
            </span>
          )}
        </div>
        {status && <div className="flex items-center gap-2">{status}</div>}
      </div>

      <div className="relative z-1 p-4 sm:p-5">
        {children}
      </div>
    </div>
  )
}

/**
 * Standalone responsive SVG PCB canvas with soldermask grid and corner mounting vias.
 */
export function PcbSvg({
  viewBox,
  title,
  className,
  children,
}: {
  viewBox: string
  title: string
  className?: string
  children: ReactNode
}) {
  const rawId = useId()
  const patternId = `coa-grid-${rawId.replace(/:/g, '')}`
  const parts = viewBox.split(/\s+/).map(Number)
  const w = parts[2] || 560
  const h = parts[3] || 300
  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={title}
      className={cn('block w-full select-none', className)}
    >
      <title>{title}</title>
      <defs>
        <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="0.85" fill="var(--line)" />
        </pattern>
      </defs>
      <rect x="0" y="0" width={w} height={h} rx="4" fill="var(--mask-sunken)" />
      <rect x="0" y="0" width={w} height={h} rx="4" fill={`url(#${patternId})`} />
      <rect
        x="4"
        y="4"
        width={w - 8}
        height={h - 8}
        rx="3"
        fill="none"
        stroke="var(--line)"
        strokeWidth="1"
      />
      {children}
    </svg>
  )
}

/**
 * Status pill styled like a soldered pad / LED indicator on silkscreen.
 */
export function PadBadge({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: 'neutral' | 'copper' | 'tin' | 'led'
  children: ReactNode
  className?: string
}) {
  const toneClass = {
    neutral: 'border-line-strong bg-mask-sunken text-silk-dim',
    copper: 'border-copper bg-copper/15 text-copper-bright',
    tin: 'border-tin bg-tin/15 text-tin',
    led: 'border-led bg-led/15 text-led',
  }[tone]
  const dotClass = {
    neutral: 'bg-line-strong',
    copper: 'bg-copper-bright',
    tin: 'bg-tin',
    led: 'bg-led',
  }[tone]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[3px] border px-2 py-0.5 font-body text-xs font-medium',
        toneClass,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', dotClass)} aria-hidden="true" />
      {children}
    </span>
  )
}
