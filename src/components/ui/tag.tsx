import type { ComponentProps } from 'react'
import type { Level } from '@/content/schema'
import { cn } from '@/lib/utils'

/** Small factual tag: level, exam marker, language family. Sentence case, no all-caps. */
export function Tag({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[3px] border border-line px-1.5 py-px text-[12.5px] leading-5 text-silk-dim',
        className,
      )}
      {...props}
    />
  )
}

const levelLabel: Record<Level, string> = {
  foundation: 'Foundation',
  core: 'Core',
  advanced: 'Advanced',
  expert: 'Expert',
}
/** Level shown as filled pads: 1–4 of 4. */
export function LevelTag({ level, className }: { level: Level; className?: string }) {
  const n = { foundation: 1, core: 2, advanced: 3, expert: 4 }[level]
  return (
    <Tag className={className} title={levelLabel[level]}>
      <span aria-hidden className="flex gap-[3px]">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={cn('size-[6px] rounded-full', i <= n ? 'bg-copper' : 'border border-line-strong')} />
        ))}
      </span>
      {levelLabel[level]}
    </Tag>
  )
}
