import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Minimal architectural registration crosshair (+). Purely decorative.
 */
export function Via({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute size-2 text-copper/70 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-current',
        className,
      )}
    />
  )
}

/**
 * Zero-box open architectural band: horizontal top & bottom 1px datum hairlines with
 * a quiet copper specular accent — no side walls, no rounded card box, no drop shadows.
 */
export function BoardPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('relative border-y border-line bg-transparent', className)}>
      <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-0 top-0 h-px opacity-65" />
      <div className="relative">{children}</div>
    </div>
  )
}

/**
 * Precision section divider: open 1px hairline rule with leading copper-gold segment
 * and Antwarp Blue diamond registration node.
 */
export function SectionRule({
  id,
  title,
  note,
  titleClassName,
  className,
}: {
  id?: string
  title: ReactNode
  note?: ReactNode
  titleClassName?: string
  className?: string
}) {
  return (
    <div className={cn('mb-6', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={id} className={cn('text-[20px] font-[720] tracking-[-0.015em] [font-stretch:88%]', titleClassName)}>
          {title}
        </h2>
        {note && <p className="font-mono text-[12.5px] text-silk-dim">{note}</p>}
      </div>
      <div aria-hidden className="relative mt-2.5 h-px bg-line">
        <span className="absolute inset-y-0 left-0 w-24 bg-copper" />
        <span className="absolute -top-[3px] left-24 size-[7px] rotate-45 border border-signal bg-mask" />
      </div>
    </div>
  )
}

/**
 * Monospace telemetry datum row: uppercase tracked key on the left, tabular value on the right.
 */
export function LegendRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-line py-2 last:border-b-0">
      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim">{label}</span>
      <span className="tnum font-mono text-[12.5px] font-medium text-silk">{value}</span>
    </div>
  )
}
