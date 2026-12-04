import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { ChevronLeft, ChevronRight, Move3d, Pause, Play, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CameraRig, type Vec3 } from './CameraRig'
import { HardwareLighting } from './lighting'
import {
  isWebglAvailable,
  useInViewport,
  useReducedMotionPref,
  useSceneTheme,
  type SceneTheme,
} from './tokens'

export interface SceneStep {
  id: string
  title: string
  caption: string
  camera: Vec3
  target: Vec3
  /** Autoplay dwell time in ms before advancing to the next step. */
  durationMs?: number
  /** Optional real-number hardware metric shown next to the step title. */
  metric?: string
}

export interface SceneRenderContext {
  stepIndex: number
  step: SceneStep
  playing: boolean
  reducedMotion: boolean
  theme: SceneTheme
  inViewport: boolean
}

export interface SceneShellProps {
  title: string
  ariaLabel: string
  steps: readonly SceneStep[]
  compact?: boolean
  className?: string
  fov?: number
  minDistance?: number
  maxDistance?: number
  shadowScale?: number
  shadowY?: number
  renderScene: (ctx: SceneRenderContext) => ReactNode
}

export class WebglErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  componentDidCatch(_err: Error, _info: ErrorInfo) {
    // Graceful degradation to static step list when WebGL context fails
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export function SceneStaticFallback({
  title,
  steps,
  compact,
}: {
  title: string
  steps: readonly SceneStep[]
  compact?: boolean
}) {
  return (
    <div className="rounded-[6px] border border-line-strong bg-mask-raised p-4 text-silk">
      <div className="flex items-baseline justify-between gap-2 border-b border-line pb-2">
        <h3 className="font-display text-base font-bold text-silk">{title}</h3>
        <span className="text-xs text-silk-dim">3D view unavailable (WebGL off)</span>
      </div>
      <ol className={cn('mt-3 space-y-2.5 text-sm', compact && 'space-y-1.5 text-xs')}>
        {steps.map((s, idx) => (
          <li key={s.id} className="rounded-[4px] border border-line bg-mask-sunken px-3 py-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold text-silk">
                {idx + 1}. {s.title}
              </span>
              {s.metric && <span className="font-mono text-xs text-copper-bright">{s.metric}</span>}
            </div>
            <p className={cn('mt-1 text-silk-dim', compact ? 'text-[12px]' : 'text-sm')}>{s.caption}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

/**
 * Shared stepped-explainer shell for all Part 2 3D scenes:
 * - Responsive aspect ratio: 4:5 under 640px, 16:9 on desktop
 * - Autoplay when in viewport; pauses offscreen and respects prefers-reduced-motion
 * - Smooth camera fly-to per step + clamped OrbitControls
 * - Accessible HTML captions, keyboard controls, and static WebGL fallback
 */
export function SceneShell({
  title,
  ariaLabel,
  steps,
  compact = false,
  className,
  fov = 38,
  minDistance = 2.6,
  maxDistance = 24,
  shadowScale = 16,
  shadowY = -0.02,
  renderScene,
}: SceneShellProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const theme = useSceneTheme()
  const reducedMotion = useReducedMotionPref()
  const inViewport = useInViewport(containerRef)
  const [webglReady] = useState<boolean>(() => isWebglAvailable())

  const [stepIndex, setStepIndex] = useState(0)
  const [userPlaying, setUserPlaying] = useState<boolean>(() => !reducedMotion)
  const [resetNonce, setResetNonce] = useState(0)

  const effectivePlaying = userPlaying && inViewport && !reducedMotion
  const currentStep = steps[stepIndex] ?? steps[0]

  useEffect(() => {
    if (!effectivePlaying || steps.length <= 1) return
    const dwell = currentStep.durationMs ?? 5400
    const id = window.setTimeout(() => {
      setStepIndex((prev) => (prev + 1) % steps.length)
    }, dwell)
    return () => window.clearTimeout(id)
  }, [effectivePlaying, stepIndex, steps.length, currentStep.durationMs])

  const goTo = useCallback(
    (nextIndex: number) => {
      const wrapped = ((nextIndex % steps.length) + steps.length) % steps.length
      setUserPlaying(false)
      setStepIndex(wrapped)
    },
    [steps.length],
  )

  const goPrev = useCallback(() => goTo(stepIndex - 1), [goTo, stepIndex])
  const goNext = useCallback(() => goTo(stepIndex + 1), [goTo, stepIndex])
  const togglePlay = useCallback(() => {
    if (reducedMotion) return
    setUserPlaying((p) => !p)
  }, [reducedMotion])

  const resetCamera = useCallback(() => {
    setResetNonce((n) => n + 1)
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const handleKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goPrev()
      }
    }
    el.addEventListener('keydown', handleKey)
    return () => el.removeEventListener('keydown', handleKey)
  }, [goNext, goPrev])

  if (!webglReady) {
    return (
      <div className={className}>
        <SceneStaticFallback title={title} steps={steps} compact={compact} />
      </div>
    )
  }

  return (
    <section
      ref={containerRef}
      aria-label={title}
      className={cn(
        'overflow-hidden rounded-[6px] border border-line-strong bg-mask-raised',
        className,
      )}
    >
      {/* 3D viewport: 4:5 on phones (<640px), 16:9 on desktop */}
      <div
        className={cn(
          'relative w-full bg-mask-sunken',
          compact ? 'h-[280px] sm:h-[340px] xl:h-[400px]' : 'aspect-[4/5] sm:aspect-video',
        )}
      >
        <WebglErrorBoundary
          fallback={<SceneStaticFallback title={title} steps={steps} compact={compact} />}
        >
          <Canvas
            role="img"
            aria-label={`${ariaLabel}. Step ${stepIndex + 1} of ${steps.length}: ${currentStep.title}. ${currentStep.caption}`}
            dpr={[1, 1.75]}
            frameloop={inViewport && !reducedMotion ? 'always' : 'demand'}
            camera={{
              position: [
                currentStep.camera[0],
                currentStep.camera[1],
                currentStep.camera[2],
              ],
              fov,
              near: 0.1,
              far: 120,
            }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.04,
            }}
          >
            <HardwareLighting theme={theme} shadowScale={shadowScale} shadowY={shadowY} />
            <CameraRig
              cameraPos={currentStep.camera}
              target={currentStep.target}
              reducedMotion={reducedMotion}
              minDistance={minDistance}
              maxDistance={maxDistance}
              resetNonce={resetNonce}
            />
            {renderScene({
              stepIndex,
              step: currentStep,
              playing: effectivePlaying,
              reducedMotion,
              theme,
              inViewport,
            })}
          </Canvas>
        </WebglErrorBoundary>

        {/* Top-left interactive 3D orbit telemetry badge */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-[4px] border border-line-strong bg-mask-raised/85 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.07em] text-silk-dim backdrop-blur-xs"
        >
          <Move3d className="size-3.5 text-copper-bright" />
          <span>3D · Drag to orbit · Scroll to zoom</span>
        </div>

        {/* Reset-view control in top-right corner (always reachable) */}
        <button
          type="button"
          onClick={resetCamera}
          aria-label="Reset camera to current step view"
          title="Reset camera view"
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-[4px] border border-line-strong bg-mask-raised/90 px-2.5 py-1 text-xs font-medium text-silk-dim backdrop-blur-xs transition-colors hover:border-copper hover:text-silk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          <span>Reframe</span>
        </button>

        {/* Bottom copper step progress trace */}
        {steps.length > 1 && (
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-line/50">
            <div
              className="h-full bg-copper-bright transition-[width] duration-500 ease-out"
              style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Controls bar & accessible HTML step caption */}
      <div className={cn('border-t border-line bg-mask-raised', compact ? 'px-3 py-2.5' : 'px-4 py-3.5')}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous step"
              className="inline-flex size-8 items-center justify-center rounded-[4px] border border-line-strong bg-mask-sunken text-silk transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              disabled={reducedMotion}
              aria-label={effectivePlaying ? 'Pause autoplay' : 'Play autoplay'}
              title={reducedMotion ? 'Autoplay disabled for reduced motion' : undefined}
              className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-line-strong bg-mask-sunken px-2.5 text-xs font-medium text-silk transition-colors hover:border-copper hover:text-copper-bright disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
            >
              {effectivePlaying ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
              <span>{effectivePlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next step"
              className="inline-flex size-8 items-center justify-center rounded-[4px] border border-line-strong bg-mask-sunken text-silk transition-colors hover:border-copper hover:text-copper-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>

          {/* Step dots */}
          <fieldset className="m-0 flex items-center gap-1.5 border-0 p-0" aria-label="Scene steps">
            {steps.map((s, idx) => {
              const active = idx === stepIndex
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Step ${idx + 1}: ${s.title}`}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'h-2.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-bright',
                    active
                      ? 'w-6 bg-copper-bright'
                      : 'w-2.5 bg-line-strong hover:bg-copper',
                  )}
                />
              )
            })}
          </fieldset>

          <div className="text-xs text-silk-dim">
            Step {stepIndex + 1} of {steps.length}
          </div>
        </div>

        {/* Real HTML caption */}
        <div className={cn('mt-3', compact && 'mt-2')}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className={cn('font-display font-bold text-silk', compact ? 'text-sm' : 'text-base')}>
              {currentStep.title}
            </h3>
            {currentStep.metric && (
              <span className={cn('rounded-[3px] border border-line bg-mask-sunken px-2 py-0.5 font-mono text-copper-bright', compact ? 'text-[11px]' : 'text-xs')}>
                {currentStep.metric}
              </span>
            )}
          </div>
          {compact && (
            <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-copper">What to look for</p>
          )}
          <p className={cn('mt-1 max-w-[70ch] leading-relaxed text-silk-dim', compact ? 'text-[12.5px]' : 'text-sm')}>
            {currentStep.caption}
          </p>
        </div>
      </div>
    </section>
  )
}
