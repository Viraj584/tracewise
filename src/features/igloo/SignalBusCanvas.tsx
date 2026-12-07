import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { getPaletteSpec, useTheme } from '@/lib/theme'
import { useWorldStore, worldMotion } from './world-store'

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return reduced
}

function useTabVisible(): boolean {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true
    return document.visibilityState !== 'hidden'
  })

  useEffect(() => {
    if (typeof document === 'undefined') return
    const onVisibilityChange = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  return visible
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '')
  const num = Number.parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16)
  const r = (num >> 16) & 255
  const g = (num >> 8) & 255
  const b = num & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

/** Smooth trapezoidal clock pulse wave in [-1..+1] with crisp hardware slew edges */
function sampleClockPulse(phase: number): number {
  const frac = ((phase % 1) + 1) % 1
  const slew = 0.045
  if (frac < slew) return -1 + (2 * frac) / slew
  if (frac < 0.5) return 1
  if (frac < 0.5 + slew) return 1 - (2 * (frac - 0.5)) / slew
  return -1
}

export function SignalBusCanvas() {
  const palette = useTheme((s) => s.palette)
  const paletteSpec = useMemo(() => getPaletteSpec(palette), [palette])
  const ambientPaused = useWorldStore((s) => s.ambientPaused)
  const reducedMotion = usePrefersReducedMotion()
  const tabVisible = useTabVisible()

  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [inView, setInView] = useState<boolean>(true)

  const phaseRef = useRef<number>(0)
  const smoothVelocityRef = useRef<number>(0)
  const lastPointerRef = useRef<{ x: number; y: number; t: number }>({ x: 0, y: 0, t: 0 })

  const isLight = paletteSpec.mode === 'light'
  const shouldAnimate = inView && tabVisible && !ambientPaused && !reducedMotion

  // Pause automatically when scrolled offscreen
  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setInView(entry.isIntersecting)
      },
      { rootMargin: '80px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const drawFrame = useCallback(
    (phase: number, velocityBoost: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.width / dpr
      const height = canvas.height / dpr
      if (width <= 0 || height <= 0) return

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, width, height)

      const midY = height * 0.5
      const { three } = paletteSpec
      const channelAColor = three.primary
      const channelBColor = three.wire
      const tickColor = isLight ? hexToRgba(three.die, 0.24) : hexToRgba(three.wire, 0.3)
      const ruleColor = isLight ? hexToRgba(three.die, 0.14) : hexToRgba(three.secondary, 0.34)
      const labelColor = isLight ? hexToRgba(three.die, 0.72) : hexToRgba(three.overheadLight, 0.68)

      // 1. Center horizontal datum hairline + subtle millimeter ticks
      ctx.strokeStyle = ruleColor
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, Math.round(midY) + 0.5)
      ctx.lineTo(width, Math.round(midY) + 0.5)
      ctx.stroke()

      ctx.strokeStyle = tickColor
      ctx.beginPath()
      const step = 10
      for (let x = 0; x <= width; x += step) {
        const isMajor = x % 50 === 0
        const tickHalf = isMajor ? 5 : 2
        const px = Math.round(x) + 0.5
        ctx.moveTo(px, height - 1)
        ctx.lineTo(px, height - 1 - tickHalf * 1.4)
        if (isMajor) {
          ctx.moveTo(px, midY - 3)
          ctx.lineTo(px, midY + 3)
        }
      }
      ctx.stroke()

      // Soft horizontal edge fade mask via linear gradients on strokes
      const buildChannelGrad = (hex: string, alpha: number) => {
        const g = ctx.createLinearGradient(0, 0, width, 0)
        g.addColorStop(0, 'rgba(0,0,0,0)')
        g.addColorStop(0.06, hex)
        g.addColorStop(0.94, hex)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.globalAlpha = alpha
        return g
      }

      // 2. Channel A: Primary palette square/clock pulse wave (three.primary)
      const clockCycles = Math.max(8, Math.round(width / 92))
      const clockAmp = 11.5
      ctx.strokeStyle = buildChannelGrad(channelAColor, isLight ? 0.82 : 0.88)
      ctx.lineWidth = 1.35
      ctx.lineJoin = 'round'
      ctx.beginPath()
      const stepX = 2
      for (let x = 0; x <= width; x += stepX) {
        const nx = x / width
        const p = nx * clockCycles - phase * 0.42
        const v = sampleClockPulse(p)
        const y = midY - 5 - v * clockAmp * 0.65
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()

      // 3. Channel B: Secondary wire palette modulated carrier sine (three.wire)
      const carrierCycles = Math.max(10, Math.round(width / 64))
      const modFreq = 1 + velocityBoost * 0.35
      const modAmp = 9.5 + velocityBoost * 5.2
      ctx.strokeStyle = buildChannelGrad(channelBColor, isLight ? 0.84 : 0.92)
      ctx.lineWidth = 1.5
      ctx.beginPath()
      for (let x = 0; x <= width; x += stepX) {
        const nx = x / width
        const envelope = 0.55 + 0.45 * Math.sin(nx * Math.PI * 3.0 + phase * 0.85)
        const carrier = Math.sin((nx * carrierCycles * modFreq - phase * 1.15) * Math.PI * 2)
        const harmonic = 0.22 * Math.sin((nx * carrierCycles * 2.1 + phase * 0.6) * Math.PI * 2)
        const y = midY + 5 + (carrier * envelope + harmonic) * modAmp
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()

      // Minimal unboxed channel legend ticks (tabular mono)
      ctx.globalAlpha = 1
      ctx.font = '500 9px "JetBrains Mono Variable", ui-monospace, monospace'
      ctx.textBaseline = 'top'
      ctx.fillStyle = channelAColor
      ctx.fillText('CH.A CLK', 2, 3)

      ctx.fillStyle = channelBColor
      ctx.fillText('CH.B BUS', 64, 3)

      ctx.fillStyle = labelColor
      ctx.textAlign = 'right'
      ctx.fillText(paletteSpec.wadaId, width - 2, 3)

      ctx.restore()
    },
    [paletteSpec, isLight],
  )

  // Keep canvas crisp across container resizes, DPR changes & palette switches
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const syncSize = () => {
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.floor(rect.width))
      const h = Math.max(1, Math.floor(rect.height))
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      drawFrame(phaseRef.current, smoothVelocityRef.current)
    }

    syncSize()

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncSize)
      ro.observe(container)
      return () => ro.disconnect()
    }

    window.addEventListener('resize', syncSize)
    return () => window.removeEventListener('resize', syncSize)
  }, [drawFrame])

  // Drive RAF only when visible, unpaused, and reduced-motion is off
  useEffect(() => {
    if (!shouldAnimate) {
      drawFrame(phaseRef.current, 0)
      return
    }

    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      // Smoothly damp pointer + scroll velocity reaction
      const combinedVel =
        Math.max(0, worldMotion.pointerVelocity) +
        Math.min(1.1, Math.abs(worldMotion.scrollVelocity) * 0.65)
      const targetVel = Math.min(2, combinedVel)
      const alpha = 1 - Math.exp(-6.5 * dt)
      smoothVelocityRef.current += (targetVel - smoothVelocityRef.current) * alpha
      worldMotion.pointerVelocity *= Math.exp(-4.2 * dt)

      phaseRef.current += dt * (0.9 + smoothVelocityRef.current * 0.45)
      drawFrame(phaseRef.current, smoothVelocityRef.current)
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
    }
  }, [shouldAnimate, drawFrame])

  const handlePointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const now = performance.now()
    const prev = lastPointerRef.current
    if (prev.t > 0) {
      const dtMs = Math.max(8, now - prev.t)
      const speed = Math.hypot(e.clientX - prev.x, e.clientY - prev.y) / dtMs
      worldMotion.pointerVelocity = Math.min(2, Math.max(worldMotion.pointerVelocity, speed * 1.25))
    }
    lastPointerRef.current = { x: e.clientX, y: e.clientY, t: now }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative h-14 w-full overflow-hidden select-none"
      aria-hidden="true"
      onPointerMove={handlePointerMove}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
