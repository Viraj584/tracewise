import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { Step } from '../model'
import { BoardSurface, PadBadge } from './pcbPrimitives'

interface IeeeVisualProps {
  steps: Step[]
  position: number
  onChangeWord: (word: string) => void
}

function formatFractionDecimal(fractionBits: string): string {
  let acc = 0
  let weight = 0.5
  for (let i = 0; i < fractionBits.length; i++) {
    if (fractionBits[i] === '1') acc += weight
    weight /= 2
  }
  if (acc === 0) return '0'
  // Show a clean decimal expansion without noisy floating artifacts
  const str = acc.toPrecision(7).replace(/0+$/, '').replace(/\.$/, '')
  return str.startsWith('0.') ? str.slice(2) : str
}

export function IeeeVisual({ steps, position, onChangeWord }: IeeeVisualProps) {
  const reduced = Boolean(useReducedMotion())
  const word = String(steps[0]?.state.Word ?? '')
  const w = word.length
  const expLen = w === 32 ? 8 : 11
  const bias = 2 ** (expLen - 1) - 1

  const signBit = word[0] ?? '0'
  const expBits = word.slice(1, 1 + expLen)
  const fracBits = word.slice(1 + expLen)

  const expVal = parseInt(expBits || '0', 2)
  const fracDecimal = formatFractionDecimal(fracBits)

  const finalState = steps[steps.length - 1]?.state ?? {}
  const kind = String(finalState.Class ?? 'Normal')
  const decodedValue = String(finalState.Value ?? '0')
  const hexValue = String(finalState.Hex ?? '')

  function flipBit(index: number) {
    const next = word.slice(0, index) + (word[index] === '1' ? '0' : '1') + word.slice(index + 1)
    onChangeWord(next)
  }

  const kindTone =
    kind === 'NaN' || kind === 'Infinity'
      ? 'led'
      : kind === 'Subnormal'
        ? 'copper'
        : 'tin'

  const effectiveExp = kind === 'Subnormal' ? 1 - bias : expVal - bias
  const leadingDigit = kind === 'Subnormal' ? '0' : '1'

  return (
    <BoardSurface
      designator={`U5 FPU${w}`}
      subtitle={`IEEE 754 binary${w} register strip (click any bit to toggle)`}
      status={
        <>
          <PadBadge tone={kindTone}>{kind}</PadBadge>
          <span className="rounded-[3px] border border-line-strong bg-chip px-2 py-0.5 font-mono text-xs font-semibold text-chip-ink">
            0x{hexValue}
          </span>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Field legend bar */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-body text-silk">
            <span className="size-2.5 rounded-[2px] border border-led bg-led/30" aria-hidden="true" />
            Sign (1 bit)
          </span>
          <span className="inline-flex items-center gap-1.5 font-body text-silk">
            <span className="size-2.5 rounded-[2px] border border-copper-bright bg-copper/30" aria-hidden="true" />
            Exponent ({expLen} bits, bias {bias})
          </span>
          <span className="inline-flex items-center gap-1.5 font-body text-silk">
            <span className="size-2.5 rounded-[2px] border border-tin bg-tin/30" aria-hidden="true" />
            Mantissa ({fracBits.length} bits)
          </span>
        </div>

        {/* Interactive 32-bit or 64-bit strip */}
        <fieldset className="m-0 flex flex-wrap items-end gap-y-2.5 gap-x-2 rounded-[4px] border border-line-strong bg-mask-sunken/85 p-3">
          <legend className="sr-only">IEEE 754 {w}-bit interactive bit strip</legend>
          {/* Sign group */}
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] font-semibold text-led">S</span>
            <BitToggleButton
              bit={signBit}
              bitIndex={w - 1}
              field="Sign"
              tone="led"
              compact={w === 64}
              reduced={reduced}
              onClick={() => flipBit(0)}
            />
          </div>

          <span className="h-7 w-px bg-line-strong self-end mb-1" aria-hidden="true" />

          {/* Exponent group */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold text-copper-bright">
                EXP ({expVal})
              </span>
              <span className="font-mono text-[9px] text-silk-dim">
                {w - 2}..{fracBits.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-0.5">
              {[...expBits].map((bit, i) => (
                <BitToggleButton
                  key={`exp-${i}`}
                  bit={bit}
                  bitIndex={w - 2 - i}
                  field="Exponent"
                  tone="copper"
                  compact={w === 64}
                  reduced={reduced}
                  onClick={() => flipBit(1 + i)}
                />
              ))}
            </div>
          </div>

          <span className="h-7 w-px bg-line-strong self-end mb-1" aria-hidden="true" />

          {/* Mantissa group */}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold text-tin">
                MANTISSA ({fracBits.length}b)
              </span>
              <span className="font-mono text-[9px] text-silk-dim">
                {fracBits.length - 1}..0
              </span>
            </div>
            <div className="flex flex-wrap gap-0.5">
              {[...fracBits].map((bit, i) => (
                <BitToggleButton
                  key={`frac-${i}`}
                  bit={bit}
                  bitIndex={fracBits.length - 1 - i}
                  field="Mantissa"
                  tone="tin"
                  compact={w === 64}
                  nibbleGap={i > 0 && (fracBits.length - i) % 4 === 0}
                  reduced={reduced}
                  onClick={() => flipBit(1 + expLen + i)}
                />
              ))}
            </div>
          </div>
        </fieldset>

        {/* Live formula decoding card */}
        <motion.div
          key={`${word}-${position}`}
          initial={reduced ? false : { opacity: 0.72 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.18 }}
          className="rounded-[4px] border border-line-strong bg-mask-raised p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
            <span className="font-body text-xs font-medium text-silk-dim">
              Decoded IEEE 754 formula
            </span>
            <span className="font-mono text-xs text-silk-dim">
              (-1)<sup className="text-led">s</sup> × {leadingDigit}.m × 2<sup className="text-copper-bright">(e - bias)</sup>
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-sm sm:text-base">
            {kind === 'Normal' || kind === 'Subnormal' ? (
              <>
                <span className="rounded-[3px] border border-led/60 bg-chip px-2 py-1 text-led">
                  (-1)<sup>{signBit}</sup>
                </span>
                <span className="text-silk-dim">×</span>
                <span className="rounded-[3px] border border-tin/60 bg-chip px-2 py-1 text-tin">
                  {leadingDigit}.{fracDecimal}
                </span>
                <span className="text-silk-dim">×</span>
                <span className="rounded-[3px] border border-copper/70 bg-chip px-2 py-1 text-copper-bright">
                  2<sup>{kind === 'Subnormal' ? `1 - ${bias}` : `${expVal} - ${bias}`}</sup>
                  <span className="ml-1.5 text-xs text-silk-dim">(= 2<sup>{effectiveExp}</sup>)</span>
                </span>
                <span className="text-silk-dim">=</span>
                <span className="rounded-[3px] border border-tin bg-tin/15 px-2.5 py-1 font-bold text-silk">
                  {decodedValue}
                </span>
              </>
            ) : kind === 'Zero' ? (
              <>
                <span className="rounded-[3px] border border-led/60 bg-chip px-2 py-1 text-led">
                  (-1)<sup>{signBit}</sup>
                </span>
                <span className="text-silk-dim">×</span>
                <span className="rounded-[3px] border border-tin/60 bg-chip px-2 py-1 text-tin">
                  0.0
                </span>
                <span className="text-silk-dim">=</span>
                <span className="rounded-[3px] border border-tin bg-tin/15 px-2.5 py-1 font-bold text-silk">
                  {decodedValue}
                </span>
              </>
            ) : (
              <>
                <span className="rounded-[3px] border border-copper/70 bg-chip px-2 py-1 text-copper-bright">
                  exp = {expVal} (all 1s)
                </span>
                <span className="rounded-[3px] border border-tin/60 bg-chip px-2 py-1 text-tin">
                  mantissa {kind === 'NaN' ? '≠ 0' : '= 0'}
                </span>
                <span className="text-silk-dim">=</span>
                <span className="rounded-[3px] border border-led bg-led/15 px-2.5 py-1 font-bold text-led">
                  {decodedValue}
                </span>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </BoardSurface>
  )
}

function BitToggleButton({
  bit,
  bitIndex,
  field,
  tone,
  compact,
  nibbleGap = false,
  reduced,
  onClick,
}: {
  bit: string
  bitIndex: number
  field: string
  tone: 'led' | 'copper' | 'tin'
  compact: boolean
  nibbleGap?: boolean
  reduced: boolean
  onClick: () => void
}) {
  const isOne = bit === '1'
  const activeStyle = {
    led: isOne
      ? 'border-led bg-led/25 text-led'
      : 'border-led/45 bg-chip text-silk-dim hover:border-led',
    copper: isOne
      ? 'border-copper-bright bg-copper/25 text-copper-bright'
      : 'border-copper/45 bg-chip text-silk-dim hover:border-copper-bright',
    tin: isOne
      ? 'border-tin bg-tin/25 text-tin'
      : 'border-tin/40 bg-chip text-silk-dim hover:border-tin',
  }[tone]

  return (
    <motion.button
      type="button"
      whileTap={reduced ? undefined : { scale: 0.9 }}
      aria-label={`${field} bit ${bitIndex}, value ${bit}`}
      aria-pressed={isOne}
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center rounded-[2px] border font-mono font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright',
        compact ? 'h-6 w-5 text-[11px]' : 'h-8 w-6 text-xs',
        nibbleGap && 'ml-1.5',
        activeStyle,
      )}
    >
      {bit}
    </motion.button>
  )
}
