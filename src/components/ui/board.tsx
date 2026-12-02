import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * A mounting hole / via. Purely decorative, so it never enters the accessibility tree.
 * Position it with the `className` you pass (it is absolutely positioned).
 */
export function Via({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute size-2 rounded-full border border-copper/45 bg-mask-deep shadow-[inset_0_0_0_2px_var(--mask)]',
        className,
      )}
    />
  )
}

/**
 * The raised panel every page header sits on: a lit top bevel, a drill field that fades
 * before it reaches the text, four corner vias, and a short copper bus along the top edge.
 * Reads as a silkscreen legend plate on a board, not as a generic card.
 */
export function BoardPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('board-panel relative overflow-hidden rounded-[6px] border border-line', className)}>
      <span aria-hidden className="board-drill pointer-events-none absolute inset-x-0 top-0 h-24" />
      <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-8 top-0 h-px" />
      <Via className="left-2.5 top-2.5" />
      <Via className="right-2.5 top-2.5" />
      <Via className="bottom-2.5 left-2.5" />
      <Via className="bottom-2.5 right-2.5" />
      <div className="relative">{children}</div>
    </div>
  )
}

/**
 * A section heading with a copper trace under it: a straight run, then a 90-degree bend
 * down into a via. Use instead of a bare h2 when a page has several grouped sections.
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
    <div className={cn('mb-5', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={id} className={cn('text-[19px] font-[720] [font-stretch:88%]', titleClassName)}>
          {title}
        </h2>
        {note && <p className="text-[14.5px] text-silk-dim">{note}</p>}
      </div>
      <div aria-hidden className="relative mt-2 h-px bg-line">
        <span className="absolute inset-y-0 left-0 w-20 bg-copper/70" />
        <span className="absolute -top-[3px] left-20 size-[7px] rounded-full border-2 border-copper bg-mask" />
      </div>
    </div>
  )
}

/**
 * One line of a board legend: a silkscreen key on the left, its value on the right.
 * Mono and letter-spaced because this is board vernacular, not a generic data label.
 */
export function LegendRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-line/70 py-1.5 last:border-b-0">
      <span className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-silk-dim">{label}</span>
      <span className="font-mono text-[13px] text-silk">{value}</span>
    </div>
  )
}
