import { Canvas, useFrame } from '@react-three/fiber'
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { getThemeMeta, type ThemeId, type ThemeMeta } from '@/lib/theme'
import { prefersReducedMotion } from '@/lib/utils'

interface SiliconDieProps {
  solderedRatio: number
  solderedCount: number
  theme: ThemeId
}

/** Procedural silicon die floorplan texture: ALU, L1/L2 cache banks, copper buses, bond pads. */
function useDieTexture(die: ThemeMeta['die']) {
  return useMemo(() => {
    const size = 512
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    // Deep iridescent silicon wafer base synced to active soldermask theme
    const grad = ctx.createLinearGradient(0, 0, size, size)
    grad.addColorStop(0, die.waferA)
    grad.addColorStop(0.5, die.waferB)
    grad.addColorStop(1, die.waferC)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)

    // Micro lithographic grid
    ctx.strokeStyle = 'rgba(217, 140, 59, 0.16)'
    ctx.lineWidth = 1
    for (let i = 16; i < size; i += 16) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, size)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(size, i)
      ctx.stroke()
    }

    // Functional die blocks (cores, SRAM arrays, interconnect ring)
    const blocks: [number, number, number, number, string][] = [
      [38, 38, 196, 130, 'rgba(245, 186, 115, 0.14)'],
      [278, 38, 196, 130, 'rgba(245, 186, 115, 0.14)'],
      [38, 200, 196, 130, 'rgba(79, 208, 138, 0.12)'],
      [278, 200, 196, 130, 'rgba(79, 208, 138, 0.12)'],
      [38, 362, 436, 112, 'rgba(188, 198, 194, 0.14)'],
    ]
    for (const [x, y, w, h, fill] of blocks) {
      ctx.fillStyle = fill
      ctx.fillRect(x, y, w, h)
      ctx.strokeStyle = 'rgba(245, 186, 115, 0.65)'
      ctx.lineWidth = 2
      ctx.strokeRect(x, y, w, h)

      // Sub-array SRAM stripes inside each block
      ctx.strokeStyle = 'rgba(234, 240, 248, 0.16)'
      ctx.lineWidth = 1
      for (let sy = y + 12; sy < y + h - 6; sy += 10) {
        ctx.beginPath()
        ctx.moveTo(x + 8, sy)
        ctx.lineTo(x + w - 8, sy)
        ctx.stroke()
      }
    }

    // Central copper crossbar bus
    ctx.strokeStyle = '#f5ba73'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(256, 26)
    ctx.lineTo(256, 356)
    ctx.moveTo(26, 184)
    ctx.lineTo(486, 184)
    ctx.stroke()

    // Perimeter gold bond pads
    ctx.fillStyle = '#f8de9c'
    for (let i = 44; i <= size - 44; i += 24) {
      ctx.fillRect(i - 4, 10, 8, 12)
      ctx.fillRect(i - 4, size - 22, 8, 12)
      ctx.fillRect(10, i - 4, 12, 8)
      ctx.fillRect(size - 22, i - 4, 12, 8)
    }

    // Center silkscreen die marking
    ctx.fillStyle = 'rgba(234, 240, 248, 0.9)'
    ctx.font = 'bold 26px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('TW-CE26', 256, 424)
    ctx.fillStyle = 'rgba(245, 186, 115, 0.9)'
    ctx.font = '15px monospace'
    ctx.fillText('REV 2.0 · SILICON ATLAS', 256, 450)

    const tex = new THREE.CanvasTexture(canvas)
    tex.anisotropy = 4
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [die.waferA, die.waferB, die.waferC])
}

