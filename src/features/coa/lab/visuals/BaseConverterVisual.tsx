import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { Inputs, Step } from '../model'
import { BoardSurface, PadBadge } from './pcbPrimitives'

interface DivisionRung {
  stepIndex: number
  dividend: string
  quotient: string
  remainder: string
}

interface FractionRung {
  stepIndex: number
  product: string
  digit: string
  nextFraction: string
}

export function BaseConverterVisual({
  steps,
  position,
  inputs,
}: {
  steps: Step[]
  position: number
  inputs: Inputs
}) {
  const reduced = Boolean(useReducedMotion())
  const { divRungs, fracRungs, initialInt, initialFrac, finalResult, isDone } = useMemo(() => {
    const dRungs: DivisionRung[] = []
    const fRungs: FractionRung[] = []
    const initInt = String(steps[0]?.state.Integer ?? '0')
    const initFrac = String(steps[0]?.state.Fraction ?? '0/1')

    for (let i = 1; i <= position; i++) {
      const s = steps[i]
      if (!s) break
      if (s.action.startsWith('Divide ')) {
        const match = /^Divide (\d+) by/.exec(s.action)
        dRungs.push({
          stepIndex: i,
          dividend: match ? match[1] : String(s.state.Quotient ?? ''),
          quotient: String(s.state.Quotient ?? '0'),
          remainder: String(s.state.Remainder ?? '0'),
        })
      } else if (s.action.startsWith('Multiply the fraction')) {
        const resStr = String(s.state.Result ?? '')
        const afterDot = resStr.split('.')[1] ?? ''
        fRungs.push({
          stepIndex: i,
          product: String(s.state.Product ?? ''),
          digit: afterDot.slice(-1),
          nextFraction: String(s.state.Fraction ?? ''),
        })
      }
    }

    const done = position === steps.length - 1
    const latestResult =
      done
        ? String(steps[position]?.state.Result ?? '')
        : String(steps[position]?.state.Result ?? '')

    return {
      divRungs: dRungs,
      fracRungs: fRungs,
      initialInt: initInt,
      initialFrac: initFrac,
      finalResult: latestResult,
      isDone: done,
    }
  }, [steps, position])

  const hasFraction = !initialFrac.startsWith('0/')
  const assembledInt = divRungs
    .map((r) => r.remainder)
    .reverse()
    .join('')
  const assembledFrac = fracRungs.map((r) => r.digit).join('')
  const isNegative = inputs.value.trim().startsWith('-')

  return (
    <BoardSurface
      designator="U1 BASE"
      subtitle={`Base ${inputs.from} to base ${inputs.to} conversion`}
      status={
        <>
          <PadBadge tone="neutral">Input: {inputs.value.trim()} ({inputs.from})</PadBadge>
          <PadBadge tone={isDone ? 'tin' : 'copper'}>
            Base {inputs.to}
          </PadBadge>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Split banner */}
        <div className="flex flex-wrap items-center gap-3 rounded-[4px] border border-line bg-mask-sunken/80 px-3 py-2 text-xs">
          <span className="font-body text-silk-dim">Decimal value split:</span>
          <span className="rounded-[3px] border border-copper/50 bg-chip px-2 py-0.5 font-mono text-copper-bright">
            Integer = {initialInt}
          </span>
          {hasFraction && (
            <span className="rounded-[3px] border border-tin/50 bg-chip px-2 py-0.5 font-mono text-tin">
              Fraction = {initialFrac}
            </span>
          )}
        </div>

        <div className={cn('grid gap-4', hasFraction ? 'lg:grid-cols-[1.15fr_1fr]' : 'grid-cols-1')}>
          {/* Repeated-division ladder */}
          <div className="rounded-[4px] border border-line-strong bg-mask-raised/70 p-3.5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-copper">
                DIVISION LADDER (÷ {inputs.to})
              </span>
              <span className="font-body text-xs text-silk-dim">
                Read remainders bottom-up
              </span>
            </div>

            {divRungs.length === 0 ? (
              <div className="rounded-[3px] border border-dashed border-line-strong bg-mask-sunken/60 px-3 py-4 font-mono text-xs text-silk-dim">
                Ready to divide {initialInt} by {inputs.to}…
              </div>
            ) : (
              <div className="flex items-stretch gap-3">
                {/* Ladder column */}
                <div className="flex min-w-0 flex-1 flex-col font-mono text-xs sm:text-sm">
                  {divRungs.map((rung, idx) => {
                    const active = rung.stepIndex === position
                    return (
                      <motion.div
                        key={rung.stepIndex}
                        initial={reduced ? false : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduced ? 0 : 0.22 }}
                        className="flex items-center"
                      >
                        {/* Divisor */}
                        <span className="w-8 shrink-0 pr-2 text-right text-copper">
                          {inputs.to}
                        </span>
                        {/* Dividend inside L-bracket */}
                        <div
                          className={cn(
                            'flex min-w-0 flex-1 items-center justify-between gap-2 border-b border-l px-2.5 py-1.5',
                            active
                              ? 'border-copper-bright bg-copper/10 text-silk'
                              : 'border-line-strong bg-chip/70 text-chip-ink',
                          )}
                        >
                          <span className="truncate font-semibold">{rung.dividend}</span>
                          <span className="shrink-0 text-[11px] text-silk-dim">
                            q={rung.quotient}
                          </span>
                        </div>
                        {/* Horizontal trace to remainder pad */}
                        <span
                          className={cn(
                            'h-0.5 w-4 shrink-0',
                            active ? 'bg-copper-bright' : 'bg-copper/50',
                          )}
                          aria-hidden="true"
                        />
                        {/* Remainder pad */}
                        <span
                          className={cn(
                            'inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full border px-1.5 text-xs font-bold',
                            active
                              ? 'border-copper-bright bg-copper/25 text-copper-bright'
                              : 'border-tin bg-tin/15 text-tin',
                          )}
                          title={idx === 0 ? 'Least significant digit' : idx === divRungs.length - 1 ? 'Most significant digit' : undefined}
                        >
                          {rung.remainder}
                        </span>
                      </motion.div>
                    )
                  })}
                  {/* Terminal 0 quotient */}
                  {divRungs[divRungs.length - 1]?.quotient === '0' && (
                    <div className="flex items-center">
                      <span className="w-8 shrink-0" />
                      <div className="px-2.5 py-1 text-xs text-silk-dim">0 (done)</div>
                    </div>
                  )}
                </div>

                {/* Vertical bottom-up read arrow */}
                <div className="flex shrink-0 flex-col items-center justify-between py-1">
                  <span className="font-mono text-[10px] font-semibold text-copper-bright">
                    ▲ MSB
                  </span>
                  <div className="my-1 w-0.5 flex-1 bg-copper" aria-hidden="true" />
                  <span className="font-mono text-[10px] text-silk-dim">LSB</span>
                </div>
              </div>
            )}
          </div>

          {/* Fractional multiplication stack (shown when numeral has a fraction) */}
          {hasFraction && (
            <div className="rounded-[4px] border border-line-strong bg-mask-raised/70 p-3.5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-tin">
                  FRACTION STACK (× {inputs.to})
                </span>
                <span className="font-body text-xs text-silk-dim">Read top-down</span>
              </div>

              {fracRungs.length === 0 ? (
                <div className="rounded-[3px] border border-dashed border-line-strong bg-mask-sunken/60 px-3 py-4 font-mono text-xs text-silk-dim">
                  Waiting for integer ladder to finish…
                </div>
              ) : (
                <div className="flex items-stretch gap-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5 font-mono text-xs">
                    {fracRungs.map((rung) => {
                      const active = rung.stepIndex === position
                      return (
                        <motion.div
                          key={rung.stepIndex}
                          initial={reduced ? false : { opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: reduced ? 0 : 0.2 }}
                          className={cn(
                            'flex items-center justify-between gap-2 rounded-[3px] border px-2.5 py-1.5',
                            active
                              ? 'border-copper-bright bg-copper/10 text-silk'
                              : 'border-line bg-chip/70 text-chip-ink',
                          )}
                        >
                          <span className="truncate text-silk-dim">{rung.product}</span>
                          <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full border border-tin bg-tin/15 px-1.5 font-bold text-tin">
                            {rung.digit}
                          </span>
                        </motion.div>
                      )
                    })}
                  </div>
                  <div className="flex shrink-0 flex-col items-center justify-between py-1">
                    <span className="font-mono text-[10px] text-silk-dim">1st</span>
                    <div className="my-1 w-0.5 flex-1 bg-tin/70" aria-hidden="true" />
                    <span className="font-mono text-[10px] font-semibold text-tin">▼</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Assembled result bus */}
        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-3 rounded-[4px] border px-3.5 py-2.5',
            isDone ? 'border-tin bg-mask-sunken' : 'border-line-strong bg-mask-sunken/80',
          )}
        >
          <span className="font-body text-sm text-silk-dim">
            {isDone ? `Converted result (base ${inputs.to})` : 'Assembling digits'}
          </span>
          <div className="flex flex-wrap items-center gap-0.5 font-mono text-base font-bold">
            {isDone ? (
              <span className="text-tin">{finalResult}</span>
            ) : (
              <>
                {isNegative && <span className="text-led">-</span>}
                <span className="text-copper-bright">{assembledInt || '…'}</span>
                {assembledFrac && (
                  <>
                    <span className="text-silk-dim">.</span>
                    <span className="text-tin">{assembledFrac}</span>
                  </>
                )}
              </>
            )}
            <sub className="ml-1 text-[11px] font-normal text-silk-dim">{inputs.to}</sub>
          </div>
        </div>
      </div>
    </BoardSurface>
  )
}
