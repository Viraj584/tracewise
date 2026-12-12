import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Keyboard, Layers, Orbit, Plus, Terminal, X } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { languageCatalog, roadmapCatalog } from '@/content'
import { ProcessorElevationFallback } from '@/features/igloo/ProcessorElevationFallback'
import { ProcessorInstrumentOverlay } from '@/features/igloo/ProcessorInstrumentOverlay'
import { SignalBusCanvas } from '@/features/igloo/SignalBusCanvas'
import { DatumRule, LithoFiducial } from '@/features/igloo/SiliconDecor'
import {
  playCompletionChime,
  playPaletteTick,
  playShockwaveRipple,
  playWaferDetent,
  updateExplosionHum,
} from '@/features/igloo/sound-engine'
import { buildProcessorLayers, REFERENCE_ATLAS_LINKS, type ProcessorLayer } from '@/features/igloo/StrataData'
import { BENCH_SHORTCUTS, useBenchKeyboard } from '@/features/igloo/useBenchKeyboard'
import {
  triggerLayerSealFlash,
  triggerWaferImpulse,
  useWorldStore,
  worldMotion,
  type ProcessorViewMode,
} from '@/features/igloo/world-store'
import { useProgress } from '@/lib/progress'
import { getPaletteSpec, useTheme } from '@/lib/theme'
import { cn, prefersReducedMotion } from '@/lib/utils'
import { ResumePath } from '@/features/paths/ResumePath'
import { Board } from './Board'

const VIEW_MODES: readonly { id: ProcessorViewMode; label: string }[] = [
  { id: 'solid', label: 'SOLID' },
  { id: 'xray', label: 'X-RAY' },
  { id: 'thermal', label: 'THERMAL' },
]

function DiagnosticMode({ compact = false }: { compact?: boolean }) {
  const mode = useWorldStore((s) => s.viewMode)
  const setMode = useWorldStore((s) => s.setViewMode)
  return (
    <fieldset aria-label="3D silicon diagnostic view mode" className={cn('inline-flex items-center',
      compact ? 'gap-3' : 'rounded-full border border-line bg-mask-raised/70 p-1')}>
      {VIEW_MODES.map(({ id, label }) => (
        <label key={id} className={cn(
          'relative inline-flex min-h-11 min-w-11 items-center justify-center transition-colors',
          compact ? 'border-b-2 px-0.5' : 'rounded-full px-3',
          mode === id
            ? compact ? 'border-copper font-semibold text-copper' : 'bg-copper font-semibold text-mask'
            : 'border-transparent text-silk-dim hover:text-silk',
        )}>
          <input type="radio" name="diagnostic" value={id} checked={mode === id}
            className="absolute inset-0 size-full cursor-pointer appearance-none rounded-[inherit]"
            onChange={() => {
              setMode(id)
              if (useWorldStore.getState().soundEnabled) playPaletteTick()
            }} />
          {label}
        </label>
      ))}
    </fieldset>
  )
}

const ProcessorWorld = lazy(() =>
  import('@/features/igloo/ProcessorWorld').then((m) => ({ default: m.ProcessorWorld })),
)

