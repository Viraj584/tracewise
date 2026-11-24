import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useVisualFrameContext } from './context'

gsap.registerPlugin(useGSAP)

export interface StepHelpers {
  /**
   * Begins step `index` on the timeline, adds label `step-${index}`,
   * invokes the step-update callback, and runs `fn` to append tweens.
   * Automatically appends `step-${index}-end` after `hold` seconds.
   */
  step: (index: number, fn: (tl: gsap.core.Timeline) => void, hold?: number) => void
}

export interface UseVisualTimelineOptions {
  scopeRef: RefObject<HTMLElement | SVGSVGElement | null>
  steps: readonly string[]
  playing?: boolean
  compact?: boolean
  /** Build all step tweens into `tl` using `helpers.step(i, ...)` */
  build: (tl: gsap.core.Timeline, helpers: StepHelpers) => void
  /** Extra dependencies that should rebuild the timeline if changed */
  deps?: readonly unknown[]
}

export interface VisualTimelineState {
  currentStep: number
  stepCount: number
  caption: string
  inFrame: boolean
  compact: boolean
  reducedMotion: boolean
}

export function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return reduced
}

export function useInViewport(ref: RefObject<HTMLElement | SVGSVGElement | null>): boolean {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setVisible(entry.isIntersecting)
      },
      { threshold: 0.12 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref])

  return visible
}

/** How many times an explainer plays before it pauses itself. */
const LOOPS = 3

export function useVisualTimeline({
  scopeRef,
  steps,
  playing,
  compact,
  build,
  deps = [],
}: UseVisualTimelineOptions): VisualTimelineState {
  const frame = useVisualFrameContext()
  const reducedMotion = useReducedMotionPref()
  const inViewport = useInViewport(scopeRef)

  const [currentStep, setCurrentStep] = useState<number>(() =>
    reducedMotion ? Math.max(0, steps.length - 1) : 0,
  )

  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const onDoneRef = useRef<() => void>(() => {})
  useEffect(() => {
    onDoneRef.current = () => frame?.setFramePlaying(false)
  })
  const buildRef = useRef(build)
  useEffect(() => {
    buildRef.current = build
  })

  const effectiveCompact = compact ?? frame?.frameCompact ?? false
  const requestedPlaying = playing ?? frame?.framePlaying ?? true
  const shouldRun = requestedPlaying && inViewport && !reducedMotion

  // Build GSAP timeline safely inside useGSAP
  useGSAP(
    () => {
      const tl = gsap.timeline({
        paused: true,
        // Play the explainer a few times, then rest: an endless loop keeps the page repainting at 60 fps.
        repeat: LOOPS - 1,
        repeatDelay: 0.75,
        onComplete: () => onDoneRef.current(),
        defaults: { duration: 0.45, ease: 'power2.out' },
      })

      const helpers: StepHelpers = {
        step: (index, fn, hold = 0.75) => {
          const startLabel = `step-${index}`
          const endLabel = `step-${index}-end`
          tl.addLabel(startLabel)
          tl.call(() => setCurrentStep(index), undefined, startLabel)
          fn(tl)
          tl.addLabel(endLabel)
          if (hold > 0) {
            tl.to({}, { duration: hold })
          }
        },
      }

      buildRef.current(tl, helpers)
      tlRef.current = tl

      if (reducedMotion) {
        const lastIdx = Math.max(0, steps.length - 1)
        const endLabel = `step-${lastIdx}-end`
        if (tl.labels[endLabel] !== undefined) {
          tl.seek(endLabel, false)
        } else {
          tl.progress(0.999, false)
        }
        tl.pause()
        setCurrentStep(lastIdx)
      } else if (shouldRun) {
        tl.play(0)
      } else {
        const endLabel = 'step-0-end'
        if (tl.labels[endLabel] !== undefined) {
          tl.seek(endLabel, false)
        }
        tl.pause()
        setCurrentStep(0)
      }

      return () => {
        tlRef.current = null
      }
    },
    { scope: scopeRef, dependencies: [reducedMotion, steps.length, ...deps], revertOnUpdate: true },
  )

  // Synchronize play/pause with visibility & props
  useEffect(() => {
    const tl = tlRef.current
    if (!tl) return
    if (shouldRun) {
      // finished its loops earlier: pressing play starts it over
      if (tl.progress() >= 1) tl.restart()
      else tl.resume()
    } else {
      tl.pause()
    }
  }, [shouldRun])

  const goToStep = useCallback(
    (index: number) => {
      const tl = tlRef.current
      if (!tl || steps.length === 0) return
      const clamped = ((index % steps.length) + steps.length) % steps.length
      frame?.setFramePlaying(false)
      const startLabel = `step-${clamped}`
      const endLabel = `step-${clamped}-end`
      setCurrentStep(clamped)
      if (!reducedMotion && tl.labels[startLabel] !== undefined && tl.labels[endLabel] !== undefined) {
        tl.pause()
        tl.tweenFromTo(startLabel, endLabel, { ease: 'none' })
      } else if (tl.labels[endLabel] !== undefined) {
        tl.seek(endLabel, false)
        tl.pause()
      } else {
        tl.progress((clamped + 1) / steps.length, false)
        tl.pause()
      }
    },
    [frame, reducedMotion, steps.length],
  )

  const nextStep = useCallback(() => {
    goToStep(currentStep + 1)
  }, [currentStep, goToStep])

  const prevStep = useCallback(() => {
    goToStep(currentStep - 1)
  }, [currentStep, goToStep])

  const restart = useCallback(() => {
    const tl = tlRef.current
    if (!tl) return
    setCurrentStep(0)
    if (reducedMotion) {
      const endLabel = 'step-0-end'
      if (tl.labels[endLabel] !== undefined) {
        tl.seek(endLabel, false)
      } else {
        tl.seek(0, false)
      }
      tl.pause()
      return
    }
    tl.restart(true, false)
    if (frame) {
      frame.setFramePlaying(true)
    } else if (playing === false) {
      tl.pause()
    }
  }, [frame, playing, reducedMotion])

  const caption = useMemo(() => {
    const text = steps[currentStep] ?? steps[0] ?? ''
    return `${currentStep + 1}/${steps.length} — ${text}`
  }, [currentStep, steps])

  const syncController = frame?.syncController
  useEffect(() => {
    if (!syncController) return
    syncController({
      stepCount: steps.length,
      currentStep,
      caption,
      steps,
      nextStep,
      prevStep,
      restart,
      goToStep,
    })
  }, [syncController, steps, currentStep, caption, nextStep, prevStep, restart, goToStep])

  useEffect(() => {
    return () => {
      syncController?.(null)
    }
  }, [syncController])

  return {
    currentStep,
    stepCount: steps.length,
    caption,
    inFrame: frame !== null,
    compact: effectiveCompact,
    reducedMotion,
  }
}
