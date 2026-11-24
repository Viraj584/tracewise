import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { cn } from '@/lib/utils'
import { useVisualFrameContext } from './context'
import { PcbStage } from './pcb'
import type { VisualProps } from './types'
import { useInViewport, useReducedMotionPref } from './useVisualTimeline'

interface QubitState {
  label: string
  gate: string
  /** Polar angle theta (0 = |0> north pole, PI = |1> south pole) */
  theta: number
  /** Azimuthal phase phi on the equator */
  phi: number
  p0: number
  p1: number
  caption: string
}

const QUBIT_STATES: readonly QubitState[] = [
  {
    label: '|0⟩',
    gate: 'INIT',
    theta: 0,
    phi: 0,
    p0: 100,
    p1: 0,
    caption: 'Qubit initializes at north pole |0> (100% probability of 0)',
  },
  {
    label: '|+⟩',
    gate: 'H (Hadamard)',
    theta: Math.PI / 2,
    phi: 0,
    p0: 50,
    p1: 50,
    caption: 'Hadamard gate rotates vector to equator |+>: equal 50/50 superposition',
  },
  {
    label: '|+i⟩',
    gate: 'S (Phase +90°)',
    theta: Math.PI / 2,
    phi: Math.PI / 2,
    p0: 50,
    p1: 50,
    caption: 'Phase gate S rotates azimuth 90 degrees without changing measurement odds',
  },
  {
    label: '|ψ⟩',
    gate: 'Ry(120°)',
    theta: (2 * Math.PI) / 3,
    phi: Math.PI / 3,
    p0: 25,
    p1: 75,
    caption: 'Rotation biases state vector south: 25% |0> vs 75% |1>',
  },
  {
    label: '|1⟩',
    gate: 'MEASURE',
    theta: Math.PI,
    phi: 0,
    p0: 0,
    p1: 100,
    caption: 'Measurement collapses superposition onto basis state |1> (classical bit 1)',
  },
] as const

const STEP_CAPTIONS = QUBIT_STATES.map((s) => s.caption)

interface ThemePalette {
  copper: string
  copperBright: string
  tin: string
  silkDim: string
  lineStrong: string
}

function readThemePalette(): ThemePalette {
  if (typeof window === 'undefined') {
    return {
      copper: 'rgb(212, 137, 58)',
      copperBright: 'rgb(242, 179, 107)',
      tin: 'rgb(183, 192, 188)',
      silkDim: 'rgb(157, 179, 168)',
      lineStrong: 'rgba(232, 238, 247, 0.28)',
    }
  }
  const styles = getComputedStyle(document.documentElement)
  const get = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback
  return {
    copper: get('--copper', 'rgb(212, 137, 58)'),
    copperBright: get('--copper-bright', 'rgb(242, 179, 107)'),
    tin: get('--tin', 'rgb(183, 192, 188)'),
    silkDim: get('--silk-dim', 'rgb(157, 179, 168)'),
    lineStrong: get('--line-strong', 'rgba(232, 238, 247, 0.28)'),
  }
}

function circlePoints(axis: 'xy' | 'xz' | 'yz', segments = 48): [number, number, number][] {
  const pts: [number, number, number][] = []
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2
    const c = Math.cos(a)
    const s = Math.sin(a)
    if (axis === 'xz') pts.push([c, 0, s])
    else if (axis === 'xy') pts.push([c, s, 0])
    else pts.push([0, c, s])
  }
  return pts
}

