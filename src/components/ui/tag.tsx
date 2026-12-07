import type { ComponentProps } from 'react'
import type { Level } from '@/content/schema'
import { cn } from '@/lib/utils'

/** Minimal unboxed factual metadata tag: clean monospace with subtle hairline accent. */
export function Tag({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border-b border-line pb-px font-mono text-[11.5px] leading-5 text-silk-dim',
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

/** Borderless difficulty indicator: 4 fine vertical signal ticks + monospace label. */
export function LevelTag({ level, className }: { level: Level; className?: string }) {
  const n = { foundation: 1, core: 2, advanced: 3, expert: 4 }[level]
  return (
    <span
      className={cn('inline-flex items-center gap-2 font-mono text-[11.5px] text-silk-dim', className)}
      title={levelLabel[level]}
    >
      <span aria-hidden className="flex gap-[2px]">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn('h-[9px] w-[3px]', i <= n ? 'bg-copper' : 'bg-line')}
          />
        ))}
      </span>
      {levelLabel[level]}
    </span>
  )
}
