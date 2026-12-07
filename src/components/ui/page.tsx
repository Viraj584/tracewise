import type { ReactNode } from 'react'
import { DatumRule, LithoFiducial, WaferCornerWatermark } from '@/features/igloo/SiliconDecor'
import { cn } from '@/lib/utils'

/**
 * Decorative open-air architectural page header: silicon-lithography fiducial mark,
 * subtle right-edge wafer trace watermark, display heading, lede, and calibrated datum rule.
 * Zero enclosed card walls.
 */
export function PageHeader({
  title,
  lede,
  aside,
  code,
  className,
}: {
  title: ReactNode
  lede?: ReactNode
  aside?: ReactNode
  code?: string
  className?: string
}) {
  return (
    <header className={cn('relative mb-10 pt-10 md:pt-12', className)}>
      <WaferCornerWatermark className="absolute right-0 top-6 hidden h-24 w-44 opacity-55 lg:block" />
      <LithoFiducial code={code ?? 'DIE // MODULE SPEC'} className="mb-3" />
      <div className="relative flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pb-7">
        <div className="max-w-[66ch]">
          <h1 className="text-[clamp(2.3rem,5vw,3.75rem)] font-[750] tracking-[-0.028em] [font-stretch:82%]">{title}</h1>
          {lede && <p className="mt-3 max-w-[64ch] text-[17.5px] leading-relaxed text-silk-dim">{lede}</p>}
        </div>
        {aside}
      </div>
      <DatumRule accentWidth="32%" />
    </header>
  )
}

export function Prose({ className, ...p }: React.ComponentProps<'div'>) {
  return <div className={cn('max-w-[72ch] [&_p]:my-3 [&_a]:text-copper-bright [&_a:hover]:underline', className)} {...p} />
}
