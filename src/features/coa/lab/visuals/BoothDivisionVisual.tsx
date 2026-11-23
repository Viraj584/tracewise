import { useMemo } from 'react'
import { LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import { bits } from '../model'
import type { Inputs, Step } from '../model'
import { BoardSurface, PadBadge } from './pcbPrimitives'

interface BitToken {
  id: string
  bit: string
  changed: boolean
  isNew?: boolean
}

interface BoothTraceState {
  ac: BitToken[]
  qr: BitToken[]
  qPrev: BitToken
  mBits: string
  actionKind: 'load' | 'add' | 'sub' | 'noop' | 'shift' | 'done'
  signCopied: boolean
  guardDiscarded: boolean
  pair: string
  count: number
  product?: number
  finalWord?: string
}

function buildBoothState(steps: Step[], position: number, inputs: Inputs): BoothTraceState {
  const w = Number(inputs.width) || 4
  const mVal = Number(inputs.m) || 0
  const mBits = bits(mVal, w + 1)

  const init = steps[0]?.state ?? {}
  const initAc = String(init.AC ?? '0'.repeat(w + 1))
  const initQr = String(init.QR ?? '0'.repeat(w))
  const initPrev = String(init['Qn+1'] ?? '0')

  let acIds = Array.from({ length: w + 1 }, (_, i) => `b-init-ac-${i}`)
  let qrIds = Array.from({ length: w }, (_, i) => `b-init-qr-${i}`)
  let prevId = 'b-init-qp'

  let acStr = initAc
  let qrStr = initQr
  let prevStr = initPrev
  let acChanged = Array(w + 1).fill(false) as boolean[]
  let qrChanged = Array(w).fill(false) as boolean[]
  let prevChanged = false
  let signCopied = false
  let actionKind: BoothTraceState['actionKind'] = 'load'
  let count = Number(init.Count ?? w)

  const lastIdx = steps.length - 1
  const capped = Math.min(position, lastIdx)

  for (let t = 1; t <= capped; t++) {
    const s = steps[t]
    const act = s.action
    acChanged = Array(w + 1).fill(false)
    qrChanged = Array(w).fill(false)
    prevChanged = false
    signCopied = false

    if (t === lastIdx && s.state.Word !== undefined) {
      actionKind = 'done'
      break
    }

    const nextAc = String(s.state.AC ?? acStr)
    const nextQr = String(s.state.QR ?? qrStr)
    const nextPrev = String(s.state['Qn+1'] ?? prevStr)
    count = Number(s.state.Count ?? count)

    if (act.startsWith('Arithmetic right shift')) {
      actionKind = 'shift'
      signCopied = true
      prevId = qrIds[w - 1]
      qrIds = [acIds[w], ...qrIds.slice(0, w - 1)]
      acIds = [`b-sign-${t}`, ...acIds.slice(0, w)]
    } else if (act.startsWith('01:')) {
      actionKind = 'add'
      for (let i = 0; i <= w; i++) acChanged[i] = nextAc[i] !== acStr[i]
    } else if (act.startsWith('10:')) {
      actionKind = 'sub'
      for (let i = 0; i <= w; i++) acChanged[i] = nextAc[i] !== acStr[i]
    } else {
      actionKind = 'noop'
    }

    acStr = nextAc
    qrStr = nextQr
    prevStr = nextPrev
  }

  const finalStep = steps[capped]
  return {
    ac: [...acStr].map((bit, i) => ({
      id: acIds[i],
      bit,
      changed: acChanged[i],
      isNew: signCopied && i === 0,
    })),
    qr: [...qrStr].map((bit, i) => ({
      id: qrIds[i],
      bit,
      changed: qrChanged[i],
    })),
    qPrev: {
      id: prevId,
      bit: prevStr,
      changed: prevChanged,
    },
    mBits,
    actionKind,
    signCopied,
    guardDiscarded: actionKind === 'done',
    pair: `${qrStr[w - 1] ?? '0'}${prevStr}`,
    count,
    product: finalStep?.state.Product !== undefined ? Number(finalStep.state.Product) : undefined,
    finalWord: finalStep?.state.Word !== undefined ? String(finalStep.state.Word) : undefined,
  }
}

interface DivisionTraceState {
  ac: BitToken[]
  qr: BitToken[]
  mBits: string
  actionKind: 'load' | 'shift' | 'sub' | 'add' | 'restore' | 'qbit' | 'done'
  partialRemainder: number
  count: number
  quotient?: number
  remainder?: number
  method: string
}

function buildDivisionState(steps: Step[], position: number, inputs: Inputs): DivisionTraceState {
  const w = Number(inputs.width) || 4
  const init = steps[0]?.state ?? {}
  let acStr = String(init.AC ?? '0'.repeat(w + 1))
  let qrStr = String(init.QR ?? '0'.repeat(w))
  const mBits = String(init.M ?? bits(Number(inputs.d) || 1, w + 1))

  let acIds = Array.from({ length: w + 1 }, (_, i) => `d-init-ac-${i}`)
  let qrIds = Array.from({ length: w }, (_, i) => `d-init-qr-${i}`)
  let acChanged = Array(w + 1).fill(false) as boolean[]
  let qrChanged = Array(w).fill(false) as boolean[]
  let actionKind: DivisionTraceState['actionKind'] = 'load'
  let partialRemainder = Number(init['Partial remainder'] ?? 0)
  let count = Number(init.Count ?? w)

  const lastIdx = steps.length - 1
  const capped = Math.min(position, lastIdx)

  for (let t = 1; t <= capped; t++) {
    const s = steps[t]
    const act = s.action
    acChanged = Array(w + 1).fill(false)
    qrChanged = Array(w).fill(false)

    if (t === lastIdx && s.state.Quotient !== undefined) {
      actionKind = 'done'
      break
    }

    const nextAc = String(s.state.AC ?? acStr)
    const nextQr = String(s.state.QR ?? qrStr)
    partialRemainder = Number(s.state['Partial remainder'] ?? partialRemainder)
    count = Number(s.state.Count ?? count)

    if (act.startsWith('Shift AC and QR left')) {
      actionKind = 'shift'
      acIds = [...acIds.slice(1), qrIds[0]]
      qrIds = [...qrIds.slice(1), `d-in-${t}`]
    } else if (act.startsWith('Subtract M')) {
      actionKind = 'sub'
      for (let i = 0; i <= w; i++) acChanged[i] = nextAc[i] !== acStr[i]
    } else if (act.startsWith('Add M') || act.startsWith('Correct the final')) {
      actionKind = 'add'
      for (let i = 0; i <= w; i++) acChanged[i] = nextAc[i] !== acStr[i]
    } else if (act.startsWith('Restore AC')) {
      actionKind = 'restore'
      for (let i = 0; i <= w; i++) acChanged[i] = nextAc[i] !== acStr[i]
      for (let i = 0; i < w; i++) qrChanged[i] = nextQr[i] !== qrStr[i]
    } else {
      actionKind = 'qbit'
      for (let i = 0; i < w; i++) qrChanged[i] = nextQr[i] !== qrStr[i]
    }

    acStr = nextAc
    qrStr = nextQr
  }

  const finalStep = steps[capped]
  return {
    ac: [...acStr].map((bit, i) => ({
      id: acIds[i],
      bit,
      changed: acChanged[i],
    })),
    qr: [...qrStr].map((bit, i) => ({
      id: qrIds[i],
      bit,
      changed: qrChanged[i],
      isNew: actionKind === 'shift' && i === w - 1,
    })),
    mBits,
    actionKind,
    partialRemainder,
    count,
    quotient: finalStep?.state.Quotient !== undefined ? Number(finalStep.state.Quotient) : undefined,
    remainder: finalStep?.state.Remainder !== undefined ? Number(finalStep.state.Remainder) : undefined,
    method: inputs.method || 'Restoring',
  }
}

function BitCell({
  token,
  stepKey,
  dimmed = false,
  accentTone = 'default',
  subLabel,
  compact = false,
  reduced = false,
}: {
  token: BitToken
  stepKey: number
  dimmed?: boolean
  accentTone?: 'default' | 'guard' | 'copper' | 'tin' | 'led'
  subLabel?: string
  compact?: boolean
  reduced?: boolean
}) {
  const isOne = token.bit === '1'
  const borderClass =
    token.changed || token.isNew
      ? 'border-copper-bright'
      : accentTone === 'tin'
        ? 'border-tin'
        : accentTone === 'copper'
          ? 'border-copper'
          : accentTone === 'led'
            ? 'border-led'
            : accentTone === 'guard'
              ? 'border-line-strong border-dashed'
              : 'border-chip-edge'

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={cn(
          'relative flex items-center justify-center rounded-[3px] border bg-chip font-mono font-bold transition-colors',
          compact ? 'h-8 w-6 text-xs sm:h-9 sm:w-7 sm:text-sm' : 'h-10 w-8 text-sm sm:h-11 sm:w-9 sm:text-base',
          borderClass,
          dimmed && 'opacity-35',
        )}
      >
        {/* Copper flash pulse on add/subtract/change */}
        {token.changed && (
          <motion.span
            key={`flash-${stepKey}-${token.id}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[2px] bg-copper/35"
            initial={reduced ? { opacity: 0.25 } : { opacity: 0.85 }}
            animate={{ opacity: 0.22 }}
            transition={{ duration: reduced ? 0 : 0.48, ease: 'easeOut' }}
          />
        )}

        {/* Sliding bit glyph */}
        <motion.span
          layout={!reduced}
          layoutId={reduced ? undefined : token.id}
          initial={token.isNew && !reduced ? { opacity: 0, x: -10, scale: 0.85 } : false}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={
            reduced
              ? { duration: 0 }
              : { type: 'spring', stiffness: 420, damping: 32, mass: 0.7 }
          }
          className={cn(
            'relative z-1 select-none',
            token.changed || token.isNew
              ? 'text-copper-bright'
              : accentTone === 'tin'
                ? 'text-tin'
                : isOne
                  ? 'text-chip-ink'
                  : 'text-silk-dim',
          )}
        >
          {token.bit}
        </motion.span>
      </div>
      {subLabel && (
        <span className="font-mono text-[10px] leading-none text-silk-dim">{subLabel}</span>
      )}
    </div>
  )
}

export function BoothVisual({
  steps,
  position,
  inputs,
}: {
  steps: Step[]
  position: number
  inputs: Inputs
}) {
  const reduced = Boolean(useReducedMotion())
  const state = useMemo(() => buildBoothState(steps, position, inputs), [steps, position, inputs])
  const compact = state.ac.length > 9

  const pairDecode =
    state.pair === '01'
      ? '01 -> AC = AC + M'
      : state.pair === '10'
        ? '10 -> AC = AC - M'
        : `${state.pair} -> keep AC`

  const opTone =
    state.actionKind === 'add' || state.actionKind === 'sub' || state.actionKind === 'shift'
      ? 'copper'
      : state.actionKind === 'done'
        ? 'tin'
        : 'neutral'

  const opBadge =
    state.actionKind === 'add'
      ? 'ALU: AC + M'
      : state.actionKind === 'sub'
        ? 'ALU: AC - M'
        : state.actionKind === 'shift'
          ? 'ASR >> 1 (sign copy)'
          : state.actionKind === 'done'
            ? 'Product ready'
            : state.actionKind === 'noop'
              ? 'ALU: hold AC'
              : 'Registers loaded'

  return (
    <BoardSurface
      designator="U3 BOOTH"
      subtitle={`Signed ${inputs.width}-bit multiplier datapath`}
      status={
        <>
          <PadBadge tone={opTone}>{opBadge}</PadBadge>
          <PadBadge tone="neutral">Count {state.count}</PadBadge>
        </>
      }
    >
      <LayoutGroup id={`booth-${inputs.width}-${inputs.m}-${inputs.q}`}>
        <div className="flex flex-col gap-4">
          {/* Static M register & ALU bus */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-line bg-mask-sunken/80 px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-col">
                <span className="font-mono text-[11px] font-semibold text-copper">REG M</span>
                <span className="font-body text-xs text-silk-dim">Multiplicand ({inputs.m})</span>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {[...state.mBits].map((b, i) => (
                  <span
                    key={i}
                    className={cn(
                      'inline-flex items-center justify-center rounded-[3px] border border-chip-edge bg-chip font-mono font-semibold',
                      compact ? 'h-7 w-5 text-xs' : 'h-8 w-7 text-sm',
                      i === 0 && 'border-dashed border-line-strong',
                      b === '1' ? 'text-chip-ink' : 'text-silk-dim',
                    )}
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-[3px] border border-line-strong bg-mask-raised px-2.5 py-1">
              <span className="font-body text-xs text-silk-dim">Booth pair (Q₀, Qₙ₊₁):</span>
              <span
                className={cn(
                  'font-mono text-xs font-bold',
                  state.pair === '01' || state.pair === '10' ? 'text-copper-bright' : 'text-silk',
                )}
              >
                {pairDecode}
              </span>
            </div>
          </div>

          {/* Shift direction & sign-copy bus SVG */}
          <svg
            viewBox="0 0 640 34"
            role="img"
            aria-label="Arithmetic right shift and sign-bit copy bus"
            className="h-7 w-full overflow-visible"
          >
            <title>Arithmetic right shift and sign-bit copy bus</title>
            {/* Sign-copy feedback loop on left */}
            <path
              d="M 48 30 L 48 10 L 18 10 L 18 26 L 34 26"
              fill="none"
              stroke={state.signCopied ? 'var(--copper-bright)' : 'var(--line-strong)'}
              strokeWidth={state.signCopied ? 2.2 : 1.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polygon
              points="31,22 39,26 31,30"
              fill={state.signCopied ? 'var(--copper-bright)' : 'var(--line-strong)'}
            />
            <text
              x="60"
              y="14"
              fill={state.signCopied ? 'var(--copper-bright)' : 'var(--silk-dim)'}
              fontFamily="var(--font-mono)"
              fontSize="10"
              fontWeight="600"
            >
              sign copy
            </text>

            {/* Right-shift bus arrow */}
            <path
              d="M 150 18 L 590 18"
              fill="none"
              stroke={state.actionKind === 'shift' ? 'var(--copper-bright)' : 'var(--line-strong)'}
              strokeWidth={state.actionKind === 'shift' ? 2.2 : 1.2}
              strokeDasharray={state.actionKind === 'shift' ? undefined : '4 4'}
            />
            <polygon
              points="588,13 598,18 588,23"
              fill={state.actionKind === 'shift' ? 'var(--copper-bright)' : 'var(--line-strong)'}
            />
            <text
              x="370"
              y="12"
              textAnchor="middle"
              fill={state.actionKind === 'shift' ? 'var(--copper-bright)' : 'var(--silk-dim)'}
              fontFamily="var(--font-mono)"
              fontSize="10"
              fontWeight="600"
            >
              {state.actionKind === 'shift' ? 'SHIFT RIGHT >> 1 BIT' : 'AC -> QR -> Qn+1 shift chain'}
            </text>
          </svg>

          {/* Main shifting registers: AC | QR | Qn+1 flip-flop */}
          <div className="flex flex-wrap items-end gap-4">
            {/* AC Register */}
            <div className="flex flex-col gap-1.5 rounded-[4px] border border-line-strong bg-mask-raised/70 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-copper">AC</span>
                <span className="font-body text-[11px] text-silk-dim">
                  {state.guardDiscarded ? 'Guard discarded' : 'Guard + upper word'}
                </span>
              </div>
              <div className="flex flex-wrap items-start gap-1">
                {state.ac.map((token, i) => (
                  <BitCell
                    key={i}
                    token={token}
                    stepKey={position}
                    compact={compact}
                    reduced={reduced}
                    dimmed={state.guardDiscarded && i === 0}
                    accentTone={
                      state.guardDiscarded && i > 0
                        ? 'tin'
                        : i === 0
                          ? 'guard'
                          : 'default'
                    }
                    subLabel={i === 0 ? 'G' : String(state.ac.length - 1 - i)}
                  />
                ))}
              </div>
            </div>

            {/* Bridge trace AC -> QR */}
            <div className="hidden self-center font-mono text-xs text-copper sm:block" aria-hidden="true">
              ─▶
            </div>

            {/* QR Register */}
            <div className="flex flex-col gap-1.5 rounded-[4px] border border-line-strong bg-mask-raised/70 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-copper">QR</span>
                <span className="font-body text-[11px] text-silk-dim">Multiplier ({inputs.q})</span>
              </div>
              <div className="flex flex-wrap items-start gap-1">
                {state.qr.map((token, i) => (
                  <BitCell
                    key={i}
                    token={token}
                    stepKey={position}
                    compact={compact}
                    reduced={reduced}
                    accentTone={
                      state.guardDiscarded
                        ? 'tin'
                        : i === state.qr.length - 1
                          ? 'copper'
                          : 'default'
                    }
                    subLabel={i === state.qr.length - 1 ? 'Q0' : String(state.qr.length - 1 - i)}
                  />
                ))}
              </div>
            </div>

            {/* Bridge trace QR -> Qn+1 */}
            <div className="hidden self-center font-mono text-xs text-copper sm:block" aria-hidden="true">
              ─▶
            </div>

            {/* Separate Qn+1 Flip-Flop */}
            <div className="flex flex-col items-center gap-1.5 rounded-[4px] border border-copper/70 bg-mask-sunken p-2.5">
              <span className="font-mono text-[11px] font-semibold text-copper-bright">FF Qₙ₊₁</span>
              <BitCell
                token={state.qPrev}
                stepKey={position}
                compact={compact}
                reduced={reduced}
                dimmed={state.guardDiscarded}
                accentTone="copper"
                subLabel="CLK"
              />
            </div>
          </div>

          {/* Final Product Banner */}
          {state.guardDiscarded && state.finalWord !== undefined && (
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.25 }}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-tin bg-mask-sunken px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-tin" aria-hidden="true" />
                <span className="font-body text-sm font-medium text-silk">
                  Signed product ({Number(inputs.m)} × {Number(inputs.q)})
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-sm">
                <span className="text-tin">{state.finalWord}</span>
                <span className="rounded-[3px] border border-tin/60 bg-tin/15 px-2 py-0.5 font-bold text-tin">
                  = {state.product}
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </LayoutGroup>
    </BoardSurface>
  )
}

export function DivisionVisual({
  steps,
  position,
  inputs,
}: {
  steps: Step[]
  position: number
  inputs: Inputs
}) {
  const reduced = Boolean(useReducedMotion())
  const state = useMemo(() => buildDivisionState(steps, position, inputs), [steps, position, inputs])
  const compact = state.ac.length > 9
  const acNegative = state.partialRemainder < 0

  const opTone =
    state.actionKind === 'restore'
      ? 'led'
      : state.actionKind === 'done'
        ? 'tin'
        : state.actionKind === 'load'
          ? 'neutral'
          : 'copper'

  const opLabel =
    state.actionKind === 'shift'
      ? 'SHL << 1 (QR -> AC)'
      : state.actionKind === 'sub'
        ? 'ALU: AC - M'
        : state.actionKind === 'add'
          ? 'ALU: AC + M'
          : state.actionKind === 'restore'
            ? 'AC < 0: restore AC + M'
            : state.actionKind === 'qbit'
              ? `Write Q0 = ${state.qr[state.qr.length - 1]?.bit}`
              : state.actionKind === 'done'
                ? 'Division complete'
                : 'Dividend loaded'

  return (
    <BoardSurface
      designator="U4 DIV"
      subtitle={`${state.method} ${inputs.width}-bit unsigned divider`}
      status={
        <>
          <PadBadge tone={opTone}>{opLabel}</PadBadge>
          <PadBadge tone={acNegative ? 'led' : 'neutral'}>
            AC = {state.partialRemainder}
          </PadBadge>
        </>
      }
    >
      <LayoutGroup id={`div-${inputs.method}-${inputs.width}-${inputs.n}-${inputs.d}`}>
        <div className="flex flex-col gap-4">
          {/* Divisor M register */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-line bg-mask-sunken/80 px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-col">
                <span className="font-mono text-[11px] font-semibold text-copper">REG M</span>
                <span className="font-body text-xs text-silk-dim">Divisor ({inputs.d})</span>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {[...state.mBits].map((b, i) => (
                  <span
                    key={i}
                    className={cn(
                      'inline-flex items-center justify-center rounded-[3px] border border-chip-edge bg-chip font-mono font-semibold',
                      compact ? 'h-7 w-5 text-xs' : 'h-8 w-7 text-sm',
                      b === '1' ? 'text-chip-ink' : 'text-silk-dim',
                    )}
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
            <PadBadge tone="neutral">Count {state.count}</PadBadge>
          </div>

          {/* Left-shift bus SVG */}
          <svg
            viewBox="0 0 640 28"
            role="img"
            aria-label="Combined left shift bus from QR into AC"
            className="h-6 w-full overflow-visible"
          >
            <title>Combined left shift bus from QR into AC</title>
            <path
              d="M 590 16 L 52 16"
              fill="none"
              stroke={state.actionKind === 'shift' ? 'var(--copper-bright)' : 'var(--line-strong)'}
              strokeWidth={state.actionKind === 'shift' ? 2.2 : 1.2}
              strokeDasharray={state.actionKind === 'shift' ? undefined : '4 4'}
            />
            <polygon
              points="54,11 44,16 54,21"
              fill={state.actionKind === 'shift' ? 'var(--copper-bright)' : 'var(--line-strong)'}
            />
            <text
              x="320"
              y="11"
              textAnchor="middle"
              fill={state.actionKind === 'shift' ? 'var(--copper-bright)' : 'var(--silk-dim)'}
              fontFamily="var(--font-mono)"
              fontSize="10"
              fontWeight="600"
            >
              {state.actionKind === 'shift' ? 'SHIFT LEFT << 1 BIT (MSB OF QR ENTERS AC)' : 'AC <- QR combined left-shift register'}
            </text>
          </svg>

          {/* AC & QR registers */}
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5 rounded-[4px] border border-line-strong bg-mask-raised/70 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-copper">AC</span>
                <span className="font-body text-[11px] text-silk-dim">Partial remainder</span>
              </div>
              <div className="flex flex-wrap items-start gap-1">
                {state.ac.map((token, i) => (
                  <BitCell
                    key={i}
                    token={token}
                    stepKey={position}
                    compact={compact}
                    reduced={reduced}
                    accentTone={
                      state.actionKind === 'done'
                        ? 'tin'
                        : i === 0 && acNegative
                          ? 'led'
                          : i === 0
                            ? 'guard'
                            : 'default'
                    }
                    subLabel={i === 0 ? 'S' : String(state.ac.length - 1 - i)}
                  />
                ))}
              </div>
            </div>

            <div className="hidden self-center font-mono text-xs text-copper sm:block" aria-hidden="true">
              ◀─
            </div>

            <div className="flex flex-col gap-1.5 rounded-[4px] border border-line-strong bg-mask-raised/70 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-copper">QR</span>
                <span className="font-body text-[11px] text-silk-dim">Dividend / Quotient</span>
              </div>
              <div className="flex flex-wrap items-start gap-1">
                {state.qr.map((token, i) => (
                  <BitCell
                    key={i}
                    token={token}
                    stepKey={position}
                    compact={compact}
                    reduced={reduced}
                    accentTone={
                      state.actionKind === 'done'
                        ? 'tin'
                        : i === state.qr.length - 1 && state.actionKind === 'qbit'
                          ? 'copper'
                          : 'default'
                    }
                    subLabel={i === state.qr.length - 1 ? 'Q0' : String(state.qr.length - 1 - i)}
                  />
                ))}
              </div>
            </div>
          </div>

          {state.actionKind === 'done' && (
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.25 }}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-tin bg-mask-sunken px-3.5 py-2.5"
            >
              <span className="font-body text-sm font-medium text-silk">
                {inputs.n} ÷ {inputs.d}
              </span>
              <div className="flex flex-wrap items-center gap-3 font-mono text-sm">
                <span className="rounded-[3px] border border-tin/60 bg-tin/15 px-2 py-0.5 font-bold text-tin">
                  Quotient = {state.quotient}
                </span>
                <span className="rounded-[3px] border border-copper/60 bg-copper/15 px-2 py-0.5 font-bold text-copper-bright">
                  Remainder = {state.remainder}
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </LayoutGroup>
    </BoardSurface>
  )
}
