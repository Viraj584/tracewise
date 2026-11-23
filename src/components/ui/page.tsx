import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Standard reading-page header. Title in display face, lede ≤ 64ch. */
export function PageHeader({ title, lede, aside, className }: { title: ReactNode; lede?: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-6 pb-8 pt-10', className)}>
      <div className="max-w-[64ch]">
        <h1 className="text-[clamp(2.2rem,5vw,3.6rem)] font-[750] tracking-[-0.02em] [font-stretch:80%]">{title}</h1>
        {lede && <p className="mt-3 text-[18px] text-silk-dim">{lede}</p>}
      </div>
      {aside}
    </header>
  )
}

export function Prose({ className, ...p }: React.ComponentProps<'div'>) {
  return <div className={cn('max-w-[72ch] [&_p]:my-3 [&_a]:text-copper [&_a:hover]:underline', className)} {...p} />
}
