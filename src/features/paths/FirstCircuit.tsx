import { useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

const lessons = [
  ['coa:fundamentals:bases', '/coa/fundamentals/bases', 'Read numbers in binary'],
  ['coa:fundamentals:logic', '/coa/fundamentals/logic', 'Add two bits with logic gates'],
  ['coa:fundamentals:stored-program', '/coa/fundamentals/stored-program', 'Follow an instruction through a CPU'],
] as const

export function FirstCircuit() {
  const [value, setValue] = useState(0)
  const done = useProgress((s) => s.done)
  return (
    <div className="path-signal">
      <h2 className="font-display text-3xl font-[700]">What is a bit?</h2>
      <p className="mt-2 max-w-[48ch] text-silk-dim">
        A bit is a switch. Off means 0 and on means 1. Each switch below adds its value when it’s on. Can you make 9?
      </p>
      <div className="my-5 flex items-center gap-2 sm:gap-3">
        {[8, 4, 2, 1].map((bit) => (
          <button key={bit} type="button" aria-label={`Add ${bit}`} aria-pressed={Boolean(value & bit)}
            onClick={() => setValue(value ^ bit)}
            className={cn('flex min-h-16 min-w-11 flex-col items-center justify-center border-y font-mono transition-colors sm:w-14',
              value & bit ? 'border-copper bg-copper/10 text-copper-bright' : 'border-line-strong hover:border-copper')}>
            <span className="text-2xl">{value & bit ? 1 : 0}</span>
            <span className="text-xs text-silk-dim">+{bit}</span>
          </button>
        ))}
        <output aria-live="polite" className="font-mono text-xl sm:px-2 sm:text-2xl">= {value}</output>
        <button type="button" aria-label="Reset bits" onClick={() => setValue(0)}
          className="grid size-11 place-items-center text-silk-dim hover:text-copper">
          <RotateCcw className="size-4" aria-hidden />
        </button>
      </div>
      <p aria-live="polite" className="mb-4 text-sm text-copper-bright">
        {value === 9 ? 'Exactly! 1001 in binary means 8 + 1.' : 'Try switching on the first and last bits.'}
      </p>
      <ol className="path-steps">
        {lessons.map(([key, url, title]) => (
          <li key={key}>
            <Link viewTransition to={url} className="inline-flex min-h-11 items-center gap-2 hover:text-copper">
              {title}{key in done && <Check className="size-4 text-ok" aria-label="Completed" />}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
