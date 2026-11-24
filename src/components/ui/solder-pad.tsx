import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

/**
 * The completion control. A bare copper ring that "solders" (fills with tin) when done.
 * Use for every lesson / node / section checkbox in the app.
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
      onClick={() => toggle(id)}
      className={cn('relative grid size-6 shrink-0 place-items-center rounded-full', className)}
    >
      <span className="absolute inset-0 rounded-full border-2 border-copper" />
      {/* plain CSS transition: dozens of these render per page, so no per-pad animation component */}
      <span
        className={cn(
          'size-[14px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff_0,var(--tin)_45%,#6f7a76_100%)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none',
          done ? 'scale-100 opacity-100' : 'scale-[.2] opacity-0',
        )}
      />
    </button>
  )
}
