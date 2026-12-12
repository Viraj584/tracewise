import type { Level } from '@/content/schema'
import { cn } from '@/lib/utils'
import { levels } from './level'

export function LevelPicker({ level, onChange }: { level: Level; onChange: (value: Level) => void }) {
  return (
    <fieldset aria-label="Starting level" className="flex min-w-0 flex-wrap justify-between gap-x-1 border-b sm:justify-start border-line sm:gap-x-6">
      {(Object.keys(levels) as Level[]).map((value) => (
        <button key={value} type="button" aria-pressed={level === value} onClick={() => onChange(value)}
          className={cn('min-h-11 min-w-11 border-b-2 text-sm font-semibold transition-colors sm:text-base',
            level === value ? 'border-copper text-copper-bright' : 'border-transparent text-silk-dim hover:text-silk')}>
          {levels[value]}
        </button>
      ))}
    </fieldset>
  )
}