function BlochScene({
  targetTheta,
  targetPhi,
  palette,
  reducedMotion,
}: {
  targetTheta: number
  targetPhi: number
  palette: ThemePalette
  reducedMotion: boolean
}) {
  const groupRef = useRef<THREE.Group | null>(null)
  const arrowGroupRef = useRef<THREE.Group | null>(null)
  const currentRef = useRef({ theta: targetTheta, phi: targetPhi })

  const equator = useMemo(() => circlePoints('xz'), [])
  const meridianXY = useMemo(() => circlePoints('xy'), [])
  const meridianYZ = useMemo(() => circlePoints('yz'), [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y += dt * 0.18
    }

    const cur = currentRef.current
    if (reducedMotion) {
      cur.theta = targetTheta
      cur.phi = targetPhi
    } else {
      const k = 1 - Math.exp(-7 * dt)
      cur.theta += (targetTheta - cur.theta) * k
      cur.phi += (targetPhi - cur.phi) * k
    }

    if (arrowGroupRef.current) {
      const x = Math.sin(cur.theta) * Math.cos(cur.phi)
      const y = Math.cos(cur.theta)
      const z = Math.sin(cur.theta) * Math.sin(cur.phi)
      const dir = new THREE.Vector3(x, y, z).normalize()
      const up = new THREE.Vector3(0, 1, 0)
      const quat = new THREE.Quaternion()
      if (dir.y < -0.999) {
        quat.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI)
      } else {
        quat.setFromUnitVectors(up, dir)
      }
      arrowGroupRef.current.quaternion.copy(quat)
    }
  })

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 3]} intensity={1.1} />
      <group ref={groupRef} rotation={[0.25, -0.5, 0]}>
        {/* Equator & meridians */}
        <Line points={equator} color={palette.copper} lineWidth={1.5} transparent opacity={0.85} />
        <Line points={meridianXY} color={palette.silkDim} lineWidth={1} transparent opacity={0.35} />
        <Line points={meridianYZ} color={palette.silkDim} lineWidth={1} transparent opacity={0.35} />

        {/* X, Y, Z axes (Y is |0> north to |1> south in Three.js) */}
        <Line points={[[0, -1.25, 0], [0, 1.25, 0]]} color={palette.tin} lineWidth={1.2} />
        <Line points={[[-1.2, 0, 0], [1.2, 0, 0]]} color={palette.silkDim} lineWidth={1} transparent opacity={0.5} />
        <Line points={[[0, 0, -1.2], [0, 0, 1.2]]} color={palette.silkDim} lineWidth={1} transparent opacity={0.5} />

        {/* Pole pads |0> and |1> */}
        <mesh position={[0, 1, 0]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color={palette.tin} />
        </mesh>
        <mesh position={[0, -1, 0]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color={palette.tin} />
        </mesh>

        {/* Rotating Qubit State Vector */}
        <group ref={arrowGroupRef}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.9, 12]} />
            <meshStandardMaterial color={palette.copperBright} emissive={palette.copper} emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0, 0.94, 0]}>
            <coneGeometry args={[0.07, 0.16, 16]} />
            <meshStandardMaterial color={palette.copperBright} emissive={palette.copper} emissiveIntensity={0.45} />
          </mesh>
        </group>

        {/* Origin via */}
        <mesh>
          <sphereGeometry args={[0.045, 14, 14]} />
          <meshStandardMaterial color={palette.copper} />
        </mesh>
      </group>
    </>
  )
}

class WebglBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  componentDidCatch(_err: Error, _info: ErrorInfo) {
    // Graceful fallback to 2D Bloch projection when WebGL is unavailable
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function FallbackBlochSvg({ current }: { current: QubitState }) {
  const vx = 180 + Math.sin(current.theta) * Math.cos(current.phi) * 86
  const vy = 176 - Math.cos(current.theta) * 86
  return (
    <PcbStage title="Qubit Bloch sphere 2D projection" designator="U55">
      <circle cx={180} cy={176} r={88} fill="var(--mask-sunken)" stroke="var(--line-strong)" strokeWidth="1.5" />
      <ellipse cx={180} cy={176} rx={88} ry={26} fill="none" stroke="var(--copper)" strokeWidth="1.4" strokeDasharray="4 3" />
      <line x1={180} y1={72} x2={180} y2={280} stroke="var(--tin)" strokeWidth="1.3" />
      <line x1={180} y1={176} x2={vx} y2={vy} stroke="var(--copper-bright)" strokeWidth="3" />
      <circle cx={vx} cy={vy} r={6} fill="var(--copper-bright)" />
      <text x={180} y={64} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="11">|0⟩</text>
      <text x={180} y={298} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="11">|1⟩</text>
    </PcbStage>
  )
}

export default function Qubit({ playing, compact, className }: VisualProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const frame = useVisualFrameContext()
  const reducedMotion = useReducedMotionPref()
  const inViewport = useInViewport(containerRef)

  const [stepIdx, setStepIdx] = useState<number>(() =>
    reducedMotion ? QUBIT_STATES.length - 1 : 0,
  )
  const [palette, setPalette] = useState<ThemePalette>(() => readThemePalette())

  const effectiveCompact = compact ?? frame?.frameCompact ?? false
  const requestedPlaying = playing ?? frame?.framePlaying ?? true
  const shouldRun = requestedPlaying && inViewport && !reducedMotion

  // Keep Three.js material colors synchronized if user toggles dark/light theme
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return
    const obs = new MutationObserver(() => setPalette(readThemePalette()))
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => obs.disconnect()
  }, [])

  // Auto-advance step loop when playing
  useEffect(() => {
    if (!shouldRun) return
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % QUBIT_STATES.length)
    }, 1850)
    return () => window.clearInterval(id)
  }, [shouldRun])

  const goToStep = useCallback(
    (index: number) => {
      const clamped = ((index % QUBIT_STATES.length) + QUBIT_STATES.length) % QUBIT_STATES.length
      frame?.setFramePlaying(false)
      setStepIdx(clamped)
    },
    [frame],
  )

  const nextStep = useCallback(() => goToStep(stepIdx + 1), [goToStep, stepIdx])
  const prevStep = useCallback(() => goToStep(stepIdx - 1), [goToStep, stepIdx])
  const restart = useCallback(() => {
    setStepIdx(0)
    if (!reducedMotion) frame?.setFramePlaying(true)
  }, [frame, reducedMotion])

  const current = QUBIT_STATES[stepIdx] ?? QUBIT_STATES[0]
  const caption = `${stepIdx + 1}/${QUBIT_STATES.length} — ${current.caption}`

  const syncController = frame?.syncController
  useEffect(() => {
    if (!syncController) return
    syncController({
      stepCount: QUBIT_STATES.length,
      currentStep: stepIdx,
      caption,
      steps: STEP_CAPTIONS,
      nextStep,
      prevStep,
      restart,
      goToStep,
    })
  }, [syncController, stepIdx, caption, nextStep, prevStep, restart, goToStep])

  useEffect(() => {
    return () => {
      syncController?.(null)
    }
  }, [syncController])

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full select-none overflow-hidden bg-mask',
        !frame && 'rounded-[6px] border border-line-strong',
        className,
      )}
    >
      <figure
        aria-label={`Interactive 3D Bloch sphere showing qubit state ${current.label} after ${current.gate}`}
        className="relative m-0 aspect-[4/3] w-full bg-mask"
      >
        {/* 3D R3F Canvas (left 65% area) */}
        <div className="absolute inset-0 pr-[32%]">
          <WebglBoundary fallback={<FallbackBlochSvg current={current} />}>
            <Canvas
              camera={{ position: [0, 0.65, 3.25], fov: 38 }}
              dpr={[1, 2]}
              gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
            >
              <BlochScene
                targetTheta={current.theta}
                targetPhi={current.phi}
                palette={palette}
                reducedMotion={reducedMotion}
              />
            </Canvas>
          </WebglBoundary>
        </div>

        {/* Silkscreen pole & board overlays */}
        <span className="pointer-events-none absolute left-3 top-2.5 font-mono text-[10px] text-silk-dim">
          U55 BLOCH 3D
        </span>
        <span className="pointer-events-none absolute left-[32%] top-3 -translate-x-1/2 font-mono text-[11px] font-semibold text-tin">
          |0⟩
        </span>
        <span className="pointer-events-none absolute bottom-3 left-[32%] -translate-x-1/2 font-mono text-[11px] font-semibold text-tin">
          |1⟩
        </span>

        {/* Right Telemetry Panel: Gate & Measurement Probabilities */}
        <div className="pointer-events-none absolute inset-y-3 right-3 flex w-[34%] flex-col justify-between rounded-[4px] border border-line-strong bg-mask-raised/95 p-2.5 font-mono">
          <div>
            <div className="text-[9px] text-copper">GATE</div>
            <div className={cn('font-semibold text-silk', effectiveCompact ? 'text-[10px]' : 'text-xs')}>
              {current.gate}
            </div>
            <div className={cn('mt-1 font-bold text-copper-bright', effectiveCompact ? 'text-sm' : 'text-lg')}>
              {current.label}
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-[9px] text-silk-dim">
                <span>P(|0⟩)</span>
                <span className="text-silk">{current.p0}%</span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-mask-sunken">
                <div
                  className="h-full bg-tin transition-[width] duration-300"
                  style={{ width: `${current.p0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[9px] text-silk-dim">
                <span>P(|1⟩)</span>
                <span className="text-copper-bright">{current.p1}%</span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-mask-sunken">
                <div
                  className="h-full bg-copper-bright transition-[width] duration-300"
                  style={{ width: `${current.p1}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </figure>

      {!frame && (
        <div
          className={cn(
            'border-t border-line bg-mask-raised px-3 py-1.5 font-body text-silk-dim',
            effectiveCompact ? 'text-[11px]' : 'text-xs',
          )}
        >
          {caption}
        </div>
      )}
    </div>
  )
}