function MicrochipMesh({ solderedRatio, die }: { solderedRatio: number; die: ThemeMeta['die'] }) {
  const group = useRef<THREE.Group>(null)
  const pulseA = useRef<THREE.Mesh>(null)
  const pulseB = useRef<THREE.Mesh>(null)
  const dieTex = useDieTexture(die)

  useEffect(() => () => dieTex?.dispose(), [dieTex])

  // 48 gull-wing pins (12 per side)
  const pins = useMemo(() => {
    const list: { pos: [number, number, number]; rot: [number, number, number] }[] = []
    const perSide = 12
    const span = 1.92
    const step = span / (perSide - 1)
    const offset = 1.24
    for (let i = 0; i < perSide; i++) {
      const p = -span / 2 + i * step
      list.push({ pos: [p, -0.05, -offset], rot: [0, 0, 0] })
      list.push({ pos: [offset, -0.05, p], rot: [0, Math.PI / 2, 0] })
      list.push({ pos: [p, -0.05, offset], rot: [0, Math.PI, 0] })
      list.push({ pos: [-offset, -0.05, p], rot: [0, -Math.PI / 2, 0] })
    }
    return list
  }, [])

  const litPins = Math.max(4, Math.round(solderedRatio * pins.length))

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const t = state.clock.elapsedTime
    const targetRotY = state.pointer.x * 0.32 + Math.sin(t * 0.45) * 0.16
    const targetRotX = 0.56 - state.pointer.y * 0.22 + Math.cos(t * 0.35) * 0.05
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, Math.min(1, delta * 3.5))
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, Math.min(1, delta * 3.5))
    g.position.y = 0.16 + Math.sin(t * 1.1) * 0.045

    if (pulseA.current) {
      pulseA.current.position.x = -0.68 + ((t * 0.55) % 1.36)
    }
    if (pulseB.current) {
      pulseB.current.position.z = -0.68 + (((t * 0.55) + 0.68) % 1.36)
    }
  })

  return (
    <group ref={group} rotation={[0.56, -0.35, 0]}>
      {/* PCB interposer base */}
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[2.95, 0.08, 2.95]} />
        <meshStandardMaterial color={die.interposer} roughness={0.62} metalness={0.22} />
      </mesh>
      {/* Copper ground ring around interposer */}
      <mesh position={[0, -0.138, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.38, 1.43, 4]} />
        <meshStandardMaterial color={die.copper} roughness={0.35} metalness={0.85} />
      </mesh>

      {/* Matte epoxy QFP IC package body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.24, 0.24, 2.24]} />
        <meshStandardMaterial color="#111926" roughness={0.55} metalness={0.25} />
      </mesh>

      {/* Beveled copper heat-spreader frame */}
      <mesh position={[0, 0.13, 0]}>
        <boxGeometry args={[1.82, 0.03, 1.82]} />
        <meshStandardMaterial color="#273852" roughness={0.38} metalness={0.7} />
      </mesh>

      {/* Exposed silicon die top */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[1.56, 0.025, 1.56]} />
        <meshStandardMaterial
          map={dieTex ?? undefined}
          color="#ffffff"
          roughness={0.2}
          metalness={0.72}
        />
      </mesh>

      {/* Pin-1 gold orientation marker */}
      <mesh position={[-0.94, 0.125, -0.94]}>
        <cylinderGeometry args={[0.065, 0.065, 0.015, 20]} />
        <meshStandardMaterial color="#f8de9c" emissive="#d98c3b" emissiveIntensity={0.35} roughness={0.25} metalness={0.9} />
      </mesh>

      {/* Travelling signal pulses across the die crossbar */}
      <mesh ref={pulseA} position={[0, 0.17, -0.12]}>
        <boxGeometry args={[0.14, 0.015, 0.035]} />
        <meshStandardMaterial color="#f8de9c" emissive="#f5ba73" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <mesh ref={pulseB} position={[0, 0.17, 0]}>
        <boxGeometry args={[0.035, 0.015, 0.14]} />
        <meshStandardMaterial color="#8ff0b8" emissive="#4fd08a" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>

      {/* 48 perimeter gull-wing pins */}
      {pins.map((pin, idx) => {
        const soldered = idx < litPins
        return (
          <mesh key={idx} position={pin.pos} rotation={pin.rot}>
            <boxGeometry args={[0.06, 0.045, 0.24]} />
            <meshStandardMaterial
              color={soldered ? '#e3ece8' : '#d98c3b'}
              emissive={soldered ? '#4fd08a' : '#8a5320'}
              emissiveIntensity={soldered ? 0.15 : 0.06}
              roughness={soldered ? 0.2 : 0.35}
              metalness={0.92}
            />
          </mesh>
        )
      })}
    </group>
  )
}

function StaticChipFallback({ solderedCount }: { solderedCount: number }) {
  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <svg viewBox="0 0 180 180" className="size-36" role="img" aria-label="Tracewise silicon IC package">
        <title>Tracewise IC package</title>
        <g stroke="var(--copper)" strokeWidth="2.5">
          {[48, 66, 84, 102, 120, 132].map((p) => (
            <g key={p}>
              <line x1={p} y1="18" x2={p} y2="34" />
              <line x1={p} y1="146" x2={p} y2="162" />
              <line x1="18" y1={p} x2="34" y2={p} />
              <line x1="146" y1={p} x2="162" y2={p} />
            </g>
          ))}
        </g>
        <rect x="34" y="34" width="112" height="112" rx="6" fill="var(--chip)" stroke="var(--chip-edge)" strokeWidth="2" />
        <rect x="50" y="50" width="80" height="80" rx="3" fill="var(--mask-raised)" stroke="var(--copper)" strokeWidth="1.5" />
        <circle cx="46" cy="46" r="3.5" fill="var(--gold-hi)" />
        <text x="90" y="88" textAnchor="middle" className="font-mono" fontSize="13" fill="var(--silk)">TW-CE26</text>
        <text x="90" y="106" textAnchor="middle" className="font-mono" fontSize="10" fill="var(--copper-bright)">
          {solderedCount} PADS
        </text>
      </svg>
    </div>
  )
}

class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export default function SiliconDie3D({ solderedRatio, solderedCount, theme }: SiliconDieProps) {
  const [reduced, setReduced] = useState(() => prefersReducedMotion())

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const meta = getThemeMeta(theme)

  if (reduced) {
    return <StaticChipFallback solderedCount={solderedCount} />
  }

  return (
    <CanvasBoundary fallback={<StaticChipFallback solderedCount={solderedCount} />}>
      <div className="relative h-full w-full" aria-label="Interactive 3D silicon chip package">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 3.15, 4.35], fov: 33 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        >
          <ambientLight intensity={meta.scheme === 'dark' ? 0.65 : 0.9} />
          <directionalLight position={[4, 6, 4]} intensity={2.2} color="#fff4df" />
          <pointLight position={[-3.5, 2.5, -2]} intensity={1.35} color={meta.die.accentLight} />
          <pointLight position={[2.5, 1.2, 2.5]} intensity={1.15} color={meta.die.copper} />
          <MicrochipMesh solderedRatio={solderedRatio} die={meta.die} />
        </Canvas>
        <span className="pointer-events-none absolute bottom-2 left-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-silk-dim/80">
          DIE · TW-CE26
        </span>
        <span className="pointer-events-none absolute bottom-2 right-2.5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ok/90">
          <span className="tw-led-live size-1.5 rounded-full bg-ok" />
          CLK 24MHz
        </span>
      </div>
    </CanvasBoundary>
  )
}
