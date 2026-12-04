import {
  Suspense,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { ChevronDown, Info, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import type { VisualId } from '@/content/schema'
import { cn, prefersReducedMotion } from '@/lib/utils'
import { VisualFrameContext } from './context'
import { VISUAL_GUIDES } from './explain'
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
  const guide = resolvedId ? VISUAL_GUIDES[resolvedId] : undefined
  const heading = title ?? meta?.title ?? 'Interactive visual'
  const refDesignator = designator ?? meta?.designator

  const [playing, setPlaying] = useState<boolean>(() =>
    prefersReducedMotion() ? false : defaultPlaying,
  )
  const [controller, setController] = useState<VisualController | null>(null)
  const [guideOpen, setGuideOpen] = useState(!compact)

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
  const rawStepText = controller
    ? (controller.steps[controller.currentStep] ?? controller.caption)
    : (meta?.summary ?? 'Ready.')

  return (
    <VisualFrameContext.Provider value={ctxValue}>
      <section
        aria-label={ariaLabel}
        className={cn(
          'flex w-full flex-col overflow-hidden rounded-[6px] border border-line-strong bg-mask-raised',
          className,
        )}
      >
        {/* Instrument top bezel */}
        <header
          className={cn(
            'flex items-center justify-between gap-2 border-b border-line bg-mask-sunken',
            compact ? 'px-2.5 py-1.5' : 'px-3 py-2',
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            {refDesignator && (
              <span className="shrink-0 rounded-[3px] border border-line-strong bg-mask-raised px-1.5 py-0.5 font-mono text-[10px] font-semibold text-copper">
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

        {/* Plain-English overview so beginners immediately know what the diagram is showing */}
        {guide && (
          <div className={cn('border-b border-line bg-mask-raised/85', compact ? 'px-2.5 py-2' : 'px-3.5 py-2.5')}>
            <p className={cn('m-0 text-silk', compact ? 'text-[12.5px] leading-[1.4]' : 'text-[13.5px] leading-[1.45]')}>
              <span className="mr-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-copper">What this shows:</span>
              {guide.whatItShows}
            </p>
          </div>
        )}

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

        {/* Interactive step buttons + prominent "Happening now" narration + plain-English box legend */}
        <footer
          className={cn(
            'flex flex-col gap-2.5 border-t border-line bg-mask-raised',
            compact ? 'px-2.5 py-2.5' : 'px-3.5 py-3',
          )}
        >
          {/* Prominent active-step callout */}
          <div className="rounded-[5px] border border-copper/45 bg-mask-sunken/85 px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-copper-bright">
                <span className={cn('size-1.5 rounded-full', playing ? 'tw-led-live bg-ok' : 'bg-copper')} aria-hidden />
                {controller ? `Step ${controller.currentStep + 1} of ${controller.stepCount} · Happening now` : 'Overview'}
              </span>
              {controller && controller.stepCount > 1 && (
                <div className="flex items-center gap-1" role="tablist" aria-label="Jump to animation step">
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
                        title={`Step ${idx + 1}: ${stepText}`}
                        onClick={() => controller.goToStep(idx)}
                        className={cn(
                          'grid size-5 place-items-center rounded-[3px] border font-mono text-[10.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-copper-bright',
                          active
                            ? 'border-copper-bright bg-copper text-mask'
                            : passed
                              ? 'border-tin/50 bg-mask-raised text-silk hover:border-copper'
                              : 'border-line text-silk-dim hover:border-copper/60 hover:text-silk',
                        )}
                      >
                        {idx + 1}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
            <p
              aria-live="polite"
              className={cn(
                'm-0 mt-1.5 font-body font-medium text-silk',
                compact ? 'text-[12.5px] leading-[1.4]' : 'text-[13.5px] leading-[1.45]',
              )}
            >
              {rawStepText}
            </p>
          </div>

          {/* Beginner diagram key / box legend & why it matters */}
          {guide && (
            <div className="rounded-[5px] border border-line bg-mask-sunken/50">
              <button
                type="button"
                aria-expanded={guideOpen}
                onClick={() => setGuideOpen((o) => !o)}
                className="flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-[12px] font-semibold text-silk-dim transition-colors hover:text-silk"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.07em] text-copper">
                  <Info className="size-3.5" aria-hidden />
                  How to read this diagram ({guide.legend.length} terms)
                </span>
                <ChevronDown className={cn('size-3.5 transition-transform', guideOpen && 'rotate-180')} aria-hidden />
              </button>
              {guideOpen && (
                <div className="space-y-2 border-t border-line px-3 py-2.5">
                  <dl className="m-0 space-y-1.5">
                    {guide.legend.map(([term, meaning]) => (
                      <div key={term} className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-2 text-[12.5px] leading-[1.35]">
                        <dt className="rounded-[3px] border border-line bg-mask-raised px-1.5 py-0.5 font-mono text-[11px] font-semibold text-copper-bright">
                          {term}
                        </dt>
                        <dd className="m-0 text-silk-dim">{meaning}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="m-0 border-t border-line/70 pt-2 text-[12.5px] leading-[1.4] text-silk-dim">
                    <span className="font-semibold text-silk">Why it matters: </span>
                    {guide.whyItMatters}
                  </p>
                </div>
              )}
            </div>
          )}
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
        'inline-flex items-center justify-center rounded-[3px] border transition-colors disabled:pointer-events-none disabled:opacity-35',
        compact ? 'size-6' : 'size-7',
        accent
          ? 'border-copper/60 bg-copper/15 text-copper-bright hover:border-copper-bright hover:bg-copper/25'
          : 'border-transparent text-silk-dim hover:border-line-strong hover:bg-mask-raised hover:text-silk',
      )}
    >
      {children}
    </button>
  )
}

export default VisualFrame
