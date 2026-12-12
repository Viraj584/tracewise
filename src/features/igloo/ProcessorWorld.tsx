import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ErrorInfo, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { ProcessorContacts } from './ProcessorContacts'
import { createFraming, frameProcessor, WAFER_RADII, WAFER_TOPS } from './processorFraming'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { useProgress } from '@/lib/progress'
import { getPaletteSpec, useTheme } from '@/lib/theme'
import type { PaletteId, PaletteSpec } from '@/lib/theme'
import { triggerWaferImpulse, useWorldStore, worldMotion } from './world-store'
import { createThermalMaterial } from './ThermalShader'
import { ProcessorElevationFallback } from './ProcessorElevationFallback'

export interface ProcessorWorldProps {
  activeLayer: number
  onSelectLayer: (idx: number) => void
  isVisible?: boolean
  compact?: boolean
  expanded?: boolean
}

interface LayerSpec {
  readonly index: number
  readonly name: string
  readonly yCompact: number
  readonly yExploded: number
}

const LAYER_SPECS: readonly LayerSpec[] = [
  { index: 0, name: 'L0-Package-Substrate', yCompact: -0.56, yExploded: -2.05 },
  { index: 1, name: 'L1-Silicon-Interposer', yCompact: -0.28, yExploded: -1.02 },
  { index: 2, name: 'L2-Execution-Core-Die', yCompact: 0.0, yExploded: 0.0 },
  { index: 3, name: 'L3-IO-Fabric-Mesh', yCompact: 0.28, yExploded: 1.02 },
  { index: 4, name: 'L4-Tensor-Array-IHS', yCompact: 0.58, yExploded: 2.05 },
]

const LAYER_MATERIAL_KEYS = [
  ['l0Slab', 'l0Bga'],
  ['l1Interposer', 'l1Tsv'],
  ['l2Die', 'l2Alu', 'l2Bus'],
  ['l3Frame', 'l3Waveguide', 'l3Serdes'],
  ['l4Tensor', 'l4Ihs', 'l4Carrier'],
] as const

const DRAG_YAW_LIMIT = 0.55
const DRAG_PITCH_LIMIT = 0.3
const ORBIT_REST_PITCH = 0.43
const ORBIT_PITCH_LIMIT = 1.15

function clampOrbitOffset(offset: number) {
  return THREE.MathUtils.clamp(offset, -ORBIT_PITCH_LIMIT - ORBIT_REST_PITCH, ORBIT_PITCH_LIMIT - ORBIT_REST_PITCH)
}

const TSV_PARTICLE_COUNT = 700
const ORBIT_PARTICLE_COUNT = 500
const TOTAL_PARTICLE_COUNT = TSV_PARTICLE_COUNT + ORBIT_PARTICLE_COUNT

interface WaferPhysicsState {
  y: number
  yVel: number
  z: number
  zVel: number
  tiltX: number
  tiltXVel: number
  tiltZ: number
  tiltZVel: number
  scale: number
  scaleVel: number
}

interface PendingRipple {
  layer: number
  delay: number
  yKick: number
  tiltXKick: number
  tiltZKick: number
  scaleKick: number
}

interface PaletteColorTargets {
  slab: THREE.Color
  interposer: THREE.Color
  die: THREE.Color
  alu: THREE.Color
  frame: THREE.Color
  ihs: THREE.Color
  primary: THREE.Color
  secondary: THREE.Color
  wire: THREE.Color
  particleA: THREE.Color
  particleB: THREE.Color
  rimLight: THREE.Color
  keyLight: THREE.Color
  overheadLight: THREE.Color
  hemiSky: THREE.Color
  hemiGround: THREE.Color
}

const WHITE = new THREE.Color(1, 1, 1)

function populatePaletteTargets(target: PaletteColorTargets, spec: PaletteSpec) {
  const { three, mode } = spec
  const isLight = mode === 'light'

  target.slab.set(three.slab)
  target.interposer.set(three.interposer)
  target.die.set(three.die)
  target.primary.set(three.primary)
  target.secondary.set(three.secondary)
  target.wire.set(three.wire)
  target.particleA.set(three.particleA)
  target.particleB.set(three.particleB)
  target.rimLight.set(three.rimLight)
  target.keyLight.set(three.keyLight)
  target.overheadLight.set(three.overheadLight)

  // Derived metallic finishes for multi-tone silhouette contrast
  target.ihs.set(three.ihs)
  target.alu.set(three.slab).lerp(target.ihs, isLight ? 0.25 : 0.42)
  target.frame.set(three.slab).lerp(target.ihs, isLight ? 0.35 : 0.22)
  // Lift brushed titanium IHS base color slightly so procedural grain map stays crisp
  target.ihs.lerp(WHITE, isLight ? 0.28 : 0.36)

  target.hemiSky.set(three.overheadLight).lerp(target.wire, isLight ? 0.08 : 0.24)
  target.hemiGround.set(three.bg).lerp(target.slab, isLight ? 0.55 : 0.18)
}

function createPaletteTargets(spec: PaletteSpec): PaletteColorTargets {
  const targets: PaletteColorTargets = {
    slab: new THREE.Color(),
    interposer: new THREE.Color(),
    die: new THREE.Color(),
    alu: new THREE.Color(),
    frame: new THREE.Color(),
    ihs: new THREE.Color(),
    primary: new THREE.Color(),
    secondary: new THREE.Color(),
    wire: new THREE.Color(),
    particleA: new THREE.Color(),
    particleB: new THREE.Color(),
    rimLight: new THREE.Color(),
    keyLight: new THREE.Color(),
    overheadLight: new THREE.Color(),
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
  }
  populatePaletteTargets(targets, spec)
  return targets
}

// --- Error Boundary ---------------------------------------------------------

interface WebGLErrorBoundaryProps {
  fallback: ReactNode
  children: ReactNode
}

interface WebGLErrorBoundaryState {
  hasError: boolean
}

class WebGLErrorBoundary extends Component<WebGLErrorBoundaryProps, WebGLErrorBoundaryState> {
  state: WebGLErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Yield cleanly to ProcessorElevationFallback when WebGL fails to initialize
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

// --- Environment & Media Hooks ----------------------------------------------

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

// --- Procedural CanvasTexture Generators (Palette-Neutral Luminance) --------

function createTraceMap(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, size, size)

    const cx = size / 2
    const cy = size / 2

    // Outer perimeter power ring (achromatic luminance mask so emissive tints cleanly to any palette)
    ctx.strokeStyle = '#a8a8a8'
    ctx.lineWidth = 3
    ctx.strokeRect(20, 20, size - 40, size - 40)

    // Secondary inner routing bus frame
    ctx.strokeStyle = '#747474'
    ctx.lineWidth = 1.5
    ctx.strokeRect(42, 42, size - 84, size - 84)

    // Radial 0-deg / 45-deg mitered differential trace pairs
    const lanes = [-140, -112, -84, -56, -28, 0, 28, 56, 84, 112, 140]
    ctx.lineCap = 'square'
    ctx.lineJoin = 'miter'

    for (let i = 0; i < lanes.length; i++) {
      const offset = lanes[i]
      const bright = i % 2 === 0
      ctx.strokeStyle = bright ? '#f6f6f6' : '#b2b2b2'
      ctx.lineWidth = bright ? 2.2 : 1.3

      // Horizontal traces with 45-degree chamfer doglegs
      const y = cy + offset
      const bend = Math.abs(offset) * 0.22
      ctx.beginPath()
      ctx.moveTo(28, y)
      ctx.lineTo(cx - 110 - bend, y)
      ctx.lineTo(cx - 88 - bend, y + (offset >= 0 ? -12 : 12))
      ctx.lineTo(cx + 88 + bend, y + (offset >= 0 ? -12 : 12))
      ctx.lineTo(cx + 110 + bend, y)
      ctx.lineTo(size - 28, y)
      ctx.stroke()

      // Vertical orthogonal differential traces
      const x = cx + offset
      ctx.beginPath()
      ctx.moveTo(x, 28)
      ctx.lineTo(x, cy - 110 - bend)
      ctx.lineTo(x + (offset >= 0 ? -10 : 10), cy - 88 - bend)
      ctx.lineTo(x + (offset >= 0 ? -10 : 10), cy + 88 + bend)
      ctx.lineTo(x, cy + 110 + bend)
      ctx.lineTo(x, size - 28)
      ctx.stroke()
    }

    // Center die-attach pad grid
    ctx.fillStyle = '#080808'
    ctx.fillRect(cx - 82, cy - 82, 164, 164)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 2
    ctx.strokeRect(cx - 82, cy - 82, 164, 164)

    for (let gx = -3; gx <= 3; gx++) {
      for (let gy = -3; gy <= 3; gy++) {
        ctx.fillStyle = (gx + gy) % 2 === 0 ? '#f0f0f0' : '#bcbcbc'
        ctx.fillRect(cx + gx * 20 - 5, cy + gy * 20 - 5, 10, 10)
      }
    }

