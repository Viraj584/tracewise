import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import { bits } from '../model'
import type { Inputs, Step } from '../model'
import { BoardSurface, PadBadge } from './pcbPrimitives'

interface SegmentedData {
  kind: 'segmented'
  segmentName: string
  segmentHex: string
  segmentVal: number
  offsetHex: string
  offsetVal: number
  baseVal: number
  physVal: number
  wrapped: boolean
  formulaLabel: string
}

interface NonMemoryData {
  kind: 'non-memory'
  mode: string
  badge: string
  valueHex: string
  busNote: string
}

function derive8086Data(inputs: Inputs, steps: Step[]): SegmentedData | NonMemoryData {
  const mode = inputs.mode
  const finalState = steps[steps.length - 1]?.state ?? {}
  const hex = (n: number, w: number) => n.toString(16).toUpperCase().padStart(w, '0')
  const read = (k: string) => parseInt(inputs[k] || '0', 16) || 0

  if (mode === 'Immediate' || mode === 'Register') {
    return {
      kind: 'non-memory',
      mode,
      badge: mode === 'Immediate' ? 'IMM16' : 'REG AX',
      valueHex: String(finalState.Value ?? '0000'),
      busNote: 'Operand lives inside the instruction stream or CPU register file. The 20-bit memory bus stays idle.',
    }
  }
  if (mode === 'Direct I/O port' || mode === 'DX I/O port') {
    return {
      kind: 'non-memory',
      mode,
      badge: 'I/O BUS (M/IO# = 0)',
      valueHex: String(finalState.Port ?? '0000'),
      busNote: 'Issued onto the separate 16-bit I/O port space rather than the 1 MB physical memory bus.',
    }
  }
  if (mode === 'Implied carry flag') {
    return {
      kind: 'non-memory',
      mode,
      badge: 'FLAGS.CF <- 0',
      valueHex: '0',
      busNote: 'CLC clears the carry flag inside the Execution Unit with zero memory bus cycles.',
    }
  }

  if (mode === 'Short relative jump') {
    const segVal = read('CS')
    const disp = read('disp')
    const delta = disp < 128 ? disp : disp - 256
    const offsetVal = (read('IP') + delta) & 0xffff
    const baseVal = segVal * 16
    const rawSum = baseVal + offsetVal
    return {
      kind: 'segmented',
      segmentName: 'CS',
      segmentHex: hex(segVal, 4),
      segmentVal: segVal,
      offsetHex: hex(offsetVal, 4),
      offsetVal,
      baseVal,
      physVal: rawSum % 0x100000,
      wrapped: rawSum >= 0x100000,
      formulaLabel: `IP (${inputs.IP.toUpperCase()}) + ${delta >= 0 ? '+' : ''}${delta} = ${hex(offsetVal, 4)}h`,
    }
  }

  let segmentName = mode.includes('BP') ? 'SS' : 'DS'
  let keys = mode === 'Direct displacement' ? ['disp'] : mode.split(' + ')
  if (mode === 'CS:IP') {
    segmentName = 'CS'
    keys = ['IP']
  }
  if (mode === 'MOVSB source') keys = ['SI']
  if (mode === 'MOVSB destination') {
    segmentName = 'ES'
    keys = ['DI']
  }

  const segVal = read(segmentName)
  const offsetVal = keys.reduce((acc, k) => acc + read(k), 0) & 0xffff
  const baseVal = segVal * 16
  const rawSum = baseVal + offsetVal

  return {
    kind: 'segmented',
    segmentName,
    segmentHex: hex(segVal, 4),
    segmentVal: segVal,
    offsetHex: hex(offsetVal, 4),
    offsetVal,
    baseVal,
    physVal: rawSum % 0x100000,
    wrapped: rawSum >= 0x100000,
    formulaLabel: `${keys.join(' + ')} = ${hex(offsetVal, 4)}h`,
  }
}

