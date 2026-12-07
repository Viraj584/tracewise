import { Tabs as T } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export const Tabs = T.Root
export function TabsList({ className, ...p }: ComponentProps<typeof T.List>) {
  return <T.List className={cn('flex gap-1 border-b border-line', className)} {...p} />
}
export function TabsTrigger({ className, ...p }: ComponentProps<typeof T.Trigger>) {
  return (
    <T.Trigger
      className={cn(
        '-mb-px whitespace-nowrap border-b-2 border-transparent px-3 py-2 font-mono text-[13px] tracking-[0.02em] text-silk-dim transition-colors hover:text-silk data-[state=active]:border-copper-bright data-[state=active]:text-silk',
        className,
      )}
      {...p}
    />
  )
}
/** Inactive panels that stay mounted (forceMount) are hidden with CSS; Radix leaves them visible. */
export function TabsContent({ className, ...p }: ComponentProps<typeof T.Content>) {
  return <T.Content className={cn('data-[state=inactive]:hidden', className)} {...p} />
}
