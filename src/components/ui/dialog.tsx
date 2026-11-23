import { Dialog as D } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export const Dialog = D.Root
export const DialogTrigger = D.Trigger
export const DialogTitle = D.Title
export const DialogDescription = D.Description
export const DialogClose = D.Close
export function DialogContent({ className, children, ...p }: ComponentProps<typeof D.Content>) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-[color-mix(in_oklab,var(--mask)_70%,transparent)] backdrop-blur-[2px]" />
      <D.Content
        className={cn(
          'fixed left-1/2 top-[12vh] z-50 w-[min(640px,calc(100vw-32px))] -translate-x-1/2 rounded-[6px] border border-line-strong bg-mask-raised shadow-[0_24px_60px_-20px_rgba(0,0,0,.6)]',
          className,
        )}
        {...p}
      >
        {children}
      </D.Content>
    </D.Portal>
  )
}