export function Addressing8086Visual({
  inputs,
  steps,
  position,
}: {
  inputs: Inputs
  steps: Step[]
  position: number
}) {
  const reduced = Boolean(useReducedMotion())
  const data = useMemo(() => derive8086Data(inputs, steps), [inputs, steps])

  if (data.kind === 'non-memory') {
    return (
      <BoardSurface
        designator="U10 8086-BIU"
        subtitle={`${data.mode} (no 20-bit memory calculation)`}
        status={<PadBadge tone="copper">{data.badge}</PadBadge>}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-copper/70 bg-mask-sunken px-4 py-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-xs font-semibold text-copper-bright">
                {data.badge}
              </span>
              <span className="font-body text-sm text-silk-dim">{data.busNote}</span>
            </div>
            <span className="rounded-[3px] border border-tin bg-chip px-3 py-1 font-mono text-lg font-bold text-tin">
              {data.mode === 'Implied carry flag' ? 'CF = 0' : `0x${data.valueHex}`}
            </span>
          </div>

          <MemoryStrip1MB active={false} baseVal={0} physVal={0} reduced={reduced} />
        </div>
      </BoardSurface>
    )
  }

  const seg20 = bits(data.baseVal, 20)
  const off20 = bits(data.offsetVal, 20)
  const phys20 = bits(data.physVal, 20)
  const physHex = data.physVal.toString(16).toUpperCase().padStart(5, '0')
  const baseHex = data.baseVal.toString(16).toUpperCase().padStart(5, '0')

  // Compute bit-by-bit carries for the 20-bit addition
  const carries: number[] = Array(21).fill(0)
  for (let i = 19; i >= 0; i--) {
    const sum = Number(seg20[i]) + Number(off20[i]) + carries[i + 1]
    carries[i] = sum >= 2 ? 1 : 0
  }

  const showShiftAndSum = position >= steps.length - 1
  const showOffset = position >= 1 || steps.length <= 2

  return (
    <BoardSurface
      designator="U10 8086-BIU"
      subtitle={`20-bit physical address generator (${data.segmentName}:${data.offsetHex}h)`}
      status={
        <>
          <PadBadge tone={data.wrapped ? 'led' : 'tin'}>
            {data.wrapped ? `Wrap 20b -> ${physHex}h` : `Phys ${physHex}h`}
          </PadBadge>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Shifted-Binary Addition Matrix */}
        <div className="overflow-x-auto rounded-[4px] border border-line-strong bg-mask-sunken p-3">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold text-copper">
              SHIFTED-BINARY ADDER ({data.segmentName} &lt;&lt; 4 + EA)
            </span>
            <span className="font-mono text-xs text-silk-dim">{data.formulaLabel}</span>
          </div>

          <div className="min-w-[33rem] font-mono text-xs">
            {/* Carry row */}
            <div className="mb-1 flex items-center gap-2">
              <span className="w-28 shrink-0 text-right text-[10px] text-silk-dim">
                {data.wrapped ? (
                  <span className="font-bold text-led">C20 drop!</span>
                ) : (
                  'Carry'
                )}
              </span>
              <div className="grid flex-1 grid-cols-5 gap-2">
                {[0, 1, 2, 3, 4].map((nib) => (
                  <div key={nib} className="grid grid-cols-4 gap-0.5 text-center text-[9px]">
                    {[0, 1, 2, 3].map((b) => {
                      const idx = nib * 4 + b
                      const c = showShiftAndSum ? carries[idx] : 0
                      return (
                        <span
                          key={b}
                          className={
                            idx === 0 && data.wrapped
                              ? 'font-bold text-led'
                              : c
                                ? 'font-bold text-copper-bright'
                                : 'text-transparent'
                          }
                        >
                          {c ? '1' : '0'}
                        </span>
                      )
                    })}
                  </div>
                ))}
              </div>
              <span className="w-16 shrink-0" />
            </div>

            {/* Row 1: Segment << 4 */}
            <div className="mb-1.5 flex items-center gap-2">
              <span className="w-28 shrink-0 text-right font-semibold text-copper-bright">
                {data.segmentName} &lt;&lt; 4
              </span>
              <div className="grid flex-1 grid-cols-5 gap-2">
                {[0, 1, 2, 3, 4].map((nib) => {
                  const isShiftedZero = nib === 4
                  return (
                    <div key={nib} className="grid grid-cols-4 gap-0.5">
                      {[0, 1, 2, 3].map((b) => {
                        const bit = seg20[nib * 4 + b]
                        return (
                          <span
                            key={b}
                            className={cn(
                              'flex h-7 items-center justify-center rounded-[2px] border font-bold',
                              isShiftedZero
                                ? 'border-dashed border-copper/70 bg-copper/10 text-copper'
                                : bit === '1'
                                  ? 'border-copper-bright/70 bg-chip text-copper-bright'
                                  : 'border-chip-edge bg-chip text-silk-dim',
                            )}
                          >
                            {bit}
                          </span>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
              <span className="w-16 shrink-0 text-right font-semibold text-copper-bright">
                {baseHex}h
              </span>
            </div>

            {/* Row 2: + Offset (EA) */}
            <div className="mb-2 flex items-center gap-2">
              <span className="w-28 shrink-0 text-right font-semibold text-silk">
                + Offset (EA)
              </span>
              <div className="grid flex-1 grid-cols-5 gap-2">
                {[0, 1, 2, 3, 4].map((nib) => {
                  const isLeadingPad = nib === 0
                  return (
                    <div key={nib} className="grid grid-cols-4 gap-0.5">
                      {[0, 1, 2, 3].map((b) => {
                        const bit = off20[nib * 4 + b]
                        return (
                          <span
                            key={b}
                            className={cn(
                              'flex h-7 items-center justify-center rounded-[2px] border font-bold',
                              !showOffset
                                ? 'border-line bg-mask-sunken text-silk-dim/40'
                                : isLeadingPad
                                  ? 'border-line bg-mask-sunken/70 text-silk-dim/40'
                                  : bit === '1'
                                    ? 'border-line-strong bg-chip text-chip-ink'
                                    : 'border-chip-edge bg-chip text-silk-dim',
                            )}
                          >
                            {showOffset ? (isLeadingPad ? '·' : bit) : '?'}
                          </span>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
              <span className="w-16 shrink-0 text-right font-semibold text-silk">
                {showOffset ? `0${data.offsetHex}h` : '…'}
              </span>
            </div>

            {/* Adder rule */}
            <div className="my-1.5 flex items-center gap-2">
              <span className="w-28 shrink-0" />
              <div className="h-0.5 flex-1 bg-copper" />
              <span className="w-16 shrink-0" />
            </div>

            {/* Row 3: Physical 20-bit sum */}
            <motion.div
              key={`${physHex}-${showShiftAndSum}`}
              initial={reduced ? false : { opacity: 0.65 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              className="flex items-center gap-2"
            >
              <span className="w-28 shrink-0 text-right font-bold text-tin">
                Physical 20b
              </span>
              <div className="grid flex-1 grid-cols-5 gap-2">
                {[0, 1, 2, 3, 4].map((nib) => (
                  <div key={nib} className="flex flex-col gap-0.5">
                    <div className="grid grid-cols-4 gap-0.5">
                      {[0, 1, 2, 3].map((b) => {
                        const bit = phys20[nib * 4 + b]
                        return (
                          <span
                            key={b}
                            className={cn(
                              'flex h-7 items-center justify-center rounded-[2px] border font-bold',
                              !showShiftAndSum
                                ? 'border-line bg-mask-sunken text-silk-dim/40'
                                : data.wrapped
                                  ? 'border-led/80 bg-led/12 text-led'
                                  : bit === '1'
                                    ? 'border-tin bg-tin/20 text-tin'
                                    : 'border-tin/40 bg-chip text-silk-dim',
                            )}
                          >
                            {showShiftAndSum ? bit : '?'}
                          </span>
                        )
                      })}
                    </div>
                    <span className="text-center text-[10px] font-bold text-tin">
                      {showShiftAndSum ? physHex[nib] : ''}
                    </span>
                  </div>
                ))}
              </div>
              <span
                className={cn(
                  'w-16 shrink-0 text-right font-bold',
                  data.wrapped ? 'text-led' : 'text-tin',
                )}
              >
                {showShiftAndSum ? `${physHex}h` : '…'}
              </span>
            </motion.div>
          </div>
        </div>

        {/* 1 MB Physical Memory Strip */}
        <MemoryStrip1MB
          active={showShiftAndSum}
          baseVal={data.baseVal}
          physVal={data.physVal}
          wrapped={data.wrapped}
          segmentName={data.segmentName}
          reduced={reduced}
        />
      </div>
    </BoardSurface>
  )
}

function MemoryStrip1MB({
  active,
  baseVal,
  physVal,
  wrapped = false,
  segmentName,
  reduced,
}: {
  active: boolean
  baseVal: number
  physVal: number
  wrapped?: boolean
  segmentName?: string
  reduced: boolean
}) {
  const maxAddr = 0x100000 // 1 MB (1,048,576 bytes)
  const segLen = 0x10000 // 64 KB segment window
  const basePct = (baseVal / maxAddr) * 100
  const segPct = (segLen / maxAddr) * 100
  const physPct = (physVal / maxAddr) * 100
  const overflowPct = Math.max(0, basePct + segPct - 100)
  const primaryWidth = Math.min(segPct, 100 - basePct)
  const physHex = physVal.toString(16).toUpperCase().padStart(5, '0')

  return (
    <div className="rounded-[4px] border border-line-strong bg-mask-raised/70 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold text-tin">
          1 MB PHYSICAL ADDRESS SPACE (00000h – FFFFFh)
        </span>
        {active ? (
          <span className="font-mono text-xs text-silk">
            {segmentName} 64 KB window, target <strong className={wrapped ? 'text-led' : 'text-copper-bright'}>{physHex}h</strong>
          </span>
        ) : (
          <span className="font-mono text-xs text-silk-dim">Bus idle</span>
        )}
      </div>

      <div className="relative pt-5 pb-1">
        {/* Target pin badge */}
        {active && (
          <motion.div
            initial={false}
            animate={{ left: `${physPct}%` }}
            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 28 }}
            className="pointer-events-none absolute top-0 -translate-x-1/2"
          >
            <span
              className={cn(
                'inline-block whitespace-nowrap rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-bold',
                wrapped
                  ? 'border-led bg-chip text-led'
                  : 'border-copper-bright bg-chip text-copper-bright',
              )}
            >
              {physHex}h
            </span>
          </motion.div>
        )}

        {/* 1 MB graduated track */}
        <div className="relative h-8 overflow-hidden rounded-[3px] border border-line-strong bg-chip">
          {/* 256 KB division lines */}
          {[25, 50, 75].map((pct) => (
            <span
              key={pct}
              style={{ left: `${pct}%` }}
              className="pointer-events-none absolute inset-y-0 w-px bg-line-strong"
              aria-hidden="true"
            />
          ))}

          {/* 64 KB segment highlight window */}
          {active && (
            <>
              <motion.div
                initial={false}
                animate={{ left: `${basePct}%`, width: `${primaryWidth}%` }}
                transition={{ duration: reduced ? 0 : 0.25 }}
                className="absolute inset-y-0 border-x border-copper bg-copper/25"
              />
              {overflowPct > 0 && (
                <motion.div
                  initial={false}
                  animate={{ left: '0%', width: `${overflowPct}%` }}
                  transition={{ duration: reduced ? 0 : 0.25 }}
                  className="absolute inset-y-0 border-r border-led bg-led/25"
                />
              )}
              {/* Exact address pin line */}
              <motion.div
                initial={false}
                animate={{ left: `${physPct}%` }}
                transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 28 }}
                className={cn(
                  'absolute inset-y-0 w-0.5',
                  wrapped ? 'bg-led' : 'bg-copper-bright',
                )}
              />
            </>
          )}
        </div>

        {/* Hex scale ticks */}
        <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-silk-dim">
          <span>00000h</span>
          <span>40000h</span>
          <span>80000h</span>
          <span>C0000h</span>
          <span>FFFFFh</span>
        </div>
      </div>
    </div>
  )
}
