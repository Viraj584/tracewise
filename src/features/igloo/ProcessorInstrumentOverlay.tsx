import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import type { ProcessorLayer } from './StrataData'
import { RegistrationMark } from './SiliconDecor'
import { worldMotion } from './world-store'

interface ProcessorInstrumentOverlayProps {
  layers: ProcessorLayer[]
  activeLayer: number
  explodePct: number
  isLight: boolean
  reduced: boolean
  active: boolean
  inspected: boolean
}

const LAYER_COUNT = 5
const RETICLE_BRACKETS = [
  'left-0 top-0 border-l border-t',
  'right-0 top-0 border-r border-t',
  'bottom-0 left-0 border-b border-l',
  'bottom-0 right-0 border-b border-r',
]

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function isLayerIndex(index: number) {
  return Number.isInteger(index) && index >= 0 && index < LAYER_COUNT
}

function formatCoordinate(value: number) {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}`
}

export function ProcessorInstrumentOverlay({
  layers,
  activeLayer,
  explodePct,
  isLight,
  reduced,
  active,
  inspected,
}: ProcessorInstrumentOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const calloutRefs = useRef<(HTMLDivElement | null)[]>([])
  const leaderRefs = useRef<(HTMLDivElement | null)[]>([])
  const dotRefs = useRef<(HTMLDivElement | null)[]>([])
  const phaseRefs = useRef<(HTMLDivElement | null)[]>([])
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([])
  const dropRefs = useRef<(HTMLDivElement | null)[]>([])
  const dropLineRefs = useRef<(HTMLDivElement | null)[]>([])
  const reticleRef = useRef<HTMLDivElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const baselineRef = useRef<HTMLDivElement>(null)
  const explosionRef = useRef<HTMLSpanElement>(null)
  const positionRef = useRef(
    Array.from({ length: LAYER_COUNT }, () => ({ x: 0, y: 0, ready: false })),
  )
  const reticlePositionRef = useRef({ left: 0, top: 0, width: 0, height: 0, ready: false })
  const propsRef = useRef({ layers, activeLayer, explodePct, isLight, inspected })

  useEffect(() => {
    propsRef.current = { layers, activeLayer, explodePct, isLight, inspected }
  }, [layers, activeLayer, explodePct, isLight, inspected])

  useEffect(() => {
    if (!active || reduced) return

    const callouts = calloutRefs.current
    const leaders = leaderRefs.current
    const dots = dotRefs.current
    const phases = phaseRefs.current
    const drops = dropRefs.current
    const dropLines = dropLineRefs.current
    const reticle = reticleRef.current
    const readout = readoutRef.current
    let frame = 0
    const renderFrame = () => {
      frame = 0
      const root = rootRef.current
      if (!root) return

      const { width, height } = root.getBoundingClientRect()
      if (width <= 0 || height <= 0) {
        frame = window.requestAnimationFrame(renderFrame)
        return
      }

      const { layers: currentLayers, activeLayer: propActiveLayer, explodePct: currentExplode, isLight: light, inspected: isInspected } = propsRef.current
      const selectedLayer = isLayerIndex(worldMotion.activeLayer)
        ? worldMotion.activeLayer
        : isLayerIndex(propActiveLayer)
          ? propActiveLayer
          : 0
      const hoveredLayer = isLayerIndex(worldMotion.hoveredLayer) && worldMotion.hoveredLayer !== selectedLayer
        ? worldMotion.hoveredLayer
        : -1
      const visibleCallouts = new Set([selectedLayer, hoveredLayer].filter(isLayerIndex))
      const anchors = worldMotion.waferAnchors

      const calloutTargets = new Map<number, { x: number; y: number; anchorX: number; anchorY: number }>()
      for (const layerIndex of visibleCallouts) {
        const anchor = anchors[layerIndex]
        if (!anchor.visible) continue
        const anchorX = clamp(anchor.x * width, 0, width)
        const anchorY = clamp(anchor.y * height, 0, height)
        const dockX = clamp(
          Math.max(width * 0.62, anchorX + 40),
          width * 0.39,
          Math.max(width * 0.39, width - 196),
        )
        const dockY = clamp(
          anchorY + (layerIndex === selectedLayer ? -26 : 26),
          20,
          height - 24,
        )
        calloutTargets.set(layerIndex, { x: dockX, y: dockY, anchorX, anchorY })
      }

      if (calloutTargets.size === 2) {
        const entries = Array.from(calloutTargets.entries())
        const [, first] = entries[0]
        const [secondIndex, second] = entries[1]
        if (Math.abs(first.y - second.y) < 34) {
          calloutTargets.set(secondIndex, {
            ...second,
            y: clamp(first.y + (first.y < height / 2 ? 42 : -42), 20, height - 24),
          })
        }
      }

      for (let index = 0; index < LAYER_COUNT; index++) {
        const callout = calloutRefs.current[index]
        const leader = leaderRefs.current[index]
        const dot = dotRefs.current[index]
        const phase = phaseRefs.current[index]
        const label = labelRefs.current[index]
        const target = calloutTargets.get(index)
        if (!target || !callout || !leader || !dot || !phase || !label) {
          if (callout) callout.style.opacity = '0'
          if (leader) leader.style.opacity = '0'
          if (dot) dot.style.opacity = '0'
          if (phase) phase.style.opacity = '0'
          continue
        }

        const smoothed = positionRef.current[index]
        if (!smoothed.ready) {
          smoothed.x = target.x
          smoothed.y = target.y
          smoothed.ready = true
        } else {
          smoothed.x += (target.x - smoothed.x) * 0.16
          smoothed.y += (target.y - smoothed.y) * 0.16
        }

        const labelEndX = smoothed.x + 3
        const labelEndY = smoothed.y + 7
        const dx = labelEndX - target.anchorX
        const dy = labelEndY - target.anchorY
        leader.style.left = `${target.anchorX}px`
        leader.style.top = `${target.anchorY}px`
        leader.style.width = `${Math.hypot(dx, dy)}px`
        leader.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`
        leader.style.opacity = '1'

        dot.style.left = `${target.anchorX - 1.5}px`
        dot.style.top = `${target.anchorY - 1.5}px`
        dot.style.opacity = '1'

        phase.style.left = `${smoothed.x}px`
        phase.style.top = `${smoothed.y + 4}px`
        phase.style.opacity = '1'

        callout.style.left = `${smoothed.x + 7}px`
        callout.style.top = `${smoothed.y}px`
        callout.style.opacity = '1'
        const layer = currentLayers.find((item) => item.index === index)
        const progress = Math.round(clamp(worldMotion.layerProgress[index] ?? 0, 0, 1) * 100)
        const nextLabel = `L${index} · ${(layer?.shortLabel ?? 'WAFER').toUpperCase()} · ${progress}%`
        if (label.textContent !== nextLabel) label.textContent = nextLabel
      }

      const targetLayer =
        isLayerIndex(worldMotion.hoveredLayer) && anchors[worldMotion.hoveredLayer].visible
          ? worldMotion.hoveredLayer
          : selectedLayer
      const targetAnchor = anchors[targetLayer]
      const reticle = reticleRef.current
      const readout = readoutRef.current
      if (targetAnchor?.visible && reticle && readout) {
        const targetLeft = clamp(targetAnchor.left * width, 0, width)
        const targetTop = clamp(targetAnchor.top * height, 0, height)
        const targetRight = clamp(targetAnchor.right * width, targetLeft, width)
        const targetBottom = clamp(targetAnchor.bottom * height, targetTop, height)
        const box = reticlePositionRef.current
        const next = {
          left: targetLeft,
          top: targetTop,
          width: Math.max(12, targetRight - targetLeft),
          height: Math.max(12, targetBottom - targetTop),
        }
        if (!box.ready) {
          Object.assign(box, next, { ready: true })
        } else {
          box.left += (next.left - box.left) * 0.16
          box.top += (next.top - box.top) * 0.16
          box.width += (next.width - box.width) * 0.16
          box.height += (next.height - box.height) * 0.16
        }

        reticle.style.left = `${box.left}px`
        reticle.style.top = `${box.top}px`
        reticle.style.width = `${box.width}px`
        reticle.style.height = `${box.height}px`
        reticle.style.opacity = '1'
        reticle.style.setProperty(
          '--reticle-ink',
          worldMotion.hoveredLayer >= 0 || isInspected || targetLayer === selectedLayer
            ? 'var(--copper)'
            : 'var(--line-strong)',
        )
        reticle.style.transform = `scale(${worldMotion.impulseEnergy > 0.15 ? 1.04 : 1})`

        const percent = Math.round(clamp(worldMotion.layerProgress[targetLayer] ?? 0, 0, 1) * 100)
        const coordinateText =
          `L${targetLayer} · x${formatCoordinate(worldMotion.probeLocalX)} ` +
          `z${formatCoordinate(worldMotion.probeLocalZ)} · ${percent}%`
        if (readout.textContent !== coordinateText) readout.textContent = coordinateText
        readout.style.left = `${clamp(box.left + box.width + 8, 0, width - 196)}px`
        readout.style.top = `${clamp(box.top + box.height + 8, 0, height - 18)}px`
        readout.style.opacity = '1'
      } else {
        if (reticle) reticle.style.opacity = '0'
        if (readout) readout.style.opacity = '0'
      }

      const baselineY = height - 56
      if (baselineRef.current) {
        baselineRef.current.style.opacity = light ? '1' : '0'
        baselineRef.current.style.bottom = '56px'
      }
      if (explosionRef.current) {
        const percent = Math.round(clamp(currentExplode, 0, 1) * 100)
        const text = `EXPLOSION ${String(percent).padStart(3, '0')}%`
        if (explosionRef.current.textContent !== text) explosionRef.current.textContent = text
        explosionRef.current.style.opacity = light ? '1' : '0'
      }

      for (let index = 0; index < LAYER_COUNT; index++) {
        const drop = dropRefs.current[index]
        const line = dropLineRefs.current[index]
        const anchor = anchors[index]
        if (!light || !anchor.visible || !drop || !line) {
          if (drop) drop.style.opacity = '0'
          if (line) line.style.opacity = '0'
          continue
        }
        const x = clamp(((anchor.left + anchor.right) / 2) * width, 0, width)
        const bottom = clamp(anchor.bottom * height, 0, height)
        drop.style.left = `${x}px`
        drop.style.top = `${baselineY}px`
        drop.style.color = index === selectedLayer ? 'var(--copper)' : 'var(--line-strong)'
        drop.style.opacity = bottom < baselineY ? '1' : '0'
        line.style.left = `${x}px`
        line.style.top = `${bottom}px`
        line.style.height = `${Math.max(0, baselineY - bottom)}px`
        line.style.background = index === selectedLayer
          ? 'repeating-linear-gradient(to bottom, var(--copper) 0 3px, transparent 3px 6px)'
          : 'repeating-linear-gradient(to bottom, var(--line) 0 3px, transparent 3px 6px)'
        line.style.opacity = bottom < baselineY ? '1' : '0'
      }

      frame = window.requestAnimationFrame(renderFrame)
    }

    frame = window.requestAnimationFrame(renderFrame)
    return () => {
      window.cancelAnimationFrame(frame)
      for (const ref of [...callouts, ...leaders, ...dots, ...phases]) {
        if (ref) ref.style.opacity = '0'
      }
      if (reticle) reticle.style.opacity = '0'
      if (readout) readout.style.opacity = '0'
      for (const ref of [...drops, ...dropLines]) {
        if (ref) ref.style.opacity = '0'
      }
    }
  }, [active, reduced])

  const staticBaseline = isLight && reduced && active

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[3] overflow-hidden"
      style={{ display: active ? 'block' : 'none' }}
    >
      {Array.from({ length: LAYER_COUNT }, (_, index) => (
        <div key={`callout-${index}`}>
          <div
            ref={(node) => { calloutRefs.current[index] = node }}
            className="absolute w-[184px] whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.08em] tabular-nums text-silk"
            style={{ opacity: 0 }}
          >
            <span ref={(node) => { labelRefs.current[index] = node }} />
          </div>
          <div
            ref={(node) => { leaderRefs.current[index] = node }}
            className="absolute h-px origin-left"
            style={{
              opacity: 0,
              background: 'linear-gradient(90deg, var(--copper), color-mix(in srgb, var(--copper) 54%, transparent) 72%, transparent)',
            }}
          />
          <div
            ref={(node) => { dotRefs.current[index] = node }}
            className="absolute size-[3px] rounded-full bg-copper"
            style={{ opacity: 0 }}
          />
          <div
            ref={(node) => { phaseRefs.current[index] = node }}
            className="absolute size-[6px] rotate-45 border border-copper bg-mask"
            style={{ opacity: 0 }}
          />
        </div>
      ))}

      <div
        ref={reticleRef}
        className="absolute origin-center"
        style={{ opacity: 0, '--reticle-ink': 'var(--line-strong)' } as CSSProperties}
      >
        {RETICLE_BRACKETS.map((position) => (
          <span
            key={position}
            className={`absolute h-3 w-3 border-[var(--reticle-ink)] ${position}`}
          />
        ))}
      </div>
      <span
        ref={readoutRef}
        className="absolute whitespace-nowrap font-mono text-[10px] tabular-nums text-silk-dim"
        style={{ opacity: 0 }}
      />

      <div
        ref={baselineRef}
        className="absolute inset-x-8 h-px bg-line-strong"
        style={{ bottom: '56px', opacity: staticBaseline ? 1 : 0 }}
      />
      <span
        ref={explosionRef}
        className="absolute bottom-[60px] right-8 font-mono text-[9px] uppercase tracking-[0.12em] tabular-nums text-silk-dim"
        style={{
          opacity: staticBaseline ? 1 : 0,
          visibility: isLight ? 'visible' : 'hidden',
        }}
      >
        EXPLOSION {String(Math.round(clamp(explodePct, 0, 1) * 100)).padStart(3, '0')}%
      </span>
      {Array.from({ length: LAYER_COUNT }, (_, index) => (
        <div key={`drop-${index}`}>
          <div
            ref={(node) => { dropLineRefs.current[index] = node }}
            className="absolute w-px"
            style={{ opacity: 0 }}
          />
          <div
            ref={(node) => { dropRefs.current[index] = node }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ opacity: 0, color: index === activeLayer ? 'var(--copper)' : 'var(--line-strong)' }}
          >
            <RegistrationMark className="text-current" />
          </div>
        </div>
      ))}
    </div>
  )
}
