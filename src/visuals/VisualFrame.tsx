import {
  Suspense,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import type { VisualId } from '@/content/schema'
import { cn, prefersReducedMotion } from '@/lib/utils'
import { VisualFrameContext } from './context'
import { VISUAL_META } from './meta'
import { visuals } from './registry'
import type { VisualController } from './types'

export interface VisualFrameProps {
  /** Optional VisualId to lazy-load from the registry */
  id?: VisualId
  /** Alias for `id` */
  visual?: VisualId
  /** Custom visual child if not using `id` */
  children?: ReactNode
  /** Instrument title shown in the header */
  title?: ReactNode
  /** Optional silkscreen reference designator (e.g. U01) */
  designator?: string
  /** Compact mode for narrow (~280px) panels */
  compact?: boolean
  /** Initial play state (overridden to false under prefers-reduced-motion) */
  defaultPlaying?: boolean
  className?: string
}

export function VisualFrame({
  id,
  visual,
  children,
  title,
  designator,
  compact = false,
  defaultPlaying = true,
  className,
}: VisualFrameProps) {
  const resolvedId = id ?? visual
  const meta = resolvedId ? VISUAL_META[resolvedId] : undefined
  const heading = title ?? meta?.title ?? 'Interactive visual'
  const refDesignator = designator ?? meta?.designator

  const [playing, setPlaying] = useState<boolean>(() =>
    prefersReducedMotion() ? false : defaultPlaying,
  )
  const [controller, setController] = useState<VisualController | null>(null)

  const syncController = useCallback((next: VisualController | null) => {
    setController(next)
  }, [])

  const ctxValue = useMemo(
    () => ({
      framePlaying: playing,
      frameCompact: compact,
      syncController,
      setFramePlaying: setPlaying,
    }),
    [playing, compact, syncController],
  )

  const LazyVisual = resolvedId ? visuals[resolvedId] : null
  const ariaLabel = typeof heading === 'string' ? heading : (meta?.title ?? 'Interactive visual')

  return (
    <VisualFrameContext.Provider value={ctxValue}>
      <section
        aria-label={ariaLabel}
        className={cn('relative w-full border-y border-line bg-transparent', className)}
      >
        <span aria-hidden className="copper-bus pointer-events-none absolute inset-x-0 top-0 h-px opacity-60" />
        {/* Instrument datum header */}
        <header
          className={cn(
            'flex items-center justify-between gap-2 border-b border-line',
            compact ? 'px-2.5 py-1.5' : 'px-3 py-2',
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            {refDesignator && (
              <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-copper">
                {refDesignator}
              </span>
            )}
            <h3
              className={cn(
                'truncate font-display font-semibold tracking-tight text-silk',
                compact ? 'text-[13px]' : 'text-sm',
              )}
            >
              {heading}
            </h3>
          </div>

          <fieldset
            className="m-0 flex shrink-0 items-center gap-0.5 border-0 p-0"
            aria-label="Animation playback controls"
          >
            <ControlButton
              label="Previous step"
              disabled={!controller}
              onClick={() => controller?.prevStep()}
              compact={compact}
            >
              <SkipBack className="size-3.5" aria-hidden="true" />
            </ControlButton>

            <ControlButton
              label={playing ? 'Pause animation' : 'Play animation'}
              pressed={playing}
              onClick={() => setPlaying((p) => !p)}
              compact={compact}
              accent
            >
              {playing ? (
                <Pause className="size-3.5" aria-hidden="true" />
              ) : (
                <Play className="size-3.5" aria-hidden="true" />
              )}
            </ControlButton>

            <ControlButton
              label="Next step"
              disabled={!controller}
              onClick={() => controller?.nextStep()}
              compact={compact}
            >
              <SkipForward className="size-3.5" aria-hidden="true" />
            </ControlButton>

            <ControlButton
              label="Restart animation"
              disabled={!controller}
              onClick={() => controller?.restart()}
              compact={compact}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
            </ControlButton>
          </fieldset>
        </header>

        {/* 4:3 visual viewport */}
        <div className="relative w-full bg-mask">
          <Suspense
            fallback={
              <div className="grid aspect-[4/3] w-full place-items-center bg-mask font-mono text-xs text-silk-dim">
                Loading visual…
              </div>
            }
          >
            {children ?? (LazyVisual ? <LazyVisual playing={playing} compact={compact} /> : null)}
          </Suspense>
        </div>

        {/* Step rail & narrated caption */}
        <footer
          className={cn(
            'flex flex-col gap-1.5 border-t border-line',
            compact ? 'px-2.5 py-2' : 'px-3 py-2.5',
          )}
        >
          {controller && controller.stepCount > 1 && (
            <div className="flex items-center gap-2">
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-silk-dim">
                <span className="tnum text-copper-bright">
                  {String(controller.currentStep + 1).padStart(2, '0')}
                </span>
                <span className="tnum">/{String(controller.stepCount).padStart(2, '0')}</span>
              </span>
              <div
                className="flex flex-1 items-stretch gap-px"
                role="tablist"
                aria-label="Animation steps"
              >
                {controller.steps.map((stepText, idx) => {
                  const active = idx === controller.currentStep
                  const passed = idx < controller.currentStep
                  return (
                    <button
                      key={stepText}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Step ${idx + 1} of ${controller.stepCount}: ${stepText}`}
                      onClick={() => controller.goToStep(idx)}
                      className={cn(
                        'h-1 flex-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright',
                        active
                          ? 'bg-copper-bright'
                          : passed
                            ? 'bg-tin/70 hover:bg-tin'
                            : 'bg-line-strong hover:bg-copper/60',
                      )}
                    />
                  )
                })}
              </div>
            </div>
          )}

          <p
            aria-live="polite"
            className={cn(
              'm-0 min-h-[2.4em] font-body text-silk-dim',
              compact ? 'text-[12px] leading-[1.35]' : 'text-[13px] leading-[1.4]',
            )}
          >
            {controller ? controller.caption : (meta?.summary ?? 'Ready.')}
          </p>
        </footer>
      </section>
    </VisualFrameContext.Provider>
  )
}

interface ControlButtonProps {
  label: string
  onClick: () => void
  disabled?: boolean
  pressed?: boolean
  compact?: boolean
  accent?: boolean
  children: ReactNode
}

function ControlButton({
  label,
  onClick,
  disabled,
  pressed,
  compact,
  accent,
  children,
}: ControlButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright disabled:pointer-events-none disabled:opacity-35',
        compact ? 'size-6' : 'size-7',
        accent
          ? 'text-copper-bright hover:bg-copper/15 hover:text-copper-bright'
          : 'text-silk-dim hover:bg-mask-raised hover:text-silk',
      )}
    >
      {children}
    </button>
  )
}

export default VisualFrame
