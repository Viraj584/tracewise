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
      <D.Overlay className="fixed inset-0 z-50 bg-[color-mix(in_oklab,var(--mask)_80%,transparent)]" />
      <D.Content
        className={cn(
          'fixed left-1/2 top-[11vh] z-50 w-[min(660px,calc(100vw-32px))] -translate-x-1/2 overflow-hidden rounded-[4px] border border-line-strong bg-mask-raised shadow-[0_28px_72px_-24px_rgba(0,0,0,0.85)]',
          className,
        )}
        {...p}
      >
        <span aria-hidden className="glacial-bus pointer-events-none absolute inset-x-4 top-0 h-px opacity-80" />
        {children}
      </D.Content>
    </D.Portal>
  )
}
