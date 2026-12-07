import { useEffect, useRef, useState } from 'react'
import { cn, prefersReducedMotion } from '@/lib/utils'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-.:#'

/**
 * TA-03 Scramble Decode: decodes technical coordinate/stratum labels with zero DOM reflow
 * and instant static fallback under `prefers-reduced-motion: reduce`.
 */
export function ScrambleText({
  text,
  triggerKey,
  className,
  as: Tag = 'span',
}: {
  text: string
  triggerKey?: string | number
  className?: string
  as?: 'span' | 'p' | 'div'
}) {
  const [display, setDisplay] = useState(text)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const chars = Array.from(text)
    const duration = 360
    const start = performance.now()

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const resolvedCount = Math.floor(progress * chars.length)
      const next = chars
        .map((ch, idx) => {
          if (ch === ' ' || ch === '/' || ch === '·') return ch
          if (idx < resolvedCount) return ch
          return GLYPHS[(idx * 7 + Math.floor(now / 28)) % GLYPHS.length]
        })
        .join('')
      setDisplay(next)
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        setDisplay(text)
      }
    }

    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [text, triggerKey])

  const shown = prefersReducedMotion() ? text : display

  return (
    <Tag aria-label={text} className={cn('tnum', className)}>
      <span aria-hidden="true">{shown}</span>
    </Tag>
  )
}

/**
 * TA-04 Masked Rise: crisp single-beat reveal for the primary hero headline.
 * Static unmasked headline renders immediately under `prefers-reduced-motion`.
 */
export function MaskedRise({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || typeof el.animate !== 'function') return
    const anim = el.animate(
      [
        { transform: 'translateY(105%)', opacity: 0 },
        { transform: 'translateY(0%)', opacity: 1 },
      ],
      { duration: 620, easing: 'cubic-bezier(0.2, 0.9, 0.2, 1)', fill: 'both' },
    )
    return () => anim.cancel()
  }, [text])

  return (
    <span aria-label={text} className={cn('inline-block overflow-hidden align-bottom', className)}>
      <span ref={ref} aria-hidden="true" className="inline-block will-change-transform">
        {text}
      </span>
    </span>
  )
}

/**
 * TA-13 RGB/Signal Glitch Ident: restrained 150ms micro signal pulse on stratum lock.
 */
export function GlitchIdent({
  label,
  pulseKey,
  className,
}: {
  label: string
  pulseKey?: string | number
  className?: string
}) {
  return (
    <span key={pulseKey} aria-label={label} className={cn('tw-ident-pulse inline-flex items-center gap-1.5 font-mono', className)}>
      <span aria-hidden="true">{label}</span>
    </span>
  )
}
