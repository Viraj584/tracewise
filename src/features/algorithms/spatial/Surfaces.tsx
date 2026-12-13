import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { waferGeometry } from './wafer'
import type { Frame } from '../trace'
import { loadTile } from './tile'

interface SurfaceProps {
  root: RefObject<HTMLDivElement | null>
  frame: Frame
  onReady: (ready: boolean) => void
}

function palette(host: HTMLElement): Record<string, THREE.Color> {
  const css = getComputedStyle(host)
  const token = (name: string) => new THREE.Color(css.getPropertyValue('--' + name).trim())
  const light = css.colorScheme === 'light'
  const mask = token('mask-raised')
  return {
    idle: token('chip').lerp(token('chip-edge'), 0.24),
    bar: token('chip').lerp(token('chip-edge'), 0.58),
    active: token('copper'),
    compare: mask.clone().lerp(token('copper'), light ? 0.07 : 0.045),
    swap: token('led'),
    frontier: mask.clone().lerp(token('copper'), 0.035),
    visited: mask.clone().lerp(token('tin'), light ? 0.13 : 0.09),
    done: token('tin-hi'),
    found: token('ok'),
    muted: token('mask-sunken'),
    empty: token('mask-sunken'),
    red: token('led'),
    black: token('chip'),
  }
}

// Normalized puck with a milled front bevel. Its face points at the fixed +Z camera.
function discGeometry() {
  const profile = [[0, -0.5], [0.46, -0.5], [0.5, -0.38], [0.5, 0.32], [0.456, 0.5], [0, 0.5]]
  return new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 32)
    .rotateX(Math.PI / 2)
}

const capacity = 256

function SurfaceBatch({ root, frame, onReady }: SurfaceProps) {
  const plates = useRef<THREE.InstancedMesh>(null)
  const discs = useRef<THREE.InstancedMesh>(null)
  const [tile, setTile] = useState<THREE.BufferGeometry>()
  const plate = useMemo(() => waferGeometry(), [])
  const disc = useMemo(() => discGeometry(), [])
  const matrix = useMemo(() => new THREE.Matrix4(), [])
  const colors = useRef<Record<string, THREE.Color>>({})
  const surfaces = useRef<Element[]>([])
  const until = useRef(0)
  const first = useRef(true)
  const invalidate = useThree((s) => s.invalidate)

  useEffect(() => {
    let active = true
    let asset: THREE.BufferGeometry | undefined
    loadTile().then((geometry) => {
      if (!active) return geometry?.dispose()
      asset = geometry
      if (geometry) setTile(geometry)
    }).catch(() => { /* The procedural geometry remains in place. */ })
    return () => {
      active = false
      asset?.dispose()
      plate.dispose()
      disc.dispose()
    }
  }, [plate, disc])

  useLayoutEffect(() => {
    const host = root.current
    if (!host) return
    const refresh = () => {
      colors.current = palette(host)
      invalidate()
    }
    refresh()
    const theme = new MutationObserver(refresh)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette', 'data-theme'] })
    const resize = new ResizeObserver(() => invalidate())
    resize.observe(host)
    return () => {
      theme.disconnect()
      resize.disconnect()
    }
  }, [root, invalidate])

  useLayoutEffect(() => {
    const host = root.current
    if (!host) return
    surfaces.current = Array.from(host.querySelectorAll('[data-surface]'))
    // Follow Motion's layout projection through the swap and spring settle.
    // No independent timer drives the algorithm or its surface positions.
    until.current = performance.now() + 660
    invalidate()
  }, [frame, root, invalidate, tile])

  useFrame(({ gl, size }) => {
    const cells = plates.current
    const nodes = discs.current
    if (!cells || !nodes || !colors.current.idle) return
    const viewport = gl.domElement.getBoundingClientRect()
    if (!viewport.width || !viewport.height) return
    const sx = size.width / viewport.width
    const sy = size.height / viewport.height
    cells.count = 0
    nodes.count = 0
    // Read after layout. This includes SVG viewBox scaling and in-flight FLIP transforms.
    for (const surface of surfaces.current) {
      const kind = surface.getAttribute('data-surface')
      const tone = surface.getAttribute('data-tone') || 'idle'
      const mesh = kind === 'disc' ? nodes : cells
      const box = surface.getBoundingClientRect()
      if (!box.width || !box.height || mesh.count >= capacity) continue
      const index = mesh.count++
      const hot = tone === 'active' || tone === 'swap' || tone === 'found'
      const depth = hot ? 7 : tone === 'empty' || tone === 'muted' ? 1.5 : 4
      const x = (box.left + box.width * 0.5 - viewport.left) * sx - size.width / 2
      const y = size.height / 2 - (box.top + box.height * 0.5 - viewport.top) * sy
      // Oblique sidewalls expose depth without skewing the face or changing bar height.
      matrix.set(
        box.width * sx, 0, -depth * 0.22, x + depth * 0.11,
        0, box.height * sy, depth * 0.78, y - depth * 0.39,
        0, 0, depth, hot ? 9 : 0,
        0, 0, 0, 1,
      )
      mesh.setMatrixAt(index, matrix)
      mesh.setColorAt(index, colors.current[tone] ?? colors.current.idle)
    }
    for (const mesh of [cells, nodes]) {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    if (first.current) {
      first.current = false
      onReady(true)
    }
    if (performance.now() < until.current) invalidate()
  })

  return (
    <>
      <ambientLight intensity={1.52} />
      <directionalLight position={[-4, 5, 8]} intensity={2.24} />
      <directionalLight position={[3, 6, -2]} intensity={2.8} />
      <instancedMesh ref={plates} args={[tile ?? plate, undefined, capacity]} frustumCulled={false}>
        <meshStandardMaterial vertexColors={!tile} metalness={0.1} roughness={0.45} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={discs} args={[disc, undefined, capacity]} frustumCulled={false}>
        <meshStandardMaterial metalness={0.1} roughness={0.45} toneMapped={false} />
      </instancedMesh>
    </>
  )
}

export default function Surfaces(props: SurfaceProps) {
  const [lost, setLost] = useState(false)
  const detach = useRef<(() => void) | null>(null)
  const { onReady } = props
  useEffect(() => () => {
    detach.current?.()
    onReady(false)
  }, [onReady])
  if (lost) return null
  return (
    <div className="trace-webgl" aria-hidden>
      <Canvas
        orthographic
        camera={{ position: [0, 0, 100], zoom: 1, near: 1, far: 200 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        frameloop="demand"
        dpr={[1, 1.5]}
        onCreated={({ gl }) => {
          const failed = () => {
            props.onReady(false)
            setLost(true)
          }
          detach.current?.()
          gl.domElement.addEventListener('webglcontextlost', failed)
          detach.current = () => gl.domElement.removeEventListener('webglcontextlost', failed)
        }}
      >
        <SurfaceBatch {...props} />
      </Canvas>
    </div>
  )
}
