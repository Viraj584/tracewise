import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { Inputs, Step } from '../model'
import { BoardSurface, PadBadge } from './pcbPrimitives'

export function SignedVisual({
  steps,
  position,
  inputs,
}: {
  steps: Step[]
  position: number
  inputs: Inputs
}) {
  const reduced = Boolean(useReducedMotion())
  const w = Number(inputs.width) || 4
  const current = steps[position]?.state ?? {}
  const finalState = steps[steps.length - 1]?.state ?? {}
  const sm = current['Sign-magnitude'] !== undefined ? String(current['Sign-magnitude']) : null
  const ones = current['Ones’ complement'] !== undefined ? String(current['Ones’ complement']) : null
  const twos = current['Twos’ complement'] !== undefined ? String(current['Twos’ complement']) : null
  const compact = w > 8

  const rows = [
    {
      code: 'SM',
      name: 'Sign-magnitude',
      word: sm,
      range: String(finalState['First two ranges'] ?? ''),
      msbLabel: '±',
      note: 'Bit MSB holds sign; remaining bits hold magnitude.',
    },
    {
      code: '1C',
      name: 'Ones’ complement',
      word: ones,
      range: String(finalState['First two ranges'] ?? ''),
      msbLabel: '±',
      note: 'Negative values invert every bit; produces +0 and −0.',
    },
    {
      code: '2C',
      name: 'Twos’ complement',
      word: twos,
      range: String(finalState['Twos’ range'] ?? ''),
      msbLabel: `-2^${w - 1}`,
      note: 'MSB carries negative weight; one zero, extra negative value.',
    },
  ]

  return (
    <BoardSurface
      designator="U2 SIGN"
      subtitle={`Signed ${w}-bit encodings for decimal ${inputs.value}`}
      status={
        <PadBadge tone={position === steps.length - 1 ? 'tin' : 'copper'}>
          {w}-bit registers
        </PadBadge>
      }
    >
      <div className="flex flex-col gap-3">
        {rows.map((row) => {
          const outside = row.word === 'Outside range'
          const pending = row.word === null
          const isTwos = row.code === '2C'

          return (
            <motion.div
              key={row.code}
              initial={reduced ? false : { opacity: 0.75 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduced ? 0 : 0.18 }}
              className={cn(
                'flex flex-col gap-2 rounded-[4px] border p-3',
                outside
                  ? 'border-led/70 bg-mask-sunken'
                  : isTwos && !pending
                    ? 'border-tin/80 bg-mask-raised/85'
                    : 'border-line-strong bg-mask-raised/65',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-[3px] border border-line-strong bg-chip px-1.5 py-0.5 font-mono text-[10px] font-semibold text-copper">
                    {row.code}
                  </span>
                  <span className="font-body text-sm font-semibold text-silk">{row.name}</span>
                </div>
                <span className="font-mono text-[11px] text-silk-dim">Range {row.range}</span>
              </div>

              {pending ? (
                <div className="rounded-[3px] border border-dashed border-line-strong bg-mask-sunken/70 px-3 py-2 font-mono text-xs text-silk-dim">
                  Pending step…
                </div>
              ) : outside ? (
                <div className="flex items-center gap-2 rounded-[3px] border border-led/60 bg-led/10 px-3 py-2 font-mono text-xs font-semibold text-led">
                  <span className="size-2 rounded-full bg-led" aria-hidden="true" />
                  Outside representable range ({row.range})
                </div>
              ) : (
                <div className="flex flex-wrap items-end gap-1">
                  {[...(row.word ?? "")].map((bit, i) => {
                    const isMsb = i === 0
                    const isOne = bit === '1'
                    return (
                      <div key={i} className="flex flex-col items-center gap-0.5">
                        <span
                          className={cn(
                            'inline-flex items-center justify-center rounded-[3px] border bg-chip font-mono font-bold',
                            compact ? 'h-8 w-6 text-xs' : 'h-9 w-8 text-sm',
                            isMsb
                              ? isOne
                                ? 'border-copper-bright text-copper-bright'
                                : 'border-copper/60 text-silk'
                              : isTwos
                                ? 'border-tin/70 text-tin'
                                : 'border-chip-edge text-chip-ink',
                            !isOne && !isMsb && 'text-silk-dim',
                          )}
                        >
                          {bit}
                        </span>
                        <span className="font-mono text-[9px] text-silk-dim">
                          {isMsb ? row.msbLabel : w <= 8 ? 2 ** (w - 1 - i) : w - 1 - i}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
              <p className="m-0 font-body text-xs text-silk-dim">{row.note}</p>
            </motion.div>
          )
        })}
      </div>
    </BoardSurface>
  )
}