function useReducedMotionFlag(): boolean {
  const [reduced, setReduced] = useState(() => prefersReducedMotion())
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

function useDesktopPinMode(reduced: boolean): boolean {
  const [canPin, setCanPin] = useState(() => {
    if (typeof window === 'undefined') return true
    return window.innerWidth >= 1024 && window.innerHeight >= 640 && !window.matchMedia('(pointer: coarse)').matches
  })
  useEffect(() => {
    if (typeof window === 'undefined') return
    const update = () => {
      setCanPin(window.innerWidth >= 1024 && window.innerHeight >= 640 && !window.matchMedia('(pointer: coarse)').matches)
    }
    update()
    window.addEventListener('resize', update, { passive: true })
    return () => window.removeEventListener('resize', update)
  }, [])
  return canPin && !reduced
}

export default function HomePage() {
  const done = useProgress((s) => s.done)
  const theme = useTheme((s) => s.theme)
  const palette = useTheme((s) => s.palette)
  const paletteSpec = getPaletteSpec(palette)
  const activeLayer = useWorldStore((s) => s.activeLayer)
  const setActiveLayer = useWorldStore((s) => s.setActiveLayer)
  const setHoveredLayer = useWorldStore((s) => s.setHoveredLayer)
  const ambientPaused = useWorldStore((s) => s.ambientPaused)
  const freeOrbit = useWorldStore((s) => s.freeOrbit)
  const toggleFreeOrbit = useWorldStore((s) => s.toggleFreeOrbit)
  const soundEnabled = useWorldStore((s) => s.soundEnabled)

  const reduced = useReducedMotionFlag()
  const isPinned = useDesktopPinMode(reduced)

  const { layers, totals, atlasCounts } = useMemo(() => buildProcessorLayers(), [])
  const viewerRef = useRef<HTMLDivElement>(null)

  const trackRef = useRef<HTMLElement>(null)
  const [stageVisible, setStageVisible] = useState(true)
  const [explodePct, setExplodePct] = useState(18)
  /** Igloo.inc interaction-gated detail reveal: null while scrolling, unfolds cleanly on wafer/button interaction */
  const [inspectedLayer, inspect] = useState<number | null>(null)
  const [hoveredPinLabel, setHoveredPinLabel] = useState<string | null>(null)
  const [keysLegendOpen, setKeysLegendOpen] = useState(false)
  const [directoryView, setDirectoryView] = useState<'schematic' | 'ledger'>(() => window.innerWidth < 768 ? 'ledger' : 'schematic')

  const lastPctRef = useRef(18)
  const lastLayerRef = useRef(activeLayer)
  const prevLayerProgressRef = useRef<[number, number, number, number, number]>([0, 0, 0, 0, 0])
  const targetLayer = useRef<number | null>(null)
  const manualSeparation = useRef<number | null>(null)
  const lastScrollYRef = useRef(0)
  const lastScrollTimeRef = useRef(0)

  const chipDone = useCallback(
    (prefixes: string[]) => Object.keys(done).filter((k) => prefixes.some((p) => k.startsWith(p))).length,
    [done],
  )

  // Mastery-driven 3D Silicon Die Illumination, Silicon Aging, Seal Flash & Laser-Etched Progress Silks
  useEffect(() => {
    let grandTotal = 0
    let grandCompleted = 0
    for (let i = 0; i < layers.length && i < 5; i++) {
      const layer = layers[i]
      let layerTotal = 0
      let layerCompleted = 0
      const etches: string[] = []
      for (const { chip } of layer.subjects) {
        const t = totals[chip.id] ?? 0
        const c = Math.min(t, chipDone(chip.prefixes))
        layerTotal += t
        layerCompleted += c
        if (c > 0) {
          const shortWord = chip.title.split(/[\s/&]+/)[0]?.toUpperCase() ?? chip.id.toUpperCase()
          etches.push(`${chip.ref} ${shortWord}`)
        }
      }
      grandTotal += layerTotal
      grandCompleted += layerCompleted
      const ratio = layerTotal > 0 ? Math.min(1, layerCompleted / layerTotal) : 0
      const prev = prevLayerProgressRef.current[i]
      worldMotion.layerProgress[i] = ratio
      worldMotion.etchedRegistry[i] = etches
      if (prev < 1 && ratio >= 1) {
        triggerLayerSealFlash(i)
        if (useWorldStore.getState().soundEnabled) {
          playCompletionChime()
        }
      }
      prevLayerProgressRef.current[i] = ratio
    }
    worldMotion.completedTotal = grandCompleted
    worldMotion.totalUnits = grandTotal
    worldMotion.etchVersion += 1
  }, [layers, totals, chipDone])

  // Sync optional explosion depth sub-harmonic drone with scroll stage visibility & audio opt-in
  useEffect(() => {
    const humActive = soundEnabled && stageVisible && !ambientPaused && !reduced
    updateExplosionHum(explodePct / 100, humActive)
    return () => {
      updateExplosionHum(0, false)
    }
  }, [explodePct, soundEnabled, stageVisible, ambientPaused, reduced])

  const setInspectedLayer = useCallback((layer: number | null) => {
    worldMotion.hoveredSubjectIdx = -1
    setHoveredPinLabel(null)
    inspect(layer)
  }, [])

  // Close inspected detail tray on Escape
  useEffect(() => {
    if (inspectedLayer === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedLayer(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inspectedLayer, setInspectedLayer])

  // Pause 3D WebGL stage offscreen when browsing #directory / footer
  useEffect(() => {
    const el = isPinned ? trackRef.current : viewerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => setStageVisible(Boolean(entry?.isIntersecting)),
      { rootMargin: '140px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [isPinned])

  const separate = useCallback((amount: number) => {
    worldMotion.explode = amount
    const pct = Math.round(amount * 100)
    if (lastPctRef.current !== pct) {
      lastPctRef.current = pct
      setExplodePct(pct)
    }
  }, [])

  // A deliberate selection owns the camera until scrolling resumes. Don't fight
  // native smooth scrolling by selecting all the intervening layers in turn.
  useEffect(() => {
    const track = trackRef.current
    if (!track || !isPinned) {
      worldMotion.scroll = lastLayerRef.current / 4
      separate(0.88)
      return
    }
    const update = () => {
      const now = performance.now()
      const dy = window.scrollY - lastScrollYRef.current
      const dt = Math.max(8, now - lastScrollTimeRef.current)
      lastScrollYRef.current = window.scrollY
      lastScrollTimeRef.current = now
      worldMotion.scrollVelocity = Math.max(-3.5, Math.min(3.5, (dy / dt) * 1.4))
      const rect = track.getBoundingClientRect()
      const progress = Math.max(0, Math.min(1, (56 - rect.top) / Math.max(1, rect.height - window.innerHeight + 56)))
      worldMotion.scroll = progress
      if (targetLayer.current !== null) return
      if (dy) manualSeparation.current = null
      separate(manualSeparation.current ?? 0.18 + 0.82 * progress * (2 - progress))

      const next = Math.min(4, Math.floor(progress * 5))
      if (next !== lastLayerRef.current) {
        lastLayerRef.current = next
        setActiveLayer(next)
        setInspectedLayer(null)
        if (useWorldStore.getState().soundEnabled) playWaferDetent(next)
      }
    }
    const release = () => { targetLayer.current = null }
    const settle = () => {
      if (targetLayer.current === null) return
      release()
      update()
    }
    const interrupt = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) release()
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('scrollend', settle)
    window.addEventListener('wheel', release, { passive: true })
    window.addEventListener('pointerdown', release)
    window.addEventListener('keydown', interrupt)
    return () => {
      release()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('scrollend', settle)
      window.removeEventListener('wheel', release)
      window.removeEventListener('pointerdown', release)
      window.removeEventListener('keydown', interrupt)
    }
  }, [isPinned, setActiveLayer, setInspectedLayer, separate])

  const interactLayer = useCallback(
    (idx: number, openDetails = true) => {
      const next = Math.max(0, Math.min(4, idx))
      const opening = openDetails && inspectedLayer !== next
      setInspectedLayer(opening ? next : null)
      setActiveLayer(next)
      lastLayerRef.current = next
      triggerWaferImpulse(next, 1.35)
      if (useWorldStore.getState().soundEnabled) playShockwaveRipple(next)
      const track = trackRef.current
      if (isPinned && track) {
        const rect = track.getBoundingClientRect()
        const ratio = (next + 0.28) / 5
        const offset = rect.top - 56 + ratio * (rect.height - window.innerHeight + 56)
        manualSeparation.current = opening ? 1 : 0.18 + 0.82 * ratio * (2 - ratio)
        separate(manualSeparation.current)
        if (Math.abs(offset) > 1) {
          targetLayer.current = next
          window.scrollBy({ top: offset, behavior: 'smooth' })
        }
      } else {
        worldMotion.scroll = next / 4
        if (opening) requestAnimationFrame(() => {
          document.getElementById(`layer-section-${next}`)?.scrollIntoView({
            behavior: reduced ? 'instant' : 'smooth', block: 'nearest',
          })
        })
      }
    },
    [isPinned, inspectedLayer, reduced, setActiveLayer, setInspectedLayer, separate],
  )

  const jumpToDirectory = useCallback(() => {
    const el = document.getElementById('directory')
    if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }, [reduced])

  const toggleExplodeState = useCallback(() => {
    manualSeparation.current = worldMotion.explode < 0.65 ? 1 : 0.18
    separate(manualSeparation.current)
    triggerWaferImpulse(activeLayer, 0.9)
  }, [activeLayer, separate])

  useBenchKeyboard({
    enabled: stageVisible,
    activeLayer,
    onSelectLayer: (idx, openDetails) => interactLayer(idx, Boolean(openDetails)),
    onToggleInspect: () => interactLayer(activeLayer, true),
    onCollapseInspect: () => {
      setInspectedLayer(null)
      setKeysLegendOpen(false)
    },
    onToggleExplode: toggleExplodeState,
    onToggleLegend: () => setKeysLegendOpen((v) => !v),
  })

  const currentLayer = layers[activeLayer] ?? layers[0]
  const isInspected = inspectedLayer === currentLayer.index
  const pathAction = (
    <Link viewTransition to="/roadmaps" className="trace-action">
      Find my path <ArrowRight className="size-4" aria-hidden />
    </Link>
  )

  return (
    <div className="relative">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {currentLayer.code}: {currentLayer.title}
        {isInspected ? ' — module details expanded' : ''}
      </div>

      {/* =====================================================================
          DESKTOP PINNED 360VH IGLOO-STYLE EXPLODED PROCESSOR STAGE
          Scroll orbits & explodes quietly; details unfold ONLY on interaction!
      ===================================================================== */}
      {isPinned ? (
        <section
          ref={trackRef}
          aria-label="Interactive 5-layer exploded silicon processor"
          className="relative h-[360vh]"
        >
          <div className="processor-stage sticky top-14 flex h-[calc(100dvh-56px)] flex-col overflow-hidden">
            {/* Full-bleed 3D Exploded Processor + Physics + GPU Ion Particles */}
            <div className="absolute inset-0 z-0">
              <Suspense
                fallback={
                  <ProcessorElevationFallback
                    activeLayer={activeLayer}
                    onSelectLayer={(i) => interactLayer(i, true)}
                    light={theme === 'light'}
                  />
                }
              >
                <ProcessorWorld
                  activeLayer={activeLayer}
                  onSelectLayer={(i) => interactLayer(i, true)}
                  isVisible={stageVisible}
                  expanded={isInspected}
                />
              </Suspense>
            </div>

            {/* Subtle dark-mode atmospheric edge vignette & micro-grain framing */}
            {theme !== 'light' && !reduced && (
              <div aria-hidden className="silicon-vignette pointer-events-none absolute inset-0 z-[1]" />
            )}

            {/* 3D->DOM Engineering Balloon Callouts, Lock-On Inspection Reticle & Cleanroom Blueprint Drop-Lines */}
            <ProcessorInstrumentOverlay
              layers={layers}
              activeLayer={activeLayer}
              explodePct={explodePct / 100}
              isLight={theme === 'light'}
              reduced={reduced}
              active={stageVisible && isInspected && !ambientPaused}
              inspected={isInspected}
            />

            {/* Subtle borderless left legibility veil — expands gently only when detail tray opens */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-[2] transition-opacity duration-300"
              style={{
                background: isInspected
                  ? 'linear-gradient(90deg, var(--mask) 0%, color-mix(in oklab, var(--mask) 90%, transparent) 38%, color-mix(in oklab, var(--mask) 32%, transparent) 58%, transparent 74%)'
                  : 'linear-gradient(90deg, color-mix(in oklab, var(--mask) 88%, transparent) 0%, color-mix(in oklab, var(--mask) 45%, transparent) 30%, transparent 56%)',
              }}
            />

            {/* Top Minimal Peripheral Coordinate Datum + Diagnostic Modes & 360 Orbit */}
            <div className="relative z-10 flex w-full items-center justify-between gap-4 px-[4vw] py-3 font-mono text-[11px] tracking-[0.06em] text-silk-dim">
              <div className="flex min-w-0 items-center gap-4">
                <LithoFiducial code={hoveredPinLabel ? `Pin ${hoveredPinLabel}` : currentLayer.code} />
              </div>

              <div className="flex shrink-0 items-center gap-3">
                {/* Segmented diagnostic render mode selector: SOLID · X-RAY · THERMAL */}
                <DiagnosticMode />

                <span aria-hidden className="h-3 w-px bg-line" />

                {/* Free 360-degree camera orbit toggle */}
                <button
                  type="button"
                  onClick={() => {
                    toggleFreeOrbit()
                    if (soundEnabled) playPaletteTick()
                  }}
                  aria-pressed={freeOrbit}
                  title={freeOrbit ? 'Exit free 360° orbit (drag canvas to rotate)' : 'Unlock free 360° drag orbit'}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-1.5 border-b-2 transition-colors',
                    freeOrbit
                      ? 'border-signal font-semibold text-signal'
                      : 'border-transparent text-silk-dim hover:text-silk',
                  )}
                >
                  <Orbit className="size-3.5 shrink-0" aria-hidden />
                  <span>360°</span>
                </button>

                <span aria-hidden className="hidden h-3 w-px bg-line lg:inline-block" />
                <button
                  type="button"
                  onClick={jumpToDirectory}
                  className="ta-track-breathe inline-flex min-h-[44px] items-center gap-1.5 text-silk transition-colors hover:text-copper"
                >
                  All subjects
                  <ArrowDown className="size-3.5 text-copper" aria-hidden />
                </button>
              </div>
            </div>

            <div className="pointer-events-none relative z-10 flex min-h-0 flex-1 items-center justify-between pl-[5vw] pr-[2.5vw]">
              <div className={cn('pointer-events-auto max-h-full overflow-y-auto overscroll-contain py-3 pr-2',
                isInspected ? 'w-[42vw]' : 'w-[35vw]')}>
                <div key={currentLayer.index} className="path-signal">
                  <div className="flex items-center gap-3 font-mono text-xs text-silk-dim">
                    <span className="text-copper-bright">0{currentLayer.index + 1} / 05</span>
                    <span aria-hidden className="h-px w-10 bg-copper" />
                    {currentLayer.shortLabel}
                  </div>
                  <h1 className={cn('my-5 font-display font-[750] leading-[.98] tracking-[-.03em] [font-stretch:84%]',
                    isInspected ? 'text-[clamp(2rem,3vw,3.6rem)]' : 'text-[clamp(3.1rem,5.9vw,7.5rem)]')}>
                    {currentLayer.index === 0 && !isInspected ? <>Inside the<br />machine<span className="text-copper">.</span></> : currentLayer.title}
                  </h1>
                  {!isInspected && <p className="max-w-[35ch] text-[clamp(1.05rem,1.38vw,1.32rem)] leading-[1.46] text-silk-dim">
                    {currentLayer.index === 0
                      ? 'Learn computer engineering, from your first bit to the systems behind modern software.'
                      : currentLayer.thesis}
                  </p>}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                  {!isInspected && pathAction}
                  <button type="button" onClick={() => interactLayer(currentLayer.index, true)}
                    aria-expanded={isInspected} aria-controls="layer-detail-tray"
                    className="group inline-flex min-h-11 items-center gap-2 text-base font-semibold transition-colors hover:text-copper">
                    {isInspected ? <X className="size-4 text-copper" aria-hidden /> :
                      <Plus className="size-4 text-copper transition-transform group-hover:rotate-90" aria-hidden />}
                    {isInspected ? 'Close subjects' : 'Inspect layer'}
                  </button>
                </div>
                {!isInspected && <ResumePath />}

                {/* Interaction-Gated Smooth Unfolding Module Detail Tray (MD-28 Grid Row Spring, ZERO BOXES) */}
                <div
                  id="layer-detail-tray" inert={!isInspected}
                  className={cn(
                    'grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.18,0.8,0.24,1)]',
                    isInspected ? 'mt-5 grid-rows-[1fr] opacity-100' : 'mt-0 grid-rows-[0fr] opacity-0',
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="pb-1">
                      <DatumRule accentWidth="42%" className="mb-3" />
                      <LayerSignalRows
                        layer={currentLayer}
                        totals={totals}
                        chipDone={chipDone}
                        onHoverLayer={setHoveredLayer}
                        onHoverSubject={(idx, label) => {
                          worldMotion.hoveredSubjectIdx = idx
                          setHoveredPinLabel(label)
                        }}
                        interactive={isInspected}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right-Edge Unboxed 5-Wafer Elevation Scrubber (Click = Shockwave + Reveal!) */}
              <aside
                aria-label="Silicon layer elevation scrubber"
                className="pointer-events-auto flex flex-col items-end gap-1"
              >
                {[...layers].reverse().map((l) => {
                  const isActive = l.index === activeLayer
                  const isExpandedHere = inspectedLayer === l.index
                  return (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => interactLayer(l.index, true)}
                      onMouseEnter={() => setHoveredLayer(l.index)}
                      onMouseLeave={() => setHoveredLayer(null)}
                      aria-label={`Inspect ${l.code}: ${l.title}`}
                      aria-current={isActive ? 'step' : undefined}
                      aria-expanded={isExpandedHere}
                      className="group flex min-h-[44px] items-center gap-3 py-1 pl-4 text-right font-mono transition-colors"
                    >
                      <span className="sr-only">{l.shortLabel}</span>
                      <span
                        className={cn(
                          'tnum text-[11px] tracking-[0.08em]',
                          isActive ? 'font-semibold text-copper' : 'font-medium text-silk group-hover:text-copper-bright',
                        )}
                      >
                        L{l.index}
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          'block transition-all duration-200',
                          isExpandedHere
                            ? 'h-[3px] w-6 shrink-0 bg-copper-bright'
                            : isActive
                              ? 'h-[3px] w-6 shrink-0 bg-copper'
                              : 'h-[2px] w-5 shrink-0 bg-line-strong group-hover:w-6 group-hover:bg-signal',
                        )}
                      />
                    </button>
                  )
                })}
              </aside>
            </div>

            {/* Bottom Open-Air Architectural Edge Ruler + Collapsible Bench Operator Keymap */}
            <div className="relative z-10 w-full px-[4vw] py-3 font-mono text-xs text-silk-dim">
              {keysLegendOpen && (
                <div
                  aria-label="Bench operator keyboard shortcuts"
                  className="mb-2.5 flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 border-b border-line/70 pb-2.5 text-[10.5px]"
                >
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {BENCH_SHORTCUTS.map((s) => (
                      <span key={s.key} className="inline-flex items-center gap-1.5">
                        <kbd className="border border-line-strong px-1.5 py-0.5 text-[10px] text-copper">{s.key}</kbd>
                        <span className="text-silk-dim">{s.label}</span>
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setKeysLegendOpen(false)}
                    className="text-silk-dim transition-colors hover:text-copper"
                  >
                    Hide
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between gap-6">
                <button type="button" onClick={toggleExplodeState} aria-pressed={explodePct >= 65}
                  className="inline-flex min-h-11 items-center gap-3 text-silk hover:text-copper">
                  <Layers className="size-4 text-copper" aria-hidden />
                  {explodePct >= 65 ? 'Assemble' : 'Separate layers'}
                  <span className="tnum text-silk-dim">{explodePct}%</span>
                </button>
                <div className="flex shrink-0 items-center gap-4">
                  <span className="inline-flex items-center gap-2 text-copper">
                    <ArrowDown className="size-3.5" aria-hidden />
                    {freeOrbit
                      ? 'Drag to orbit'
                      : activeLayer < 4
                        ? 'Scroll through layers'
                        : 'Scroll for all subjects'}
                  </span>
                  <span aria-hidden className="h-3 w-px bg-line" />
                  <button
                    type="button"
                    onClick={() => setKeysLegendOpen((v) => !v)}
                    aria-expanded={keysLegendOpen}
                    title="Bench operator keyboard shortcuts (?)"
                    className={cn(
                      'inline-flex items-center gap-1.5 transition-colors hover:text-copper',
                      keysLegendOpen ? 'text-copper' : 'text-silk-dim',
                    )}
                  >
                    <Keyboard className="size-3.5" aria-hidden />
                    <span>? KEYS</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* =====================================================================
           MOBILE (<1024px) & REDUCED-MOTION LINEAR INTERACTION-GATED STACK
        ===================================================================== */
        <section
          ref={trackRef}
          aria-label="5-layer exploded silicon processor"
          className="mx-auto max-w-[1440px] px-4 pt-6 md:px-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim">
            <LithoFiducial code="L0 – L4" />
            <button
              type="button"
              onClick={jumpToDirectory}
              className="inline-flex min-h-[44px] items-center gap-1 text-silk hover:text-copper"
            >
              All subjects <ArrowDown className="size-3.5 text-copper" aria-hidden />
            </button>
          </div>

          <div className="path-signal pt-5">
            <h1 className="font-display text-[clamp(2.25rem,10vw,4.4rem)] font-[750] leading-none tracking-[-.03em] [font-stretch:82%]">
              Inside the machine<span className="text-copper">.</span>
            </h1>
            <p className="mt-3 max-w-[42ch] text-base leading-snug text-silk-dim">
              Learn computer engineering, one layer at a time. Pick a path or tap a layer to explore.
            </p>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-5">{pathAction}<ResumePath /></div>
          </div>

          {/* Interactive Non-Pinned 3D / Static Isometric Elevation Viewer */}
          {!reduced && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-line py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-silk-dim">
              <DiagnosticMode compact />
              <button
                type="button"
                onClick={() => {
                  toggleFreeOrbit()
                  if (soundEnabled) playPaletteTick()
                }}
                aria-pressed={freeOrbit}
                className={cn(
                  'inline-flex min-h-[44px] items-center gap-1.5 border-b-2 transition-colors',
                  freeOrbit ? 'border-signal font-semibold text-signal' : 'border-transparent text-silk-dim',
                )}
              >
                <Orbit className="size-3.5" aria-hidden />
                360°
              </button>
            </div>
          )}

          <div ref={viewerRef} className="relative my-5 h-[290px] w-full sm:h-[340px]">
            {reduced ? (
              <ProcessorElevationFallback
                activeLayer={activeLayer}
                onSelectLayer={(i) => interactLayer(i, true)}
                light={theme === 'light'}
              />
            ) : (
              <Suspense
                fallback={
                  <ProcessorElevationFallback
                    activeLayer={activeLayer}
                    onSelectLayer={(i) => interactLayer(i, true)}
                    light={theme === 'light'}
                  />
                }
              >
                <ProcessorWorld
                  activeLayer={activeLayer}
                  onSelectLayer={(i) => interactLayer(i, true)}
                  isVisible={stageVisible}
                  compact
                />
              </Suspense>
            )}
          </div>

          {/* Accordion-style Interaction-Gated Silicon Layer List on Mobile */}
          <div className="divide-y divide-line border-y border-line">
            {layers.map((layer) => {
              const open = inspectedLayer === layer.index
              return (
                <section key={layer.code} id={`layer-section-${layer.index}`} className="scroll-mt-20">
                  <button
                    type="button"
                    onClick={() => interactLayer(layer.index, true)}
                    aria-expanded={open}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 py-3 text-left"
                  >
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] uppercase tracking-[0.1em] text-copper">
                        {layer.code} · {layer.subjects.length} modules
                      </span>
                      <span className="block font-display text-[22px] font-[740] text-silk">{layer.title}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[12px] text-copper">
                      {open ? <X className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
                    </span>
                  </button>
                  {open && (
                    <div className="pb-5">
                      <p className="mb-3 text-[14.5px] text-silk-dim">{layer.thesis}</p>
                      <LayerSignalRows
                        layer={layer}
                        totals={totals}
                        chipDone={chipDone}
                        onHoverLayer={setHoveredLayer}
                        interactive
                      />
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        </section>
      )}

      {/* =====================================================================
          BELOW-STAGE OPEN DIRECTORY: SCHEMATIC / SIGNAL LEDGER + RECENT + BUS
      ===================================================================== */}
      <div id="directory" className="mx-auto max-w-[1440px] scroll-mt-16 px-4 pb-20 pt-20 md:px-8 md:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
          <div>
            <LithoFiducial code="SUBJECT DIRECTORY" className="mb-2" />
            <h2 className="font-display text-[clamp(1.7rem,3vw,2.4rem)] font-[740] tracking-[-0.02em] text-silk [font-stretch:84%]">
              Explore by subject
            </h2>
          </div>

          <div className="flex items-center gap-6 font-mono text-[12px] uppercase tracking-[0.09em]">
            <button
              type="button"
              onClick={() => setDirectoryView('schematic')}
              aria-pressed={directoryView === 'schematic'}
              className={cn(
                'min-h-[44px] border-b-2 pb-1 transition-colors',
                directoryView === 'schematic'
                  ? 'border-copper text-silk'
                  : 'border-transparent text-silk-dim hover:text-silk',
              )}
            >
              Circuit board
            </button>
            <button
              type="button"
              onClick={() => setDirectoryView('ledger')}
              aria-pressed={directoryView === 'ledger'}
              className={cn(
                'min-h-[44px] border-b-2 pb-1 transition-colors',
                directoryView === 'ledger'
                  ? 'border-copper text-silk'
                  : 'border-transparent text-silk-dim hover:text-silk',
              )}
            >
              Subject list
            </button>
          </div>
        </div>

        {directoryView === 'schematic' ? (
          <div className="mt-8">
            <p className="mb-4 font-mono text-[12px] text-silk-dim">
              Hover any silicon node to energise prerequisite traces back to J1 · Click to open.
            </p>
            <div className="relative -mx-4 md:mx-0">
              <div className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:overflow-visible [&::-webkit-scrollbar]:hidden">
                <div className="min-w-[880px] px-4 md:min-w-0 md:px-0">
                  <Board />
                </div>
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-mask md:hidden"
              />
            </div>
            <p className="mt-2 font-mono text-[11.5px] text-silk-dim md:hidden">
              ⟷ Swipe to follow the connections, or switch to the subject list.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            {layers.map((layer) => (
              <div key={layer.code}>
                <div className="mb-2 flex items-baseline justify-between gap-4 font-mono text-[11.5px] uppercase tracking-[0.1em]">
                  <span className="text-copper">{layer.code} — {layer.title}</span>
                  <span className="text-silk-dim">{layer.physicalRole}</span>
                </div>
                <LayerSignalRows
                  layer={layer}
                  totals={totals}
                  chipDone={chipDone}
                  onHoverLayer={setHoveredLayer}
                  showPrereqs
                  interactive
                />
              </div>
            ))}
          </div>
        )}

        <Recent />

        {/* OPEN HORIZON OSCILLOSCOPE SIGNAL BUS FOOTER */}
        <footer className="mt-20 border-t border-line pt-6 md:mt-28">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-silk-dim">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="size-1.5 bg-copper" />
              CH1 CLOCK // {paletteSpec.name.toUpperCase()} · <span className="text-signal">CH2 DATA // {paletteSpec.wadaId}</span>
            </span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}
              className="ta-track-breathe inline-flex min-h-[40px] items-center gap-1.5 text-silk hover:text-copper"
            >
              <ArrowUp className="size-3.5 text-copper" aria-hidden />
              Return to L0
            </button>
          </div>

          <SignalBusCanvas />

          <div className="mt-6 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {REFERENCE_ATLAS_LINKS.map((item) => (
              <Link viewTransition
                key={item.id}
                to={item.href}
                className="signal-row group flex min-h-[76px] flex-col justify-between px-3 py-4 sm:px-4"
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-signal">{item.code}</span>
                  <ArrowUpRight
                    className="size-4 text-silk-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-copper"
                    aria-hidden
                  />
                </div>
                <div className="mt-2">
                  <span className="block font-display text-[19px] font-[700] text-silk transition-colors group-hover:text-copper">
                    {item.title}
                  </span>
                  <span className="block font-mono text-[12px] text-silk-dim">{item.meta}</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 font-mono text-[11.5px] text-silk-dim">
            <span className="inline-flex items-center gap-2">
              <Terminal className="size-3.5 text-copper" aria-hidden />
              TRACEWISE // {paletteSpec.wadaId} {paletteSpec.name.toUpperCase()}
            </span>
            <span className="tnum">
              {atlasCounts.languages} LANGS · {atlasCounts.roadmaps} ROADMAPS · {atlasCounts.books} BOOKS ·{' '}
              {atlasCounts.certifications} CERTS
            </span>
          </div>
        </footer>
      </div>
    </div>
  )
}

function LayerSignalRows({
  layer,
  totals,
  chipDone,
  onHoverLayer,
  onHoverSubject,
  showPrereqs = false,
  interactive = true,
  className,
}: {
  layer: ProcessorLayer
  totals: Record<string, number>
  chipDone: (prefixes: string[]) => number
  onHoverLayer: (idx: number | null) => void
  onHoverSubject?: (subjectIdx: number, label: string | null) => void
  showPrereqs?: boolean
  interactive?: boolean
  className?: string
}) {
  return (
    <div className={className}>
      <ul className="divide-y divide-line border-b border-line">
        {layer.subjects.map(({ chip, summary, prereqs, metricLabel }, subjectIdx) => {
          const total = totals[chip.id] ?? 0
          const completed = chipDone(chip.prefixes)
          const pct = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0
          return (
            <li key={chip.id} className="relative">
              <Link viewTransition
                to={chip.href}
                tabIndex={interactive ? 0 : -1}
                onMouseEnter={() => {
                  onHoverLayer(layer.index)
                  onHoverSubject?.(subjectIdx, `${chip.ref} ${chip.title}`)
                }}
                onMouseLeave={() => {
                  onHoverLayer(null)
                  onHoverSubject?.(-1, null)
                }}
                onFocus={() => {
                  onHoverLayer(layer.index)
                  onHoverSubject?.(subjectIdx, `${chip.ref} ${chip.title}`)
                }}
                onBlur={() => {
                  onHoverLayer(null)
                  onHoverSubject?.(-1, null)
                }}
                className="group relative grid min-h-[50px] grid-cols-[36px_minmax(0,1fr)_auto_18px] items-center gap-x-3 px-1 py-2.5 transition-colors hover:bg-mask-raised/45"
              >
                <span className="font-mono text-[12px] font-semibold text-copper">{chip.ref}</span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline gap-x-2.5">
                    <span className="font-display text-[17.5px] font-[700] text-silk transition-colors group-hover:text-copper">
                      {chip.title}
                    </span>
                    <span className="truncate font-mono text-[11px] text-silk-dim">
                      {showPrereqs && prereqs.length ? `← ${prereqs.join(' · ')} · ` : ''}
                      {metricLabel}
                    </span>
                  </span>
                  {showPrereqs && (
                    <span className="mt-0.5 block truncate text-[13.5px] text-silk-dim">{summary}</span>
                  )}
                </span>
                <span className={cn('tnum font-mono text-[12px]', pct > 0 ? 'text-ok' : 'text-silk-dim')}>
                  {pct}%
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 text-silk-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-copper"
                />
                {pct > 0 && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-ok transition-[width] duration-300"
                    style={{ width: `${pct}%` }}
                  />
                )}
              </Link>
            </li>
          )
        })}
      </ul>

      {layer.atlasLinks.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11.5px]">
          {layer.atlasLinks.map((ref) => (
            <Link viewTransition
              key={ref.id}
              to={ref.href}
              tabIndex={interactive ? 0 : -1}
              className="group inline-flex min-h-[44px] items-center gap-1.5 text-signal transition-colors hover:text-copper"
            >
              <span>{ref.code}</span>
              <span aria-hidden className="text-line-strong">//</span>
              <span className="text-silk group-hover:text-copper">{ref.title}</span>
              <span className="hidden text-silk-dim sm:inline">— {ref.meta}</span>
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

function Recent() {
  const done = useProgress((s) => s.done)
  const recent = Object.entries(done)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)

  if (!recent.length) {
    return (
      <div className="mt-14 border-y border-line py-4">
        <p className="max-w-[70ch] text-[15.5px] text-silk-dim">
          <span className="mr-3 font-mono text-[11.5px] uppercase tracking-[0.1em] text-copper">FIRST CIRCUIT</span>
          Nothing completed yet. Start with{' '}
          <Link viewTransition className="text-copper hover:underline" to="/coa">
            number systems in Architecture
          </Link>
          ,{' '}
          {languageCatalog.some((l) => l.id === 'c') ? (
            <Link viewTransition className="text-copper hover:underline" to="/languages/c">
              C foundations
            </Link>
          ) : (
            'C foundations'
          )}
          , and{' '}
          {roadmapCatalog.length ? (
            <Link viewTransition className="text-copper hover:underline" to="/linux">
              your first week on Linux
            </Link>
          ) : (
            'your first week on Linux'
          )}
          .
        </p>
      </div>
    )
  }

  return (
    <section className="mt-14">
      <div className="mb-3 flex items-baseline justify-between font-mono text-[11.5px] uppercase tracking-[0.1em]">
        <h3 className="text-copper">RECENTLY COMPLETED</h3>
        <span className="tnum text-silk-dim">{recent.length} latest units</span>
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {recent.map(([k, t]) => (
          <li key={k} className="flex items-baseline justify-between gap-4 py-2.5 text-[15px]">
            <span className="truncate font-mono text-[13.5px] text-silk">{prettyKey(k)}</span>
            <time className="tnum shrink-0 font-mono text-[12px] text-silk-dim" dateTime={new Date(t).toISOString()}>
              {new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </time>
          </li>
        ))}
      </ul>
    </section>
  )
}

function prettyKey(k: string) {
  const parts = k.split(':')
  const last = parts.at(-1) ?? k
  return `${parts[1] ?? parts[0]}: ${last.replace(/-/g, ' ')}`
}
