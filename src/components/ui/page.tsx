import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { BoardPanel } from './board'

/**
 * Standard reading-page header: a silkscreen legend plate carrying the title and lede,
 * with a copper trace that runs under the text and bends down into a via.
 */
export function PageHeader({
  title,
  lede,
  aside,
  className,
}: {
  title: ReactNode
  lede?: ReactNode
  aside?: ReactNode
  className?: string
}) {
  return (
    <BoardPanel className={cn('mb-9 mt-8', className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 px-5 pb-7 pt-8 md:px-8 md:pb-8 md:pt-9">
        <div className="max-w-[64ch]">
          <h1 className="text-[clamp(2.2rem,5vw,3.6rem)] font-[750] tracking-[-0.02em] [font-stretch:80%]">{title}</h1>
          {lede && <p className="mt-3 max-w-[64ch] text-[18px] leading-relaxed text-silk-dim">{lede}</p>}
        </div>
        {aside}
      </div>
      <div aria-hidden className="relative h-[2px] bg-line/60">
        <span className="absolute inset-y-0 left-0 w-[42%] bg-copper/80" />
        <span className="absolute -top-[4px] left-[42%] size-[9px] rounded-full border-2 border-copper bg-mask" />
      </div>
    </BoardPanel>
  )
}

export function Prose({ className, ...p }: React.ComponentProps<'div'>) {
  return <div className={cn('max-w-[72ch] [&_p]:my-3 [&_a]:text-copper [&_a:hover]:underline', className)} {...p} />
}
