import { create } from 'zustand'

export type ProcessorViewMode = 'solid' | 'xray' | 'thermal'

export interface WaferScreenAnchor {
  /** Rim anchor X/Y in normalized [0..1] canvas coordinates */
  x: number
  y: number
  /** Projected wafer bounding box in normalized [0..1] canvas coordinates */
  left: number
  top: number
  right: number
  bottom: number
  /** Whether this wafer is in front of camera and inside viewport */
  visible: boolean
}

function makeAnchor(): WaferScreenAnchor {
  return { x: 0.62, y: 0.5, left: 0.45, top: 0.35, right: 0.8, bottom: 0.65, visible: false }
}

/**
 * Zero-rerender mutable telemetry read inside R3F `useFrame` at 60Hz.
 * Drives Exploded Silicon Processor kinematics, spring-mass physics, GPU ion particles,
 * mastery-driven silicon die illumination, diagnostic X-Ray / Thermal shaders,
 * 3D→DOM projection callouts/reticle, and laser-etched silicon silkscreen registry.
 */
export const worldMotion = {
  /** Normalized scroll progress inside the pinned 540vh processor track [0..1] */
  scroll: 0,
  /** Target explosion separation factor [0..1] */
  explode: 0.18,
  /** Normalized pointer coordinates [-1..1] */
  pointerX: 0,
  pointerY: 0,
  /** Pointer velocity magnitude [0..2] */
  pointerVelocity: 0,
  /** Interactive drag-to-inspect Euler offsets */
  dragYaw: 0,
  dragPitch: 0,
  isDragging: false,
  /** Scroll velocity impulse for smooth inertia & GPU particle surge */
  scrollVelocity: 0,
  /** Mechanical click shockwave impulse */
  impulseLayer: -1,
  impulseEnergy: 0,
  /** Live user completion ratios [0..1] per silicon layer L0..L4 (drives 3D die illumination, silicon aging & Thermal shader) */
  layerProgress: [0, 0, 0, 0, 0] as [number, number, number, number, number],
  /** Discrete silicon layer index [0..4] */
  activeLayer: 0,
  /** Hovered 3D wafer layer index [0..4] or -1 */
  hoveredLayer: -1,
  /** Hovered subject index within active layer (for subtle pin-highlight pulse) */
  hoveredSubjectIdx: -1,
  /** Projected screen-space anchors & bounds per wafer L0..L4 (written in R3F useFrame, read by DOM overlay via rAF) */
  waferAnchors: [makeAnchor(), makeAnchor(), makeAnchor(), makeAnchor(), makeAnchor()] as [
    WaferScreenAnchor,
    WaferScreenAnchor,
    WaferScreenAnchor,
    WaferScreenAnchor,
    WaferScreenAnchor,
  ],
  /** Local wafer XZ probe coordinates under cursor for Lock-On Inspection Reticle */
  probeLocalX: 0,
  probeLocalZ: 0,
  probeActive: false,
  /** Event-driven laser-etched silkscreen designators per layer (max 8 per layer) */
  etchedRegistry: [[], [], [], [], []] as [string[], string[], string[], string[], string[]],
  /** Monotonic version incremented whenever etchedRegistry or completedTotal changes */
  etchVersion: 0,
  completedTotal: 0,
  totalUnits: 0,
  /** Brief 700ms clearcoat seal flash triggered when any layer reaches 100% completion */
  sealFlashLayer: -1,
  sealFlashEnergy: 0,
  /** Backwards-compatible alias */
  targetStratum: 0,
}

export function triggerWaferImpulse(layerIdx: number, energy = 1.0) {
  worldMotion.impulseLayer = layerIdx
  worldMotion.impulseEnergy = Math.min(2.0, energy)
}

export function triggerLayerSealFlash(layerIdx: number) {
  worldMotion.sealFlashLayer = Math.max(0, Math.min(4, layerIdx))
  worldMotion.sealFlashEnergy = 1.0
}

interface WorldStore {
  activeLayer: number
  hoveredLayer: number | null
  activeStratum: number
  hoveredSubject: string | null
  ambientPaused: boolean
  viewMode: ProcessorViewMode
  freeOrbit: boolean
  soundEnabled: boolean
  explodeOverride: boolean | null
  setActiveLayer: (index: number) => void
  setHoveredLayer: (index: number | null) => void
  setActiveStratum: (index: number) => void
  setHoveredSubject: (id: string | null) => void
  toggleAmbient: () => void
  setAmbientPaused: (paused: boolean) => void
  setViewMode: (mode: ProcessorViewMode) => void
  cycleViewMode: () => ProcessorViewMode
  toggleFreeOrbit: () => void
  setFreeOrbit: (on: boolean) => void
  toggleSound: () => void
  setExplodeOverride: (val: boolean | null) => void
}

const STORAGE_KEY = 'tw-ambient-paused'

function readInitialPaused(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export const useWorldStore = create<WorldStore>((set) => ({
  activeLayer: 0,
  hoveredLayer: null,
  activeStratum: 0,
  hoveredSubject: null,
  ambientPaused: readInitialPaused(),
  viewMode: 'solid',
  freeOrbit: false,
  soundEnabled: false, // Opt-in soundscape (always muted by default)
  explodeOverride: null,
  setActiveLayer: (index) => {
    const clamped = Math.max(0, Math.min(4, index))
    worldMotion.activeLayer = clamped
    worldMotion.targetStratum = clamped
    set({ activeLayer: clamped, activeStratum: clamped })
  },
  setHoveredLayer: (index) => {
    worldMotion.hoveredLayer = index === null ? -1 : index
    set({ hoveredLayer: index })
  },
  setActiveStratum: (index) => {
    const clamped = Math.max(0, Math.min(4, index))
    worldMotion.activeLayer = clamped
    worldMotion.targetStratum = clamped
    set({ activeLayer: clamped, activeStratum: clamped })
  },
  setHoveredSubject: (id) => set({ hoveredSubject: id }),
  toggleAmbient: () =>
    set((s) => {
      const next = !s.ambientPaused
      try {
        localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
      } catch {
        /* ignore */
      }
      return { ambientPaused: next }
    }),
  setAmbientPaused: (paused) => {
    try {
      localStorage.setItem(STORAGE_KEY, paused ? '1' : '0')
    } catch {
      /* ignore */
    }
    set({ ambientPaused: paused })
  },
  setViewMode: (viewMode) => set({ viewMode }),
  cycleViewMode: () => {
    let next: ProcessorViewMode = 'solid'
    set((s) => {
      next = s.viewMode === 'solid' ? 'xray' : s.viewMode === 'xray' ? 'thermal' : 'solid'
      return { viewMode: next }
    })
    return next
  },
  toggleFreeOrbit: () =>
    set((s) => {
      const next = !s.freeOrbit
      if (!next) {
        worldMotion.dragYaw = 0
        worldMotion.dragPitch = 0
      }
      return { freeOrbit: next }
    }),
  setFreeOrbit: (freeOrbit) => {
    if (!freeOrbit) {
      worldMotion.dragYaw = 0
      worldMotion.dragPitch = 0
    }
    set({ freeOrbit })
  },
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  setExplodeOverride: (explodeOverride) => set({ explodeOverride }),
}))
