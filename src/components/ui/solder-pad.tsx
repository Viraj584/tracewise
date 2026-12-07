import { playCompletionChime } from '@/features/igloo/sound-engine'
import { useWorldStore } from '@/features/igloo/world-store'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

/**
 * Completion toggle node: precision crystalline facet that locks and illuminates when completed.
 * Preserves SolderPad export name & useProgress storage keys across every lesson/roadmap/algorithm page.
 */
export function SolderPad({ id, label, className }: { id: string; label: string; className?: string }) {
  const done = useProgress((s) => id in s.done)
  const toggle = useProgress((s) => s.toggle)
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={done ? `Mark "${label}" as not done` : `Mark "${label}" as done`}
      onClick={() => {
        const willBeDone = !done
        toggle(id)
        if (willBeDone && useWorldStore.getState().soundEnabled) {
          playCompletionChime()
        }
      }}
      className={cn('relative grid size-6 shrink-0 place-items-center rounded-[2px]', className)}
    >
      <span
        className={cn(
          'absolute inset-0.5 rotate-45 rounded-[1px] border transition-colors duration-200',
          done ? 'border-ok/80 bg-ok/15' : 'border-copper/70 bg-mask-sunken hover:border-copper-bright',
        )}
      />
      <span
        className={cn(
          'size-2.5 rotate-45 rounded-[1px] bg-ok transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.2,0.9,0.2,1)] motion-reduce:transition-none',
          done ? 'scale-100 opacity-100' : 'scale-[0.2] opacity-0',
        )}
      />
    </button>
  )
}