    // Perimeter via pads & 45-degree corner fiducials
    for (let i = 0; i < 12; i++) {
      const p = 52 + i * 37
      const coords: readonly [number, number][] = [
        [p, 30],
        [p, size - 30],
        [30, p],
        [size - 30, p],
      ]
      for (const [vx, vy] of coords) {
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(vx, vy, 3.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#000000'
        ctx.beginPath()
        ctx.arc(vx, vy, 1.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

function createDieLithoMap(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, size, size)

    // Fine wafer photolithography sub-grid
    ctx.strokeStyle = 'rgba(215, 224, 232, 0.22)'
    ctx.lineWidth = 1
    for (let i = 16; i < size; i += 16) {
      ctx.beginPath()
      ctx.moveTo(i, 12)
      ctx.lineTo(i, size - 12)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(12, i)
      ctx.lineTo(size - 12, i)
      ctx.stroke()
    }

    // Die seal ring
    ctx.strokeStyle = '#f5f5f5'
    ctx.lineWidth = 2.5
    ctx.strokeRect(14, 14, size - 28, size - 28)

    // Central cross-chip ring interconnect bus
    ctx.fillStyle = 'rgba(185, 200, 212, 0.30)'
    ctx.fillRect(24, size / 2 - 14, size - 48, 28)
    ctx.fillRect(size / 2 - 14, 24, 28, size - 48)

    ctx.strokeStyle = '#e4e8ec'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(24, size / 2 - 4)
    ctx.lineTo(size - 24, size / 2 - 4)
    ctx.moveTo(24, size / 2 + 4)
    ctx.lineTo(size - 24, size / 2 + 4)
    ctx.moveTo(size / 2 - 4, 24)
    ctx.lineTo(size / 2 - 4, size - 24)
    ctx.moveTo(size / 2 + 4, 24)
    ctx.lineTo(size / 2 + 4, size - 24)
    ctx.stroke()

    // 8 Multi-Core ALU + SRAM Lithography Tiles (4 columns x 2 rows)
    const cols = [40, 150, 274, 384]
    const rows = [46, 294]
    for (const bx of cols) {
      for (const by of rows) {
        const bw = 90
        const bh = 172

        // Core boundary
        ctx.strokeStyle = '#f4f4f4'
        ctx.lineWidth = 1.6
        ctx.strokeRect(bx, by, bw, bh)

        // Upper SRAM cache bank dense striping
        ctx.fillStyle = 'rgba(195, 206, 216, 0.44)'
        for (let sy = by + 8; sy < by + 76; sy += 6) {
          ctx.fillRect(bx + 7, sy, bw - 14, 3)
        }

        // Lower ALU execution pipelines
        ctx.fillStyle = 'rgba(248, 248, 248, 0.64)'
        for (let sx = bx + 8; sx < bx + bw - 10; sx += 12) {
          ctx.fillRect(sx, by + 88, 7, 72)
        }

        // Micro-clock node
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(bx + bw / 2 - 4, by + 78, 8, 6)
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

function createBrushedTitaniumMap(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    ctx.scale(2, 2)
    const span = size / 2
    // Satin metallic neutral titanium base
    const grad = ctx.createLinearGradient(0, 0, span, span)
    grad.addColorStop(0, '#d2d9df')
    grad.addColorStop(0.5, '#bdc6ce')
    grad.addColorStop(1, '#a6b1bb')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, span, span)

    // Deterministic horizontal brushed anodized titanium grain
    let seed = 1337
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }

    for (let y = 0; y < span; y++) {
      const v = 172 + Math.floor((nextRand() - 0.5) * 34)
      ctx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 8}, 0.24)`
      ctx.fillRect(0, y, span, 1)
    }

    // Subtle specular brush streaks
    for (let i = 0; i < 120; i++) {
      const y = Math.floor(nextRand() * span)
      const x = Math.floor(nextRand() * span * 0.6)
      const w = 40 + Math.floor(nextRand() * 140)
      ctx.fillStyle = i % 2 === 0 ? 'rgba(248, 250, 252, 0.16)' : 'rgba(24, 32, 40, 0.14)'
      ctx.fillRect(x, y, w, 1)
    }

    // Machined bezel datum line
    ctx.strokeStyle = 'rgba(22, 32, 40, 0.36)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(10, 10, span - 20, span - 20)

    // Pin-1 corner orientation triangle (bottom-left bezel, etched metallic)
    ctx.fillStyle = 'rgba(248, 250, 252, 0.88)'
    ctx.beginPath()
    ctx.moveTo(16, span - 16)
    ctx.lineTo(30, span - 16)
    ctx.lineTo(16, span - 30)
    ctx.closePath()
    ctx.fill()

    // Laser-etched TW-05 fiducial mark on bottom-right IHS bezel
    ctx.fillStyle = 'rgba(18, 26, 34, 0.72)'
    ctx.font = '600 13px monospace'
    ctx.textAlign = 'right'
    ctx.fillText('TW-05', span - 18, span - 18)

    ctx.fillStyle = 'rgba(18, 26, 34, 0.48)'
    ctx.font = '500 9px monospace'
    ctx.textAlign = 'left'
    ctx.fillText('TRACEWISE // 5L', 18, 26)

    // Recessed optical alignment targets, scribe marks and serial bars.
    ctx.strokeStyle = 'rgba(38,46,57,0.55)'
    ctx.lineWidth = 0.7
    ctx.strokeRect(45, 45, span - 90, span - 90)
    for (let i = 0; i < 4; i++) {
      ctx.beginPath()
      ctx.arc(18, 37, 3.3, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillRect(16.6, 35.6, 2.8, 2.8)
      for (let j = 0; j < 29; j++) {
        ctx.fillRect(72 + j * 4, 12, 0.65, j % 4 === 0 ? 4 : 1.7)
      }
      ctx.translate(span, 0)
      ctx.rotate(Math.PI / 2)
    }
    for (let i = 0; i < 34; i++) {
      ctx.fillRect(157 + i * 1.9, 20, nextRand() < 0.5 ? 1.2 : 0.55, 9)
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

// A clean master lets an undo erase old lettering without regenerating the grain.
function createEtchSurface(master: THREE.CanvasTexture) {
  const source = master.image as HTMLCanvasElement
  const canvas = document.createElement('canvas')
  canvas.width = source.width
  canvas.height = source.height
  const ctx = canvas.getContext('2d')
  ctx?.drawImage(source, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = master.colorSpace
  texture.anisotropy = master.anisotropy
  return { texture, ctx, source }
}

function drawRegistry(surface: ReturnType<typeof createEtchSurface>, entries: string[], serial?: string) {
  const { ctx, source, texture } = surface
  if (!ctx) return
  ctx.drawImage(source, 0, 0)
  ctx.font = '9px monospace'
  ctx.fillStyle = 'rgb(55% 55% 55%)'
  // Keep both rows on the outside bezel, including on the cutaway frames.
  const column = (source.width - 40) / 4
  for (let i = 0; i < Math.min(8, entries.length); i++) {
    ctx.fillText(entries[i], 20 + (i % 4) * column, source.height - 34 + Math.floor(i / 4) * 10, column - 3)
  }
  if (entries.length > 8) ctx.fillText('REV C', 20, source.height - 13)
  if (serial) ctx.fillText(serial, 57, 74, source.width - 114)
  texture.needsUpdate = true
}

function createDatumMap(spec: PaletteSpec) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const shadow = ctx.createRadialGradient(256, 256, 24, 256, 256, 230)
    shadow.addColorStop(0, 'rgba(0,0,0,0.72)')
    shadow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = shadow
    ctx.fillRect(0, 0, 512, 512)
    ctx.strokeStyle = spec.mode === 'light' ? spec.three.secondary : spec.three.wire
    ctx.globalAlpha = spec.mode === 'light' ? 0.40 : 0.28
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let n = 32.5; n < 481; n += 16) {
      ctx.moveTo(n, 32)
      ctx.lineTo(n, 480)
      ctx.moveTo(32, n)
      ctx.lineTo(480, n)
    }
    ctx.stroke()
    ctx.globalAlpha = 0.76
    ctx.beginPath()
    for (const x of [32.5, 480.5]) {
      for (const y of [32.5, 480.5]) {
        ctx.moveTo(x - 8, y)
        ctx.lineTo(x + 8, y)
        ctx.moveTo(x, y - 8)
        ctx.lineTo(x, y + 8)
      }
    }
    ctx.stroke()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

const COPPER_FINISH = new THREE.Color(getPaletteSpec('silicon').three.primary)
const COAT_BASE = [0.12, 0.78, 0.55, 0.80, 0.18]
const clamp = THREE.MathUtils.clamp

function publishAnchor(layer: number, group: THREE.Group, camera: THREE.Camera, point: THREE.Vector3) {
  const anchor = worldMotion.waferAnchors[layer]
  const radius = WAFER_RADII[layer]
  const height = WAFER_TOPS[layer]
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
  for (let corner = 0; corner < 4; corner++) {
    point.set(corner & 1 ? radius : -radius, height, corner & 2 ? radius : -radius)
      .applyMatrix4(group.matrixWorld).project(camera)
    const x = 0.5 + point.x * 0.5
    const y = 0.5 - point.y * 0.5
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, y)
    bottom = Math.max(bottom, y)
  }
  // Dock the leader on the screen-right rim even after a half-turn in free orbit.
  point.set(-radius, height, 0).applyMatrix4(group.matrixWorld).project(camera)
  const leftRimX = point.x
  const leftRimY = point.y
  const leftRimZ = point.z
  point.set(radius, height, 0).applyMatrix4(group.matrixWorld).project(camera)
  if (leftRimX > point.x) point.set(leftRimX, leftRimY, leftRimZ)
  anchor.x = clamp(0.5 + point.x * 0.5, 0, 1)
  anchor.y = clamp(0.5 - point.y * 0.5, 0, 1)
  anchor.left = clamp(left, 0, 1)
  anchor.right = clamp(right, 0, 1)
  anchor.top = clamp(top, 0, 1)
  anchor.bottom = clamp(bottom, 0, 1)
  anchor.visible = point.z >= -1 && point.z <= 1 && right >= 0 && left <= 1 && bottom >= 0 && top <= 1
}

// --- Procedural Cutaway Frame Geometry --------------------------------------

function createCutawayFrameGeometry(
  outerSize: number,
  innerSize: number,
  thickness: number,
  bevel: number,
): THREE.BufferGeometry {
  const halfO = outerSize / 2
  const halfI = innerSize / 2
  const chamfer = 0.08

  const shape = new THREE.Shape()
  shape.moveTo(-halfO + chamfer, -halfO)
  shape.lineTo(halfO - chamfer, -halfO)
  shape.lineTo(halfO, -halfO + chamfer)
  shape.lineTo(halfO, halfO - chamfer)
  shape.lineTo(halfO - chamfer, halfO)
  shape.lineTo(-halfO + chamfer, halfO)
  shape.lineTo(-halfO, halfO - chamfer)
  shape.lineTo(-halfO, -halfO + chamfer)
  shape.closePath()

  const hole = new THREE.Path()
  hole.moveTo(-halfI, -halfI)
  hole.lineTo(-halfI, halfI)
  hole.lineTo(halfI, halfI)
  hole.lineTo(halfI, -halfI)
  hole.closePath()
  shape.holes.push(hole)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 1,
  })

  // Center thickness & rotate so extrusion depth lies along Y
  geo.translate(0, 0, -thickness / 2)
  geo.rotateX(-Math.PI / 2)

  // Compute crisp planar top-down UVs in [0..1]
  const pos = geo.attributes.position
  const uvs = new Float32Array(pos.count * 2)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    uvs[i * 2] = x / outerSize + 0.5
    uvs[i * 2 + 1] = 1 - (z / outerSize + 0.5)
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

// --- Custom GLSL GPU Particle System (1,200 Particles, 1 Draw Call) ---------

interface IonParticleSystem {
  geometry: THREE.BufferGeometry
  material: THREE.ShaderMaterial
}

function createIonParticleSystem(initialSpec: PaletteSpec): IonParticleSystem {
  const positions = new Float32Array(TOTAL_PARTICLE_COUNT * 3)
  const kinds = new Float32Array(TOTAL_PARTICLE_COUNT)
  const seeds = new Float32Array(TOTAL_PARTICLE_COUNT * 4)

  let seed = 42071
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  // 1. 700 Vertical TSV Data-Bus Ion Particles aligned to the 8x8 via matrix
  const viaSpan = 2.48
  const viaStep = viaSpan / 7
  for (let i = 0; i < TSV_PARTICLE_COUNT; i++) {
    const col = i % 64
    const gx = col % 8
    const gz = Math.floor(col / 8)
    const viaX = -viaSpan / 2 + gx * viaStep + (nextRand() - 0.5) * 0.045
    const viaZ = -viaSpan / 2 + gz * viaStep + (nextRand() - 0.5) * 0.045
    const initProgress = nextRand()

    positions[i * 3] = viaX
    positions[i * 3 + 1] = initProgress
    positions[i * 3 + 2] = viaZ

    kinds[i] = 0.0

    seeds[i * 4] = nextRand() // phase offset
    seeds[i * 4 + 1] = 0.65 + nextRand() * 0.85 // speed multiplier
    seeds[i * 4 + 2] = 1.35 + nextRand() * 1.15 // crisp diamond point scale
    seeds[i * 4 + 3] = nextRand() * 0.65 // color mix toward particleA/B
  }

  // 2. 500 Ambient Orbital Silicon Dust Motes drifting around the processor
  for (let j = 0; j < ORBIT_PARTICLE_COUNT; j++) {
    const i = TSV_PARTICLE_COUNT + j
    const orbitRadius = 2.35 + nextRand() * 2.45
    const orbitY = (nextRand() - 0.5) * 5.2
    const orbitAngle = nextRand() * Math.PI * 2

    positions[i * 3] = orbitRadius
    positions[i * 3 + 1] = orbitY
    positions[i * 3 + 2] = orbitAngle

    kinds[i] = 1.0

    seeds[i * 4] = nextRand() // phase / direction parity
    seeds[i * 4 + 1] = 0.45 + nextRand() * 0.85 // orbital speed multiplier
    seeds[i * 4 + 2] = 1.15 + nextRand() * 1.55 // diamond scale
    seeds[i * 4 + 3] = 0.25 + nextRand() * 0.75 // color mix
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 6.5)

  const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uBusPhase: { value: 0 },
      uOrbitPhase: { value: 0 },
      uExplode: { value: worldMotion.explode },
      uScrollVel: { value: 0 },
      uImpulse: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: dpr },
      uColorA: { value: new THREE.Color(initialSpec.three.particleA) },
      uColorB: { value: new THREE.Color(initialSpec.three.particleB) },
      uIsLight: { value: initialSpec.mode === 'light' ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      attribute float aKind;
      attribute vec4 aSeed;

      uniform float uTime;
      uniform float uBusPhase;
      uniform float uOrbitPhase;
      uniform float uExplode;
      uniform float uScrollVel;
      uniform float uImpulse;
      uniform vec2 uPointer;
      uniform float uPixelRatio;

      varying float vAlpha;
      varying float vColorMix;
      varying float vBoost;

      void main() {
        vec3 pos;
        float sizeScale = aSeed.z;
        float alpha = 0.0;
        float boost = 0.0;

        if (aKind < 0.5) {
          // 700 Vertical TSV Data-Bus Ion Particles climbing from L0 -> L4
          float yMin = mix(-0.56, -2.05, uExplode);
          float yMax = mix(0.58, 2.05, uExplode);

          float surge = clamp(uScrollVel * 0.75 + uImpulse * 1.1, 0.0, 3.2);
          float speed = 0.20 + aSeed.y * 0.19;
          float prog = fract(position.y + uBusPhase * speed + aSeed.x);

          // Fade cleanly at L0/L4 entry & exit and fade away when stack is compact
          float edgeFade = smoothstep(0.0, 0.15, prog) * (1.0 - smoothstep(0.85, 1.0, prog));
          float explodeVis = smoothstep(0.19, 0.56, uExplode);

          // Subtle harmonic shimmer along the TSV column during impulse waves
          float shimmer = 0.016 * uImpulse;
          float angle = uTime * 3.8 + aSeed.x * 25.1327;

          pos = vec3(
            position.x + cos(angle) * shimmer,
            mix(yMin, yMax, prog),
            position.z + sin(angle) * shimmer
          );

          boost = clamp(0.18 + surge * 0.42, 0.0, 1.35);
          alpha = edgeFade * explodeVis * (0.48 + 0.46 * clamp(surge * 0.45, 0.0, 1.0));
          sizeScale *= (0.95 + boost * 0.42);
        } else {
          // 500 Ambient Orbital Silicon Dust Motes
          float radius = position.x;
          float dir = aSeed.x > 0.5 ? 1.0 : -1.0;
          float orbitalSpeed = 0.045 + aSeed.y * 0.065;
          float angle = position.z + uOrbitPhase * orbitalSpeed * dir;

          float pulseR = radius * (1.0 + uImpulse * 0.055 * (1.0 - smoothstep(2.2, 4.8, radius)));
          float driftY = position.y + sin(uTime * (0.42 + aSeed.y * 0.34) + aSeed.x * 6.28318) * 0.26;

          pos = vec3(
            cos(angle) * pulseR,
            driftY,
            sin(angle) * pulseR
          );

          // Gentle 3D cursor proximity repulsion
          vec3 pointer3D = vec3(uPointer.x * 3.1, -uPointer.y * 2.4, 1.6);
          vec3 away = pos - pointer3D;
          float dist = length(away);
          float repel = (1.0 - smoothstep(0.0, 2.5, dist)) * 0.68;
          pos += normalize(away + vec3(0.0001)) * repel;

          float twinkle = 0.65 + 0.35 * sin(uTime * (1.6 + aSeed.y * 1.4) + aSeed.x * 18.8495);
          float radialFade = 1.0 - smoothstep(2.5, 4.85, radius);

          boost = clamp(repel * 0.75 + uImpulse * 0.45, 0.0, 1.1);
          alpha = (0.12 + 0.28 * radialFade) * twinkle * (1.0 + uImpulse * 0.3);
          sizeScale *= (0.85 + repel * 0.45);
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float invDist = 18.5 / max(1.2, -mvPosition.z);

        vAlpha = alpha;
        vColorMix = clamp(aSeed.w + aKind * 0.18 - boost * 0.15, 0.0, 1.0);
        vBoost = boost;

        gl_PointSize = clamp(sizeScale * uPixelRatio * invDist, 1.6, 15.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uIsLight;

      varying float vAlpha;
      varying float vColorMix;
      varying float vBoost;

      void main() {
        vec2 p = gl_PointCoord - 0.5;

        // Compact, slightly faceted glints
        float diamond = mix(length(p), abs(p.x) + abs(p.y), 0.28);
        if (diamond > 0.48) discard;

        float outerFacet = 1.0 - smoothstep(0.22, 0.48, diamond);
        float innerCore = 1.0 - smoothstep(0.06, 0.21, diamond);
        float glintX = (1.0 - smoothstep(0.0, 0.07, abs(p.x))) * outerFacet;
        float glintY = (1.0 - smoothstep(0.0, 0.07, abs(p.y))) * outerFacet;
        float crossGlint = max(glintX, glintY) * 0.23;

        vec3 baseColor = mix(uColorA, uColorB, vColorMix);
        // Lift core luminance in dark themes; preserve crisp rich pigment in cleanroom light theme
        float coreLift = innerCore * mix(0.62, 0.12, uIsLight) + vBoost * mix(0.24, 0.05, uIsLight);
        vec3 finalColor = mix(baseColor, vec3(1.0), clamp(coreLift, 0.0, 0.85));

        float shapeAlpha = clamp(outerFacet * 0.68 + innerCore * 0.42 + crossGlint, 0.0, 1.0);
        float finalAlpha = shapeAlpha * vAlpha * mix(1.0, 0.86, uIsLight);

        if (finalAlpha < 0.01) discard;

        gl_FragColor = vec4(finalColor, finalAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })

  return { geometry, material }
}

// --- Inner R3F Processor Assembly Scene -------------------------------------

interface ProcessorSceneProps {
  activeLayer: number
  onSelectLayer: (idx: number) => void
  palette: PaletteId
  paletteSpec: PaletteSpec
  compact: boolean
  expanded: boolean
  visible: boolean
  shouldAnimate: boolean
  onRegisterInvalidate: (fn: () => void) => void
}

function ProcessorScene({
  activeLayer,
  onSelectLayer,
  palette,
  paletteSpec,
  compact,
  expanded,
  shouldAnimate,
  visible,
  onRegisterInvalidate,
}: ProcessorSceneProps) {
  const invalidate = useThree((s) => s.invalidate)
  const isLight = paletteSpec.mode === 'light'

  const canvas = useThree((s) => s.gl.domElement)
  const hoveredLayer = useWorldStore((s) => s.hoveredLayer)
  const hoveredSubject = useWorldStore((s) => s.hoveredSubject)
  const viewMode = useWorldStore((s) => s.viewMode)
  const freeOrbit = useWorldStore((s) => s.freeOrbit)
  const thermal = viewMode === 'thermal'
  const framing = useMemo(() => createFraming(), [])
  const haloRef = useRef<THREE.Mesh>(null)
  const orbitRef = useRef({ yaw: 0, pitch: ORBIT_REST_PITCH })
  useEffect(() => {
    onRegisterInvalidate(invalidate)
  }, [invalidate, onRegisterInvalidate])

  // Trigger a render whenever discrete visual inputs change (crucial under frameloop="demand")
  useEffect(() => {
    invalidate()
  }, [activeLayer, palette, compact, expanded, shouldAnimate, visible, freeOrbit, hoveredLayer, hoveredSubject, invalidate])

  useEffect(() => {
    if (!freeOrbit) return
    const rotate = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowLeft': worldMotion.dragYaw -= 0.16; break
        case 'ArrowRight': worldMotion.dragYaw += 0.16; break
        case 'ArrowUp': worldMotion.dragPitch = clampOrbitOffset(worldMotion.dragPitch + 0.12); break
        case 'ArrowDown': worldMotion.dragPitch = clampOrbitOffset(worldMotion.dragPitch - 0.12); break
        default: return
      }
      event.preventDefault()
      invalidate()
    }
    canvas.setAttribute('tabindex', '0')
    canvas.setAttribute('role', 'application')
    canvas.setAttribute('aria-label', 'Processor orbit. Use arrow keys to rotate.')
    canvas.classList.add('focus-visible:outline-2', 'focus-visible:outline-copper', 'focus-visible:-outline-offset-2')
    canvas.addEventListener('keydown', rotate)
    return () => {
      canvas.removeEventListener('keydown', rotate)
      canvas.removeAttribute('tabindex')
      canvas.removeAttribute('role')
      canvas.removeAttribute('aria-label')
      canvas.classList.remove('focus-visible:outline-2', 'focus-visible:outline-copper', 'focus-visible:-outline-offset-2')
    }
  }, [canvas, freeOrbit, invalidate])

  // Procedural CanvasTextures (disposed on unmount)
  const textures = useMemo(() => {
    const traceMap = createTraceMap()
    const dieLithoMap = createDieLithoMap()
    const brushedTitaniumMap = createBrushedTitaniumMap()
    const masters = [traceMap, dieLithoMap, brushedTitaniumMap]
    const layers = [traceMap, traceMap, dieLithoMap, traceMap, dieLithoMap].map(createEtchSurface)
    const lid = createEtchSurface(brushedTitaniumMap)
    return { masters, layers, lid }
  }, [])

  const datumMap = useMemo(() => createDatumMap(paletteSpec), [paletteSpec])
  useEffect(() => () => datumMap.dispose(), [datumMap])
  useEffect(() => () => {
    for (const master of textures.masters) master.dispose()
    for (const surface of textures.layers) surface.texture.dispose()
    textures.lid.texture.dispose()
    worldMotion.probeActive = false
    for (const anchor of worldMotion.waferAnchors) anchor.visible = false
  }, [textures])

  // Progress writers update the mutable registry before the next demand frame.
  useEffect(() => visible ? useProgress.subscribe(() => invalidate()) : undefined, [visible, invalidate])

  // Procedural BufferGeometries (all disposed on unmount)
  const geometries = useMemo(() => {
    const l0Slab = new RoundedBoxGeometry(3.5, 0.14, 3.5, 1, 0.025)
    const l0Bga = new THREE.SphereGeometry(0.052, 10, 8)

    const l1Interposer = new RoundedBoxGeometry(3.15, 0.08, 3.15, 1, 0.015)
    const l1Tsv = new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8)

    const l2Die = new RoundedBoxGeometry(2.65, 0.11, 2.65, 1, 0.022)
    const l2Alu = new RoundedBoxGeometry(0.46, 0.055, 0.42, 1, 0.008)
    const l2Bus = new THREE.BoxGeometry(0.06, 0.026, 0.92)

    const l3Frame = createCutawayFrameGeometry(2.85, 1.98, 0.07, 0.011)
    const l3Serdes = new THREE.BoxGeometry(0.16, 0.036, 0.065)
    const l3Waveguide = new THREE.BoxGeometry(0.38, 0.028, 0.045)

    const l4IhsFrame = createCutawayFrameGeometry(3.35, 1.96, 0.12, 0.016)
    const l4Carrier = new RoundedBoxGeometry(2.04, 0.036, 2.04, 1, 0.006)
    const l4TensorTile = new RoundedBoxGeometry(0.35, 0.056, 0.35, 1, 0.009)

    // 4 Corner Optical Alignment Spines (unit height [-1..+1], scaled smoothly in useFrame)
    const c = 1.68
    const spinePositions = new Float32Array([
      -c, -1, -c, -c, 1, -c,
      c, -1, -c, c, 1, -c,
      c, -1, c, c, 1, c,
      -c, -1, c, -c, 1, c,
    ])
    const spines = new THREE.BufferGeometry()
    spines.setAttribute('position', new THREE.BufferAttribute(spinePositions, 3))
    spines.computeBoundingSphere()

    return {
      l0Slab,
      l0Bga,
      l1Interposer,
      l1Tsv,
      l2Die,
      l2Alu,
      l2Bus,
      l3Frame,
      l3Serdes,
      l3Waveguide,
      l4IhsFrame,
      l4Carrier,
      l4TensorTile,
      spines,
    }
  }, [])

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose())
    }
  }, [geometries])

  // Capture initial palette once via immutable state for material & shader construction (all transitions happen via Color.lerp!)
  const [initialSpec] = useState<PaletteSpec>(() => paletteSpec)

  // Procedural Materials (memoized once, smoothly color-morphed in useFrame, disposed on unmount)
  const materials = useMemo(() => {
    const init = createPaletteTargets(initialSpec)

    const plating = new THREE.MeshStandardMaterial({
      color: init.primary.clone(),
      metalness: 0.86,
      roughness: 0.28,
      emissive: init.primary.clone(),
      emissiveIntensity: 0.16,
    })

    const l0Slab = new THREE.MeshStandardMaterial({
      color: init.slab.clone(),
      metalness: 0.42,
      roughness: 0.48,
      emissive: init.primary.clone(),
      emissiveMap: textures.layers[0].texture,
      emissiveIntensity: 0.24,
      bumpMap: textures.layers[0].texture,
      bumpScale: 0.014,
    })

    const l0Bga = new THREE.MeshPhysicalMaterial({
      color: init.primary.clone(),
      metalness: 0.94,
      roughness: 0.18,
      emissive: init.primary.clone(),
      emissiveIntensity: 0.08,
    })

    const l1Interposer = new THREE.MeshPhysicalMaterial({
      color: init.interposer.clone(),
      metalness: 0.55,
      roughness: 0.2,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      emissive: init.secondary.clone(),
      emissiveMap: textures.layers[1].texture,
      emissiveIntensity: 0.22,
    })

    const l1Tsv = new THREE.MeshStandardMaterial({
      color: init.primary.clone(),
      metalness: 0.9,
      roughness: 0.24,
      emissive: init.primary.clone(),
      emissiveIntensity: 0.1,
    })

    const l2Die = new THREE.MeshPhysicalMaterial({
      color: init.die.clone(),
      metalness: 0.86,
      roughness: 0.16,
      iridescence: 0.42,
      iridescenceIOR: 1.48,
      clearcoat: 0.55,
      clearcoatRoughness: 0.14,
      emissive: init.primary.clone(),
      emissiveMap: textures.layers[2].texture,
      emissiveIntensity: 0.22,
      bumpMap: textures.layers[2].texture,
      bumpScale: 0.012,
    })

    const l2Alu = new THREE.MeshPhysicalMaterial({
      emissiveMap: textures.layers[2].texture,
      bumpMap: textures.layers[2].texture,
      bumpScale: 0.006,
      color: init.alu.clone(),
      metalness: 0.88,
      roughness: 0.18,
      clearcoat: 0.7,
      emissive: init.wire.clone(),
      emissiveIntensity: 0.16,
    })

    const l2Bus = new THREE.MeshStandardMaterial({
      color: init.primary.clone(),
      metalness: 0.92,
      roughness: 0.22,
      emissive: init.primary.clone(),
      emissiveIntensity: 0.22,
    })

    const l3Frame = new THREE.MeshStandardMaterial({
      color: init.frame.clone(),
      metalness: 0.68,
      roughness: 0.34,
      emissive: init.primary.clone(),
      emissiveMap: textures.layers[3].texture,
      emissiveIntensity: 0.2,
    })

    const l3Serdes = new THREE.MeshStandardMaterial({
      color: init.primary.clone(),
      metalness: 0.92,
      roughness: 0.2,
      emissive: init.primary.clone(),
      emissiveIntensity: 0.18,
    })

    const l3Waveguide = new THREE.MeshPhysicalMaterial({
      color: init.secondary.clone(),
      metalness: 0.35,
      roughness: 0.14,
      clearcoat: 0.95,
      emissive: init.wire.clone(),
      emissiveIntensity: 0.48,
    })

    const l4Ihs = new THREE.MeshPhysicalMaterial({
      color: init.ihs.clone(),
      map: textures.lid.texture,
      bumpMap: textures.lid.texture,
      bumpScale: 0.008,
      metalness: 0.84,
      roughness: 0.28,
      emissive: init.primary.clone(),
      emissiveIntensity: 0.04,
    })

    const l4Carrier = new THREE.MeshStandardMaterial({
      color: init.die.clone(),
      metalness: 0.72,
      roughness: 0.26,
      emissive: init.secondary.clone(),
      emissiveMap: textures.layers[4].texture,
      emissiveIntensity: 0.2,
    })

    // Reuse the etched mask on the raised cores so glancing highlights
    // reveal the circuit pattern without an extra texture or draw call.
    const l4Tensor = new THREE.MeshStandardMaterial({
      map: textures.layers[4].texture,
      emissiveMap: textures.layers[4].texture,
      bumpMap: textures.layers[4].texture,
      bumpScale: 0.004,
      color: init.primary.clone(),
      metalness: 0.92,
      roughness: 0.2,
      emissive: init.primary.clone(),
      emissiveIntensity: 0.24,
    })

    const spines = new THREE.LineBasicMaterial({
      color: init.wire.clone(),
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    })

    return {
      plating,
      coreThermal: createThermalMaterial(0.24),
      lidThermal: createThermalMaterial(0.16),
      halo: new THREE.ShaderMaterial({
        uniforms: { accent: { value: init.primary.clone() }, strength: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `
          varying vec2 vUv;
          uniform vec3 accent;
          uniform float strength;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float falloff = max(0.0, 1.0 - dot(p, p));
            gl_FragColor = vec4(accent, strength * falloff * falloff * falloff);
            #include <colorspace_fragment>
          }`,
      }),
      l0Slab,
      l0Bga,
      l1Interposer,
      l1Tsv,
      l2Die,
      l2Alu,
      l2Bus,
      l3Frame,
      l3Serdes,
      l3Waveguide,
      l4Ihs,
      l4Carrier,
      l4Tensor,
      spines,
    }
  }, [initialSpec, textures])

  useEffect(() => {
    const xray = viewMode === 'xray'
    for (const shell of [materials.l0Slab, materials.l1Interposer, materials.l4Ihs]) {
      shell.transparent = xray
      shell.opacity = xray ? 0.23 : 1
      shell.depthWrite = !xray
      shell.needsUpdate = true
    }
    invalidate()
  }, [viewMode, materials, invalidate])

  // Custom GLSL GPU Particle System (1 draw call, disposed cleanly on unmount)
  const particleSystem = useMemo(() => createIonParticleSystem(initialSpec), [initialSpec])

  const coatingsRef = useRef([materials.l0Bga, materials.l1Interposer, materials.l2Die,
    materials.l3Waveguide, materials.l4Ihs])
  const materialsRef = useRef(materials)
  const particleMatRef = useRef(particleSystem.material)

  useEffect(() => {
    materialsRef.current = materials
  }, [materials])

  useEffect(() => {
    particleMatRef.current = particleSystem.material
  }, [particleSystem])

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose())
    }
  }, [materials])

  useEffect(() => {
    return () => {
      particleSystem.geometry.dispose()
      particleSystem.material.dispose()
    }
  }, [particleSystem])

  // Live palette morph targets (zero per-frame allocations)
  const paletteTargetsRef = useRef<PaletteColorTargets>(createPaletteTargets(paletteSpec))
  const paletteModeRef = useRef<boolean>(isLight)
  const colorMorphProgressRef = useRef<number>(1)

  useEffect(() => {
    populatePaletteTargets(paletteTargetsRef.current, paletteSpec)
    paletteModeRef.current = paletteSpec.mode === 'light'
    colorMorphProgressRef.current = 0
    invalidate()
  }, [paletteSpec, invalidate])

  // Refs for lights, assembly, wafers & InstancedMesh transforms
  const hemiLightRef = useRef<THREE.HemisphereLight>(null)
  const overheadLightRef = useRef<THREE.DirectionalLight>(null)
  const keyLightRef = useRef<THREE.DirectionalLight>(null)
  const rimLightRef = useRef<THREE.DirectionalLight>(null)

  const assemblyRef = useRef<THREE.Group>(null)
  const layerRefs = useRef<(THREE.Group | null)[]>([null, null, null, null, null])
  const spinesRef = useRef<THREE.LineSegments>(null)

  const bgaRef = useRef<THREE.InstancedMesh>(null)
  const tsvRef = useRef<THREE.InstancedMesh>(null)
  const aluRef = useRef<THREE.InstancedMesh>(null)
  const busRef = useRef<THREE.InstancedMesh>(null)
  const serdesRef = useRef<THREE.InstancedMesh>(null)
  const waveguideRef = useRef<THREE.InstancedMesh>(null)
  const tensorRef = useRef<THREE.InstancedMesh>(null)

  // Populate static InstancedMesh transforms once
  useEffect(() => {
    const dummy = new THREE.Object3D()

    // L0: 14x14 BGA solder sphere grid (196 instances)
    if (bgaRef.current) {
      let idx = 0
      const span = 3.06
      const step = span / 13
      for (let gx = 0; gx < 14; gx++) {
        for (let gz = 0; gz < 14; gz++) {
          dummy.position.set(-span / 2 + gx * step, -0.102, -span / 2 + gz * step)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 0.78, 1)
          dummy.updateMatrix()
          bgaRef.current.setMatrixAt(idx++, dummy.matrix)
        }
      }
      bgaRef.current.instanceMatrix.needsUpdate = true
      bgaRef.current.computeBoundingSphere()
    }

    // L1: 8x8 copper TSV micro-pillars underneath (64 instances)
    if (tsvRef.current) {
      let idx = 0
      const span = 2.48
      const step = span / 7
      for (let gx = 0; gx < 8; gx++) {
        for (let gz = 0; gz < 8; gz++) {
          dummy.position.set(-span / 2 + gx * step, -0.1, -span / 2 + gz * step)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          tsvRef.current.setMatrixAt(idx++, dummy.matrix)
        }
      }
      tsvRef.current.instanceMatrix.needsUpdate = true
      tsvRef.current.computeBoundingSphere()
    }

    // L2: 8 raised ALU core chiplets (4x2 symmetric array)
    if (aluRef.current) {
      let idx = 0
      const xCoords = [-0.88, -0.3, 0.3, 0.88]
      const zCoords = [-0.52, 0.52]
      for (const x of xCoords) {
        for (const z of zCoords) {
          dummy.position.set(x, 0.075, z)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          aluRef.current.setMatrixAt(idx++, dummy.matrix)
        }
      }
      aluRef.current.instanceMatrix.needsUpdate = true
      aluRef.current.computeBoundingSphere()
    }

    // L2: 8 interconnect bus bars along ring corridors
    if (busRef.current) {
      const busSpecs: readonly [number, number, number, number][] = [
        [-0.59, 0.064, 0, 0],
        [0, 0.064, 0, 0],
        [0.59, 0.064, 0, 0],
        [-1.18, 0.064, 0, 0],
        [1.18, 0.064, 0, 0],
        [0, 0.064, 0, Math.PI / 2],
        [-0.68, 0.064, 0, Math.PI / 2],
        [0.68, 0.064, 0, Math.PI / 2],
      ]
      busSpecs.forEach(([x, y, z, ry], idx) => {
        dummy.position.set(x, y, z)
        dummy.rotation.set(0, ry, 0)
        dummy.scale.set(1, 1, ry === 0 ? 1.85 : 1.15)
        dummy.updateMatrix()
        busRef.current!.setMatrixAt(idx, dummy.matrix)
      })
      busRef.current.instanceMatrix.needsUpdate = true
      busRef.current.computeBoundingSphere()
    }

    // L3: 24 SerDes bridge connectors around the 4 perimeter rails
    if (serdesRef.current) {
      let idx = 0
      const offsets = [-0.92, -0.55, -0.18, 0.18, 0.55, 0.92]
      const railDist = 1.24
      for (const o of offsets) {
        dummy.position.set(o, 0.048, railDist)
        dummy.rotation.set(0, Math.PI / 2, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        serdesRef.current.setMatrixAt(idx++, dummy.matrix)

        dummy.position.set(o, 0.048, -railDist)
        dummy.rotation.set(0, Math.PI / 2, 0)
        dummy.updateMatrix()
        serdesRef.current.setMatrixAt(idx++, dummy.matrix)

        dummy.position.set(railDist, 0.048, o)
        dummy.rotation.set(0, 0, 0)
        dummy.updateMatrix()
        serdesRef.current.setMatrixAt(idx++, dummy.matrix)

        dummy.position.set(-railDist, 0.048, o)
        dummy.rotation.set(0, 0, 0)
        dummy.updateMatrix()
        serdesRef.current.setMatrixAt(idx++, dummy.matrix)
      }
      serdesRef.current.instanceMatrix.needsUpdate = true
      serdesRef.current.computeBoundingSphere()
    }

    // L3: 16 optical waveguide segments along inner rim
    if (waveguideRef.current) {
      let idx = 0
      const segs = [-0.72, -0.24, 0.24, 0.72]
      const innerRim = 1.04
      for (const s of segs) {
        dummy.position.set(s, 0.044, innerRim)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        waveguideRef.current.setMatrixAt(idx++, dummy.matrix)

        dummy.position.set(s, 0.044, -innerRim)
        dummy.rotation.set(0, 0, 0)
        dummy.updateMatrix()
        waveguideRef.current.setMatrixAt(idx++, dummy.matrix)

        dummy.position.set(innerRim, 0.044, s)
        dummy.rotation.set(0, Math.PI / 2, 0)
        dummy.updateMatrix()
        waveguideRef.current.setMatrixAt(idx++, dummy.matrix)

        dummy.position.set(-innerRim, 0.044, s)
        dummy.rotation.set(0, Math.PI / 2, 0)
        dummy.updateMatrix()
        waveguideRef.current.setMatrixAt(idx++, dummy.matrix)
      }
      waveguideRef.current.instanceMatrix.needsUpdate = true
      waveguideRef.current.computeBoundingSphere()
    }

    // L4: 4x4 Recessed systolic tensor array (16 instances)
    if (tensorRef.current) {
      let idx = 0
      const coords = [-0.66, -0.22, 0.22, 0.66]
      for (const x of coords) {
        for (const z of coords) {
          dummy.position.set(x, 0.022, z)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          tensorRef.current.setMatrixAt(idx++, dummy.matrix)
        }
      }
      tensorRef.current.instanceMatrix.needsUpdate = true
      tensorRef.current.computeBoundingSphere()
    }
  }, [])

  // Mutable animation & physics state (zero React setState in useFrame!)
  const curExplodeRef = useRef<number>(worldMotion.explode)
  const scrollSmoothRef = useRef<number>(worldMotion.scroll)
  const scrollVelRef = useRef<number>(0)
  const smoothPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const elapsedRef = useRef<number>(0)
  const lookAtTargetRef = useRef(new THREE.Vector3(0, 0, 0))

  const datumRef = useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>>(null)
  const scratchRef = useRef(useMemo(() => ({
    point: new THREE.Vector3(), plane: new THREE.Plane(), raycaster: new THREE.Raycaster(),
    lidColor: new THREE.Color(),
  }), []))
  const etchState = useRef({ version: -1, wada: '', pulse: 0 })
  const pointerInside = useRef(false)
  useEffect(() => {
    function enter() { pointerInside.current = true; invalidate() }
    function leave() { pointerInside.current = false; invalidate() }
    canvas.addEventListener('pointermove', enter)
    canvas.addEventListener('pointerleave', leave)
    canvas.addEventListener('pointercancel', leave)
    return () => {
      canvas.removeEventListener('pointermove', enter)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('pointercancel', leave)
    }
  }, [canvas, invalidate])

  // Per-wafer coupled spring-mass physics states (L0..L4)
  const waferPhysicsRef = useRef<WaferPhysicsState[]>(
    LAYER_SPECS.map((spec) => ({
      y: THREE.MathUtils.lerp(spec.yCompact, spec.yExploded, worldMotion.explode),
      yVel: 0,
      z: 0,
      zVel: 0,
      tiltX: 0,
      tiltXVel: 0,
      tiltZ: 0,
      tiltZVel: 0,
      scale: 1,
      scaleVel: 0,
    })),
  )
  const pendingRipplesRef = useRef<PendingRipple[]>([])
  const impulseOriginRef = useRef<number>(-1)

  // Layer pointer handlers
  const handleOver = useCallback(
    (idx: number) => (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      worldMotion.hoveredLayer = idx
      useWorldStore.getState().setHoveredLayer(idx)
      if (typeof document !== 'undefined' && !worldMotion.isDragging) {
        document.body.style.cursor = 'pointer'
      }
      invalidate()
    },
    [invalidate],
  )

  const handleOut = useCallback(
    (idx: number) => (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      if (worldMotion.hoveredLayer === idx) {
        worldMotion.hoveredLayer = -1
        useWorldStore.getState().setHoveredLayer(null)
        if (typeof document !== 'undefined') {
          document.body.style.cursor = worldMotion.isDragging ? 'grabbing' : 'auto'
        }
        invalidate()
      }
    },
    [invalidate],
  )

  const handleClick = useCallback(
    (idx: number) => (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation()
      // Ignore release clicks after an inspection drag
      if (e.delta > 6) return
      triggerWaferImpulse(idx, 1.2)
      onSelectLayer(idx)
      invalidate()
    },
    [onSelectLayer, invalidate],
  )

  // Coupled Spring-Mass Physics + 5-Palette Color Morphing + GPU Particle Surge
  useFrame((state, rawDelta) => {
    if (!visible) return
    const dt = Math.min(rawDelta, 0.05)
    const simDt = Math.min(rawDelta, 0.033)
    if (shouldAnimate) {
      elapsedRef.current += dt
    }
    const t = elapsedRef.current
    const scratch = scratchRef.current
    const mats = materialsRef.current
    const pMat = particleMatRef.current
    const targets = paletteTargetsRef.current
    const lightMode = paletteModeRef.current

    let stillSettling = false

    const etch = etchState.current
    const registryChanged = worldMotion.etchVersion !== etch.version
    if (registryChanged) {
      for (let i = 0; i < textures.layers.length; i++) {
        drawRegistry(textures.layers[i], worldMotion.etchedRegistry[i])
      }
      etch.pulse = etch.version < 0 ? 0 : 0.32
      etch.version = worldMotion.etchVersion
    }
    if (registryChanged || etch.wada !== paletteSpec.wadaId) {
      etch.wada = paletteSpec.wadaId
      drawRegistry(textures.lid, worldMotion.etchedRegistry[4],
        `TW-5L · ${worldMotion.completedTotal}/${worldMotion.totalUnits} · ${etch.wada}`)
    }
    const seal = worldMotion.sealFlashEnergy
    if (seal > 0 || etch.pulse > 0) {
      stillSettling = true
      worldMotion.sealFlashEnergy = Math.max(0, seal - (seal === 1 ? dt : rawDelta) / 0.7)
      etch.pulse = Math.max(0, etch.pulse - dt * 0.72)
    }
    const mastery = worldMotion.layerProgress
    mats.l0Bga.roughness = 0.34 - 0.22 * mastery[0]
    mats.l0Bga.metalness = 0.89 + 0.10 * mastery[0]
    mats.l1Interposer.roughness = 0.2 - 0.08 * mastery[1]
    mats.l2Die.iridescence = 0.42 + 0.24 * mastery[2]
    mats.l2Die.clearcoatRoughness = 0.14 - 0.09 * mastery[2]
    mats.l3Frame.metalness = 0.68 + 0.16 * mastery[3]
    mats.l4Ihs.roughness = 0.28 - 0.08 * mastery[4]

    // 1. Real-Time 5-Palette Material, Particle & Studio Light Morphing (ZERO canvas remount)
    const colorAlpha = 1 - Math.exp(-5.8 * dt)
    if (colorMorphProgressRef.current < 0.999) {
      colorMorphProgressRef.current = THREE.MathUtils.damp(colorMorphProgressRef.current, 1, 5.2, dt)
      stillSettling = true
    }

    mats.plating.color.lerp(targets.primary, colorAlpha)
    mats.plating.emissive.lerp(targets.primary, colorAlpha)
    mats.l0Slab.color.lerp(targets.slab, colorAlpha)
    mats.l0Slab.emissive.lerp(targets.primary, colorAlpha)
    mats.l0Bga.color.lerp(targets.primary, colorAlpha)
    mats.l0Bga.emissive.lerp(targets.primary, colorAlpha)

    mats.l1Interposer.color.lerp(targets.interposer, colorAlpha)
    mats.l1Interposer.emissive.lerp(targets.wire, colorAlpha)
    mats.l1Tsv.color.lerp(targets.primary, colorAlpha)
    mats.l1Tsv.emissive.lerp(targets.primary, colorAlpha)

    mats.l2Die.color.lerp(targets.die, colorAlpha)
    mats.l2Die.emissive.lerp(targets.primary, colorAlpha)
    mats.l2Alu.color.lerp(targets.alu, colorAlpha)
    mats.l2Alu.emissive.lerp(targets.wire, colorAlpha)
    mats.l2Bus.color.lerp(targets.primary, colorAlpha)
    mats.l2Bus.emissive.lerp(targets.primary, colorAlpha)

    mats.l3Frame.color.lerp(targets.frame, colorAlpha)
    mats.l3Frame.emissive.lerp(targets.primary, colorAlpha)
    mats.l3Serdes.color.lerp(targets.primary, colorAlpha)
    mats.l3Serdes.emissive.lerp(targets.primary, colorAlpha)
    mats.l3Waveguide.color.lerp(targets.secondary, colorAlpha)
    mats.l3Waveguide.emissive.lerp(targets.wire, colorAlpha)

    scratch.lidColor.copy(targets.ihs).lerp(COPPER_FINISH, mastery[4] * 0.08)
    mats.l4Ihs.color.lerp(scratch.lidColor, colorAlpha)
    mats.l4Ihs.emissive.lerp(targets.primary, colorAlpha)
    mats.l4Carrier.color.lerp(targets.die, colorAlpha)
    mats.l4Carrier.emissive.lerp(targets.secondary, colorAlpha)
    mats.l4Tensor.color.lerp(targets.primary, colorAlpha)
    mats.l4Tensor.emissive.lerp(targets.primary, colorAlpha)

    mats.spines.color.lerp(targets.wire, colorAlpha)

    // Smoothly morph scene studio directional & hemisphere lights
    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerp(targets.hemiSky, colorAlpha)
      hemiLightRef.current.groundColor.lerp(targets.hemiGround, colorAlpha)
      hemiLightRef.current.intensity = THREE.MathUtils.damp(
        hemiLightRef.current.intensity,
        lightMode ? 1.18 : 0.68,
        5.5,
        dt,
      )
    }
    if (overheadLightRef.current) {
      overheadLightRef.current.color.lerp(targets.overheadLight, colorAlpha)
      overheadLightRef.current.intensity = THREE.MathUtils.damp(
        overheadLightRef.current.intensity,
        lightMode ? 1.88 : 1.52,
        5.5,
        dt,
      )
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.lerp(targets.keyLight, colorAlpha)
      keyLightRef.current.intensity = THREE.MathUtils.damp(
        keyLightRef.current.intensity,
        lightMode ? 0.72 : 1.05,
        5.5,
        dt,
      )
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(targets.rimLight, colorAlpha)
      rimLightRef.current.intensity = THREE.MathUtils.damp(
        rimLightRef.current.intensity,
        lightMode ? 0.62 : 1.12,
        5.5,
        dt,
      )
    }

    // 2. Double-Damped Smooth Scroll Inertia & Pointer Smoothing
    const prevScroll = scrollSmoothRef.current
    const scrollSmooth = THREE.MathUtils.damp(prevScroll, worldMotion.scroll, 7.2, dt)
    const rawScrollVel = dt > 0.0005 ? (scrollSmooth - prevScroll) / dt : 0
    const scrollVel = THREE.MathUtils.damp(scrollVelRef.current, rawScrollVel, 9.5, dt)
    scrollSmoothRef.current = scrollSmooth
    scrollVelRef.current = scrollVel
    worldMotion.scrollVelocity = scrollVel

    if (Math.abs(scrollSmooth - worldMotion.scroll) > 0.0005 || Math.abs(scrollVel) > 0.005) {
      stillSettling = true
    }

    smoothPointerRef.current.x = THREE.MathUtils.damp(smoothPointerRef.current.x, worldMotion.pointerX, 8.0, dt)
    smoothPointerRef.current.y = THREE.MathUtils.damp(smoothPointerRef.current.y, worldMotion.pointerY, 8.0, dt)

    // Smooth explosion factor [0.14..1.0]
    const targetExplode = THREE.MathUtils.clamp(worldMotion.explode, 0.14, 1.0)
    const nextExplode = THREE.MathUtils.damp(curExplodeRef.current, targetExplode, 6.2, dt)
    if (Math.abs(nextExplode - targetExplode) > 0.0008) stillSettling = true
    curExplodeRef.current = nextExplode

    // Spring-return drag rotation when pointer is released
    if (!freeOrbit && !worldMotion.isDragging) {
      worldMotion.dragYaw = THREE.MathUtils.damp(worldMotion.dragYaw, 0, 5.5, dt)
      worldMotion.dragPitch = THREE.MathUtils.damp(worldMotion.dragPitch, 0, 5.5, dt)
      if (Math.abs(worldMotion.dragYaw) > 0.001 || Math.abs(worldMotion.dragPitch) > 0.001) {
        stillSettling = true
      }
    }
    worldMotion.pointerVelocity = THREE.MathUtils.damp(worldMotion.pointerVelocity, 0, 4.5, dt)

    // 3. Click Shockwave Ripple Dispatch & Neighbor Propagation
    const physics = waferPhysicsRef.current
    if (worldMotion.impulseLayer >= 0) {
      const origin = Math.max(0, Math.min(LAYER_SPECS.length - 1, worldMotion.impulseLayer))
      const energy = Math.max(0.4, worldMotion.impulseEnergy)
      const normEnergy = energy / 1.2

      worldMotion.impulseLayer = -1
      impulseOriginRef.current = origin

      // Immediate spring-velocity kick on clicked wafer
      const originPhys = physics[origin]
      originPhys.yVel += 2.4 * normEnergy
      originPhys.tiltZVel += (origin % 2 === 0 ? 0.55 : -0.55) * normEnergy
      originPhys.tiltXVel += 0.24 * normEnergy
      originPhys.scaleVel += 0.34 * normEnergy

      // Propagate attenuated mechanical ripple to neighboring wafers with spring lag
      for (let j = 0; j < LAYER_SPECS.length; j++) {
        if (j === origin) continue
        const dist = Math.abs(j - origin)
        const atten = Math.pow(0.56, dist) * normEnergy
        const dir = j > origin ? 1 : -1
        pendingRipplesRef.current.push({
          layer: j,
          delay: dist * 0.055,
          yKick: dir * 1.45 * atten,
          tiltXKick: dir * 0.14 * atten,
          tiltZKick: (j % 2 === 0 ? 0.36 : -0.36) * atten,
          scaleKick: 0.15 * atten,
        })
      }
      stillSettling = true
    }

    // Fire due neighbor ripples
    const ripples = pendingRipplesRef.current
    for (let r = ripples.length - 1; r >= 0; r--) {
      const ripple = ripples[r]
      ripple.delay -= simDt
      if (ripple.delay <= 0) {
        const p = physics[ripple.layer]
        p.yVel += ripple.yKick
        p.tiltXVel += ripple.tiltXKick
        p.tiltZVel += ripple.tiltZKick
        p.scaleVel += ripple.scaleKick
        ripples.splice(r, 1)
      }
    }
    if (ripples.length > 0) stillSettling = true

    // Decay global impulse energy smoothly back to 0
    if (worldMotion.impulseEnergy > 0.001) {
      worldMotion.impulseEnergy = THREE.MathUtils.damp(worldMotion.impulseEnergy, 0, 3.6, dt)
      stillSettling = true
    } else {
      worldMotion.impulseEnergy = 0
    }

    // 4. Whole-Assembly Framing (Expanded Tray Clearance vs Heroic Centered Composition)
    const assembly = assemblyRef.current
    if (assembly) {
      const idleFloat = shouldAnimate ? Math.sin(t * 0.85) * 0.055 : 0
      const idleYaw = shouldAnimate ? Math.sin(t * 0.32) * 0.075 : 0
      const scrollOrbitYaw = scrollSmooth * 0.96
      const targetYaw =
        -0.42 + scrollOrbitYaw + idleYaw + (freeOrbit ? 0 : worldMotion.dragYaw) + smoothPointerRef.current.x * 0.12
      const targetPitch = 0.06 + (freeOrbit ? 0 : worldMotion.dragPitch) + smoothPointerRef.current.y * 0.07

      assembly.position.y = THREE.MathUtils.damp(assembly.position.y, idleFloat, 6.5, dt)
      assembly.rotation.y = THREE.MathUtils.damp(assembly.rotation.y, targetYaw, 7.0, dt)
      assembly.rotation.x = THREE.MathUtils.damp(assembly.rotation.x, targetPitch, 7.0, dt)

      if (
        Math.abs(assembly.position.y - idleFloat) > 0.002 ||
        Math.abs(assembly.rotation.y - targetYaw) > 0.001 ||
        Math.abs(assembly.rotation.x - targetPitch) > 0.001
      ) {
        stillSettling = true
      }
    }

    // 5. Coupled Spring-Mass Object Physics per Wafer (2-Substep Hooke's Law Integration)
    const activePulse = shouldAnimate ? Math.sin(t * 2.4) * 0.12 : 0
    const substeps = 2
    const h = simDt / substeps
    const aeroPitch = THREE.MathUtils.clamp(scrollVel * 0.036, -0.085, 0.085)

    let activeLayerY = 0

    for (let i = 0; i < LAYER_SPECS.length; i++) {
      const spec = LAYER_SPECS[i]
      const group = layerRefs.current[i]
      if (!group) continue

      const p = physics[i]
      const isActive = activeLayer === i
      const isHovered = worldMotion.hoveredLayer === i

      const baseY = THREE.MathUtils.lerp(spec.yCompact, spec.yExploded, nextExplode)
      const buoyancy = shouldAnimate ? Math.sin(t * 1.15 + i * 0.9) * 0.025 * nextExplode : 0
      const aeroLagY = THREE.MathUtils.clamp(-scrollVel * (0.11 + i * 0.024), -0.26, 0.26)

      const targetY = baseY + buoyancy + aeroLagY + (isHovered ? 0.14 : 0)
      const targetZ = (isActive ? 0.26 : isHovered ? 0.10 : 0) * nextExplode
      const targetScale = isActive ? 1.04 : isHovered ? 1.018 : 1.0

      const targetTiltX = isHovered
        ? smoothPointerRef.current.y * 0.14
        : isActive
          ? smoothPointerRef.current.y * 0.045 + aeroPitch
          : aeroPitch
      const targetTiltZ = isHovered
        ? -smoothPointerRef.current.x * 0.14
        : isActive
          ? -smoothPointerRef.current.x * 0.045
          : 0

      if (isActive) {
        activeLayerY = baseY
      }

      // Hooke's law damped harmonic oscillator (2 substeps for numerical stability)
      for (let s = 0; s < substeps; s++) {
        p.yVel += (-145 * (p.y - targetY) - 17.5 * p.yVel) * h
        p.y += p.yVel * h

        p.zVel += (-155 * (p.z - targetZ) - 18.5 * p.zVel) * h
        p.z += p.zVel * h

        p.tiltXVel += (-125 * (p.tiltX - targetTiltX) - 14.5 * p.tiltXVel) * h
        p.tiltX += p.tiltXVel * h

        p.tiltZVel += (-125 * (p.tiltZ - targetTiltZ) - 14.5 * p.tiltZVel) * h
        p.tiltZ += p.tiltZVel * h

        p.scaleVel += (-170 * (p.scale - targetScale) - 20.0 * p.scaleVel) * h
        p.scale += p.scaleVel * h
      }

      group.position.y = p.y
      group.position.z = p.z
      group.rotation.x = p.tiltX
      group.rotation.z = p.tiltZ
      group.scale.setScalar(p.scale)

      if (
        Math.abs(p.y - targetY) > 0.0012 ||
        Math.abs(p.yVel) > 0.004 ||
        Math.abs(p.z - targetZ) > 0.0012 ||
        Math.abs(p.zVel) > 0.004 ||
        Math.abs(p.tiltX - targetTiltX) > 0.001 ||
        Math.abs(p.tiltXVel) > 0.004 ||
        Math.abs(p.tiltZ - targetTiltZ) > 0.001 ||
        Math.abs(p.tiltZVel) > 0.004 ||
        Math.abs(p.scale - targetScale) > 0.0008
      ) {
        stillSettling = true
      }

      const impulseEmissive =
        impulseOriginRef.current === i
          ? worldMotion.impulseEnergy * 0.9
          : worldMotion.impulseEnergy * 0.22
      const mastery = worldMotion.layerProgress[i]
      const subjectGlow = isActive && worldMotion.hoveredSubjectIdx >= 0 ? 0.22 + activePulse : 0
      const flash = worldMotion.sealFlashLayer === i ? seal : 0
      const coating = coatingsRef.current[i]
      coating.clearcoat = Math.min(1, COAT_BASE[i] + mastery * 0.16 + flash * 0.55)
      const energy = flash * 1.4 + etch.pulse + mastery * 0.85 + subjectGlow + impulseEmissive
      const surfaces = LAYER_MATERIAL_KEYS[i]
      for (const key of surfaces) {
        const mat = mats[key]
        const base = key === surfaces[0] ? (isActive ? 1.35 + activePulse : 0.18) : (isActive ? 0.72 : 0.12)
        const interiorBoost = viewMode === 'xray' && !mat.transparent ? 0.52 : 0
        const gain = mat === mats.l4Ihs ? 0.24 : mat === mats.l3Waveguide ? 1.4 : 1
        const intensity = (base + energy + interiorBoost + (isHovered ? 0.32 : 0)) * gain
        mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, intensity, 6.5, dt)
        if (Math.abs(mat.emissiveIntensity - intensity) > 0.004) stillSettling = true
      }

      if (thermal && (i === 2 || i === 4)) {
        const u = (i === 2 ? mats.coreThermal : mats.lidThermal).uniforms
        u.uMastery.value = mastery
        u.uActive.value = Number(isActive)
        u.uLight.value = Number(lightMode)
        u.uTime.value = t
        u.uPulse.value = flash + etch.pulse + impulseEmissive + subjectGlow + Number(isHovered) * 0.4
      }
    }

    // 6. Update Custom GLSL GPU Particle Uniforms (Zero CPU vertex loop!)
    const uniforms = pMat.uniforms
    uniforms.uTime.value = t
    uniforms.uExplode.value = nextExplode
    uniforms.uScrollVel.value = Math.min(3.5, Math.abs(scrollVel) * 1.4)
    uniforms.uImpulse.value = worldMotion.impulseEnergy
    uniforms.uPixelRatio.value = state.gl.getPixelRatio()
    // Integrate velocity, so changing scroll speed never rewinds the entire stream.
    if (shouldAnimate) {
      const speed = uniforms.uScrollVel.value as number
      const surge = Math.min(3.2, speed * 0.75 + worldMotion.impulseEnergy * 1.1)
      uniforms.uBusPhase.value += dt * (1 + surge)
      uniforms.uOrbitPhase.value += dt * (1 + speed * 0.25)
    }
    ;(uniforms.uPointer.value as THREE.Vector2).set(
      smoothPointerRef.current.x,
      smoothPointerRef.current.y,
    )
    ;(uniforms.uColorA.value as THREE.Color).lerp(targets.particleA, colorAlpha)
    ;(uniforms.uColorB.value as THREE.Color).lerp(targets.particleB, colorAlpha)
    uniforms.uIsLight.value = THREE.MathUtils.damp(
      uniforms.uIsLight.value as number,
      lightMode ? 1.0 : 0.0,
      5.8,
      dt,
    )

    // 7. Corner Optical Alignment Spines stretch & opacity with explosion separation
    if (spinesRef.current) {
      const targetSpan = THREE.MathUtils.lerp(0.58, 2.08, nextExplode)
      spinesRef.current.scale.y = THREE.MathUtils.damp(spinesRef.current.scale.y, targetSpan, 7.0, dt)
      const spineOpacity = THREE.MathUtils.lerp(
        0.05,
        0.44,
        THREE.MathUtils.smoothstep(nextExplode, 0.18, 0.95),
      )
      mats.spines.opacity = THREE.MathUtils.damp(mats.spines.opacity, spineOpacity, 6.5, dt)
    }

    // 8. Smooth damped camera elevation tracking
    const baseCamX = compact ? 5.0 : 5.2
    const baseCamY = compact ? 3.8 : 4.6 - nextExplode * 1.35
    const baseCamZ = compact ? 6.4 : 6.0

    const pivotX = assembly?.position.x ?? 0
    const radiusXZ = Math.hypot(baseCamX - pivotX, baseCamZ)
    const restPitch = Math.atan2(baseCamY + activeLayerY * 0.27, radiusXZ)
    const orbit = orbitRef.current
    const targetYaw = freeOrbit ? worldMotion.dragYaw : 0
    const targetPitch = freeOrbit ? ORBIT_REST_PITCH + clampOrbitOffset(worldMotion.dragPitch) : restPitch
    // Shortest arc also returns naturally after several complete revolutions.
    const yawError = Math.atan2(Math.sin(targetYaw - orbit.yaw), Math.cos(targetYaw - orbit.yaw))
    orbit.yaw += yawError * (1 - Math.exp(-8 * dt))
    orbit.pitch = THREE.MathUtils.damp(orbit.pitch, targetPitch, 8, dt)
    if (Math.abs(yawError) + Math.abs(targetPitch - orbit.pitch) > 0.001) stillSettling = true
    const azimuth = Math.atan2(baseCamX - pivotX, baseCamZ) + orbit.yaw
    const radius = Math.hypot(radiusXZ, baseCamY)
    const horizontal = radius * Math.cos(orbit.pitch)
    const px = freeOrbit ? 0 : smoothPointerRef.current.x * 0.18
    const py = freeOrbit ? 0 : smoothPointerRef.current.y * 0.14
    state.camera.position.set(
      pivotX + horizontal * Math.sin(azimuth) + px,
      radius * Math.sin(orbit.pitch) - py,
      horizontal * Math.cos(azimuth),
    )

    const targetLookX = pivotX
    const targetLookY = activeLayerY * 0.16
    lookAtTargetRef.current.x = THREE.MathUtils.damp(lookAtTargetRef.current.x, targetLookX, 5.0, dt)
    lookAtTargetRef.current.y = THREE.MathUtils.damp(lookAtTargetRef.current.y, targetLookY, 5.0, dt)
    if (Math.abs(lookAtTargetRef.current.y - targetLookY) > 0.001) stillSettling = true
    state.camera.lookAt(lookAtTargetRef.current)

    state.camera.updateMatrixWorld()
    assembly?.updateWorldMatrix(true, false)
    for (const layer of layerRefs.current) layer?.updateWorldMatrix(false, false)
    if (state.camera instanceof THREE.PerspectiveCamera &&
        frameProcessor(state.camera, layerRefs.current, framing, state.size, compact, expanded, nextExplode, dt)) {
      stillSettling = true
    }
    worldMotion.probeActive = false
    const probeLayer = worldMotion.hoveredLayer >= 0 ? worldMotion.hoveredLayer : activeLayer
    for (let i = 0; i < layerRefs.current.length; i++) {
      const group = layerRefs.current[i]
      if (!group) continue
      publishAnchor(i, group, state.camera, scratch.point)
      if (i === probeLayer && pointerInside.current && worldMotion.waferAnchors[i].visible) {
        scratch.raycaster.setFromCamera(state.pointer, state.camera)
        scratch.plane.normal.set(0, 1, 0)
        scratch.plane.constant = -WAFER_TOPS[i]
        scratch.plane.applyMatrix4(group.matrixWorld)
        if (scratch.raycaster.ray.intersectPlane(scratch.plane, scratch.point)) {
          group.worldToLocal(scratch.point)
          worldMotion.probeLocalX = clamp(scratch.point.x, -1.9, 1.9)
          worldMotion.probeLocalZ = clamp(scratch.point.z, -1.9, 1.9)
          worldMotion.probeActive = Math.abs(scratch.point.x) <= WAFER_RADII[i]
            && Math.abs(scratch.point.z) <= WAFER_RADII[i]
        }
      }
    }

    const datum = datumRef.current
    if (datum && assembly) {
      datum.position.set(assembly.position.x, assembly.position.y + physics[0].y - 2.35, 0)
      datum.rotation.set(-Math.PI / 2, (orbit.yaw + assembly.rotation.y) * 0.08, 0, 'YXZ')
      datum.material.opacity = THREE.MathUtils.lerp(0.58, 0.32, THREE.MathUtils.smoothstep(nextExplode, 0.18, 1))
    }

    if (haloRef.current && !lightMode && assembly) {
      const halo = haloRef.current
      // Place the billboard beyond the furthest wafer from every orbit angle.
      halo.position.copy(assembly.position).sub(state.camera.position).normalize()
        .multiplyScalar(3.9).add(assembly.position)
      halo.quaternion.copy(state.camera.quaternion)
      mats.halo.uniforms.accent.value.copy(mats.l0Slab.emissive)
      mats.halo.uniforms.strength.value = 0.055 + worldMotion.layerProgress[activeLayer] * 0.045
        + (thermal ? 0.035 + activePulse * 0.06 : 0)
    }

    // Under frameloop="demand" (e.g. ambientPaused), keep advancing only until damped motion & color morph settle
    if (shouldAnimate || stillSettling) {
      invalidate()
    }
  })

  return (
    <>
      {/* Procedural Studio Lighting & Reflections synchronized to active Sanzo Wada palette (ZERO external HDR files) */}
      <Environment
        key={palette}
        resolution={compact ? 128 : 256}
        frames={1}
        environmentIntensity={isLight ? 1.05 : 0.94}
      >
        {/* Primary palette rim lightformer */}
        <Lightformer
          form="rect"
          intensity={isLight ? 2.0 : 2.9}
          color={paletteSpec.three.rimLight}
          position={[5.5, 2.2, -4.5]}
          rotation={[0, -Math.PI * 0.72, 0]}
          scale={[6, 3.2, 1]}
        />
        {/* Secondary palette key lightformer */}
        <Lightformer
          form="rect"
          intensity={isLight ? 2.2 : 3.0}
          color={paletteSpec.three.keyLight}
          position={[-5.2, 1.8, 3.6]}
          rotation={[0, Math.PI * 0.34, 0]}
          scale={[6.5, 3.5, 1]}
        />
        {/* Narrow reflections pick out the beveled edges as the stack turns. */}
        <Lightformer
          form="rect"
          intensity={isLight ? 3.2 : 5.6}
          color={paletteSpec.three.overheadLight}
          position={[-3.6, 1.8, -4.2]}
          rotation={[0, Math.PI * 0.23, -0.34]}
          scale={[5, 0.38, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isLight ? 2.4 : 4.2}
          color={paletteSpec.three.particleA}
          position={[3, 0, 4.2]}
          rotation={[0, -Math.PI * 0.79, 0.16]}
          scale={[0.42, 5.5, 1]}
        />
        {/* Overhead architectural softbox lightformer */}
        <Lightformer
          form="rect"
          intensity={isLight ? 3.2 : 2.35}
          color={paletteSpec.three.overheadLight}
          position={[0, 7.5, 1.2]}
          rotation={[Math.PI / 2, 0, 0.28]}
          scale={[9.0, 5.3, 1]}
        />
      </Environment>

      <hemisphereLight
        ref={hemiLightRef}
        args={[
          paletteSpec.three.overheadLight,
          paletteSpec.three.bg,
          isLight ? 1.18 : 0.68,
        ]}
      />
      <directionalLight
        ref={overheadLightRef}
        position={[5.5, 7.2, 4.8]}
        intensity={isLight ? 1.88 : 1.52}
        color={paletteSpec.three.overheadLight}
      />
      <directionalLight
        ref={keyLightRef}
        position={[-5.0, -2.5, -4.2]}
        intensity={isLight ? 0.72 : 1.05}
        color={paletteSpec.three.keyLight}
      />
      <directionalLight
        ref={rimLightRef}
        position={[4.8, 1.4, -5.2]}
        intensity={isLight ? 0.62 : 1.12}
        color={paletteSpec.three.rimLight}
      />

      <mesh ref={haloRef} material={materials.halo} visible={!isLight} renderOrder={-1}>
        <planeGeometry args={[12, 12]} />
      </mesh>

      <mesh ref={datumRef} renderOrder={-2}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial map={datumMap} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Exploded 5-Layer Silicon Processor Assembly */}
      <group ref={assemblyRef}>
        {/* 4 Corner Optical Alignment Spines (1 draw call) */}
        <lineSegments
          ref={spinesRef}
          geometry={geometries.spines}
          material={materials.spines}
          dispose={null}
        />

        {/* Custom GLSL GPU Particle System: 700 TSV Data-Bus Ions + 500 Orbital Motes (1 draw call) */}
        <points
          geometry={particleSystem.geometry}
          material={particleSystem.material}
          frustumCulled={false}
          dispose={null}
        />

        {/* L0: Package Substrate + 14x14 BGA Solder Spheres (3 draws with plated contacts) */}
        <group
          ref={(el) => {
            layerRefs.current[0] = el
          }}
          name={LAYER_SPECS[0].name}
          position={[0, LAYER_SPECS[0].yCompact, 0]}
          onPointerOver={handleOver(0)}
          onPointerOut={handleOut(0)}
          onClick={handleClick(0)}
        >
          <ProcessorContacts layer={0} metal={materials.plating} />
          <mesh geometry={geometries.l0Slab} material={materials.l0Slab} dispose={null} />
          <instancedMesh
            ref={bgaRef}
            args={[geometries.l0Bga, materials.l0Bga, 196]}
            dispose={null}
          />
        </group>

        {/* L1: Silicon Interposer + 8x8 TSV Micro-Pillars (3 draws with plated contacts) */}
        <group
          ref={(el) => {
            layerRefs.current[1] = el
          }}
          name={LAYER_SPECS[1].name}
          position={[0, LAYER_SPECS[1].yCompact, 0]}
          onPointerOver={handleOver(1)}
          onPointerOut={handleOut(1)}
          onClick={handleClick(1)}
        >
          <ProcessorContacts layer={1} metal={materials.plating} />
          <mesh geometry={geometries.l1Interposer} material={materials.l1Interposer} dispose={null} />
          <instancedMesh
            ref={tsvRef}
            args={[geometries.l1Tsv, materials.l1Tsv, 64]}
            dispose={null}
          />
        </group>

        {/* L2: Execution Core Die + 8 ALU Chiplets + Interconnect Trace Bus (4 draws with plated contacts) */}
        <group
          ref={(el) => {
            layerRefs.current[2] = el
          }}
          name={LAYER_SPECS[2].name}
          position={[0, LAYER_SPECS[2].yCompact, 0]}
          onPointerOver={handleOver(2)}
          onPointerOut={handleOut(2)}
          onClick={handleClick(2)}
        >
          <ProcessorContacts layer={2} metal={materials.plating} />
          <mesh geometry={geometries.l2Die} material={thermal ? materials.coreThermal : materials.l2Die} dispose={null} />
          <instancedMesh
            ref={aluRef}
            args={[geometries.l2Alu, materials.l2Alu, 8]}
            material={thermal ? materials.coreThermal : materials.l2Alu}
            dispose={null}
          />
          <instancedMesh
            ref={busRef}
            args={[geometries.l2Bus, materials.l2Bus, 8]}
            dispose={null}
          />
        </group>

        {/* L3: Open I/O Fabric Mesh + SerDes Bridges + Optical Waveguides (4 draws with plated contacts) */}
        <group
          ref={(el) => {
            layerRefs.current[3] = el
          }}
          name={LAYER_SPECS[3].name}
          position={[0, LAYER_SPECS[3].yCompact, 0]}
          onPointerOver={handleOver(3)}
          onPointerOut={handleOut(3)}
          onClick={handleClick(3)}
        >
          <ProcessorContacts layer={3} metal={materials.plating} />
          <mesh geometry={geometries.l3Frame} material={materials.l3Frame} dispose={null} />
          <instancedMesh
            ref={serdesRef}
            args={[geometries.l3Serdes, materials.l3Serdes, 24]}
            dispose={null}
          />
          <instancedMesh
            ref={waveguideRef}
            args={[geometries.l3Waveguide, materials.l3Waveguide, 16]}
            dispose={null}
          />
        </group>

        {/* L4: Cutaway Brushed Titanium IHS + 4x4 Systolic Tensor Array (4 draws with plated contacts) */}
        <group
          ref={(el) => {
            layerRefs.current[4] = el
          }}
          name={LAYER_SPECS[4].name}
          position={[0, LAYER_SPECS[4].yCompact, 0]}
          onPointerOver={handleOver(4)}
          onPointerOut={handleOut(4)}
          onClick={handleClick(4)}
        >
          <ProcessorContacts layer={4} metal={materials.plating} />
          <mesh geometry={geometries.l4IhsFrame} material={thermal ? materials.lidThermal : materials.l4Ihs} dispose={null} />
          <mesh
            geometry={geometries.l4Carrier}
            material={thermal ? materials.lidThermal : materials.l4Carrier}
            position={[0, -0.024, 0]}
            dispose={null}
          />
          <instancedMesh
            ref={tensorRef}
            args={[geometries.l4TensorTile, materials.l4Tensor, 16]}
            material={thermal ? materials.lidThermal : materials.l4Tensor}
            dispose={null}
          />
        </group>
      </group>
    </>
  )
}

// --- Public ProcessorWorld Wrapper ------------------------------------------

export function ProcessorWorld({
  activeLayer,
  onSelectLayer,
  isVisible = true,
  compact = false,
  expanded = false,
}: ProcessorWorldProps) {
  const palette = useTheme((s) => s.palette)
  const paletteSpec = useMemo(() => getPaletteSpec(palette), [palette])
  const freeOrbit = useWorldStore((s) => s.freeOrbit)
  const ambientPaused = useWorldStore((s) => s.ambientPaused)
  const reducedMotion = usePrefersReducedMotion()
  const tabVisible = useTabVisible()

  const [contextLost, setContextLost] = useState(false)
  const contextCleanupRef = useRef<(() => void) | null>(null)
  const invalidateRef = useRef<(() => void) | null>(null)

  const dragStateRef = useRef<{
    active: boolean
    pointerId: number | null
    lastX: number
    lastY: number
    yawSpeed: number
    pitchSpeed: number
    lastTime: number
  }>({
    active: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    yawSpeed: 0,
    pitchSpeed: 0,
    lastTime: 0,
  })

  const isLight = paletteSpec.mode === 'light'
  const shouldAnimate = isVisible && tabVisible && !ambientPaused && !reducedMotion

  const registerInvalidate = useCallback((fn: () => void) => {
    invalidateRef.current = fn
  }, [])

  // Clean up webglcontextlost listeners and cursor state on unmount
  useEffect(() => {
    return () => {
      contextCleanupRef.current?.()
      contextCleanupRef.current = null
      worldMotion.isDragging = false
      worldMotion.hoveredLayer = -1
      if (typeof document !== 'undefined') {
        document.body.style.cursor = 'auto'
      }
    }
  }, [])

  // Keep scroll-driven explosion responsive under frameloop="demand" (e.g. ambientPaused)
  useEffect(() => {
    if (shouldAnimate || !isVisible || reducedMotion || typeof window === 'undefined') return
    const onScroll = () => {
      invalidateRef.current?.()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [shouldAnimate, isVisible, reducedMotion])

  // Pointer-drag inspection handlers (scroll-wheel untouched; touch-action: pan-y)
  const handlePointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0) return
    if (freeOrbit && e.target instanceof Element) e.target.setPointerCapture(e.pointerId)
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
      yawSpeed: 0,
      pitchSpeed: 0,
      lastTime: performance.now(),
    }
    worldMotion.isDragging = true
    if (typeof document !== 'undefined') {
      document.body.style.cursor = 'grabbing'
    }
  }, [freeOrbit])

  const handlePointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      worldMotion.pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1
      worldMotion.pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1
    }

    const now = performance.now()
    const drag = dragStateRef.current
    const dtMs = Math.max(8, now - drag.lastTime)
    const dx = e.clientX - drag.lastX
    const dy = e.clientY - drag.lastY

    // Feed footer oscilloscope bus with subtle pointer velocity magnitude
    const speed = Math.hypot(dx, dy) / dtMs
    worldMotion.pointerVelocity = Math.min(2, Math.max(worldMotion.pointerVelocity, speed * 1.1))

    if (drag.active && drag.pointerId === e.pointerId) {
      const yaw = worldMotion.dragYaw + dx * 0.0055
      worldMotion.dragYaw = freeOrbit ? yaw : THREE.MathUtils.clamp(yaw, -DRAG_YAW_LIMIT, DRAG_YAW_LIMIT)
      const pitch = worldMotion.dragPitch + dy * 0.0042
      worldMotion.dragPitch = freeOrbit ? clampOrbitOffset(pitch) : THREE.MathUtils.clamp(pitch, -DRAG_PITCH_LIMIT, DRAG_PITCH_LIMIT)
      drag.yawSpeed = THREE.MathUtils.clamp(dx * 5.5 / dtMs, -3, 3)
      drag.pitchSpeed = THREE.MathUtils.clamp(dy * 4.2 / dtMs, -2, 2)
      invalidateRef.current?.()
    }

    drag.lastX = e.clientX
    drag.lastY = e.clientY
    drag.lastTime = now
  }, [freeOrbit])

  const endDrag = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    if (!drag.active || drag.pointerId !== e.pointerId) return
    if (freeOrbit && e.type === 'pointerup') {
      // Project the release velocity over the camera damper's 125 ms time constant.
      const coast = Math.exp(-(performance.now() - drag.lastTime) / 60) / 8
      worldMotion.dragYaw += drag.yawSpeed * coast
      worldMotion.dragPitch = clampOrbitOffset(worldMotion.dragPitch + drag.pitchSpeed * coast)
    }
    dragStateRef.current.active = false
    dragStateRef.current.pointerId = null
    worldMotion.isDragging = false
    if (typeof document !== 'undefined') {
      document.body.style.cursor = worldMotion.hoveredLayer >= 0 ? 'pointer' : 'auto'
    }
    invalidateRef.current?.()
  }, [freeOrbit])

  const fallback = (
    <ProcessorElevationFallback
      activeLayer={activeLayer}
      onSelectLayer={onSelectLayer}
      light={isLight}
    />
  )

  if (reducedMotion || contextLost) {
    return fallback
  }

  return (
    <div
      className="relative h-full w-full select-none"
      style={{ touchAction: freeOrbit ? 'none' : 'pan-y' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onPointerLeave={freeOrbit ? undefined : endDrag}
    >
      <WebGLErrorBoundary fallback={fallback}>
        <Canvas
          dpr={[1, compact ? 1.15 : 1.5]}
          camera={{
            position: compact ? [5.0, 3.8, 6.4] : [5.2, 3.7, 6.0],
            fov: compact ? 38 : 33,
            near: 0.1,
            far: 60,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: compact ? 'low-power' : 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          frameloop="demand"
          onCreated={({ gl }) => {
            contextCleanupRef.current?.()
            const dom = gl.domElement
            const onLost = (event: Event) => {
              event.preventDefault()
              setContextLost(true)
            }
            const onRestored = () => {
              setContextLost(false)
            }
            dom.addEventListener('webglcontextlost', onLost, false)
            dom.addEventListener('webglcontextrestored', onRestored, false)
            contextCleanupRef.current = () => {
              dom.removeEventListener('webglcontextlost', onLost)
              dom.removeEventListener('webglcontextrestored', onRestored)
            }
          }}
        >
          <ProcessorScene
            activeLayer={activeLayer}
            onSelectLayer={onSelectLayer}
            palette={palette}
            paletteSpec={paletteSpec}
            compact={compact}
            expanded={expanded}
            visible={isVisible && tabVisible}
            shouldAnimate={shouldAnimate}
            onRegisterInvalidate={registerInvalidate}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  )
}
