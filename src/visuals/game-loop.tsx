import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  '60 Hz tick starts: budget is 16.6 ms per frame',
  '1. Input polls keyboard and gamepad events into state',
  '2. Update(dt) integrates velocity and resolves physics collisions',
  '3. Render draws scene geometry into the off-screen Back Buffer',
  '4. VSync Swap flips Back -> Front buffer cleanly with zero tearing',
] as const

export default function GameLoop({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.gl-hi-in, .gl-hi-up, .gl-hi-rn, .gl-hi-sw, .gl-swap-ok', { opacity: 0 })
      tl.set('.gl-sprite', { x: 0 })

      step(0, (t) => {
        t.to('.gl-budget', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        t.to('.gl-hi-in', { opacity: 1, duration: 0.25 })
        pulseTrace(t, '.gl-p1', '<0.05', 0.45)
      })

      step(2, (t) => {
        t.to('.gl-hi-up', { opacity: 1, duration: 0.25 })
        t.to('.gl-sprite', { x: 38, duration: 0.45, ease: 'power2.out' }, '<')
        pulseTrace(t, '.gl-p2', '<0.1', 0.45)
      })

      step(3, (t) => {
        t.to('.gl-hi-rn', { opacity: 1, duration: 0.25 })
        pulseTrace(t, '.gl-p3', '<0.05', 0.45)
      })

      step(4, (t) => {
        t.to('.gl-hi-sw, .gl-swap-ok', { opacity: 1, duration: 0.3 })
        pulseTrace(t, '.gl-p4', '<0.05', 0.5)
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Fixed-timestep 60 Hz game loop cycling Input, Update, Render, and VSync buffer swap"
      designator="U52"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Closed loop traces */}
      <Trace d="M 164 78 L 316 78" pulseClassName="gl-p1" width={2.4} />
      <Trace d={trace45(382, 112, 382, 232)} pulseClassName="gl-p2" width={2.4} />
      <Trace d="M 316 266 L 164 266" pulseClassName="gl-p3" width={2.4} />
      <Trace d={trace45(98, 232, 98, 112)} pulseClassName="gl-p4" width={2.4} />

      {/* 4 Loop Stages */}
      <IcBox x={32} y={44} w={132} h={68} designator="01" label="Poll Input" sublabel="keys + axis" />
      <rect className="gl-hi-in" x={32} y={44} width={132} height={68} rx="3" fill="none" stroke="var(--copper-bright)" strokeWidth="2.2" />

      <IcBox x={316} y={44} w={132} h={68} designator="02" label="Update(dt)" sublabel="x += vx * dt" />
      <rect className="gl-hi-up" x={316} y={44} width={132} height={68} rx="3" fill="none" stroke="var(--copper-bright)" strokeWidth="2.2" />

      <IcBox x={316} y={232} w={132} h={68} designator="03" label="Render" sublabel="back buffer" />
      <rect className="gl-hi-rn" x={316} y={232} width={132} height={68} rx="3" fill="none" stroke="var(--copper-bright)" strokeWidth="2.2" />

      <IcBox x={32} y={232} w={132} h={68} designator="04" label="VSync Swap" sublabel="front <-> back" />
      <rect className="gl-hi-sw" x={32} y={232} width={132} height={68} rx="3" fill="none" stroke="var(--tin)" strokeWidth="2.2" />

      {/* Center Mini Physics Viewport + 16.6ms Budget */}
      <g className="gl-budget">
        <IcBox x={160} y={128} w={160} h={88} designator="FRAME 16.6ms" sunken accent />
        <line x1={174} y1={188} x2={306} y2={188} stroke="var(--line-strong)" strokeWidth="1.2" />
        <g className="gl-sprite">
          <rect x={196} y={168} width={20} height={20} rx="2" fill="var(--copper-bright)" />
        </g>
        <text x={240} y={206} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          60 FPS fixed dt
        </text>
      </g>

      <g className="gl-swap-ok">
        <text x={240} y={326} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
          VSync flipped — tear-free frame on screen
        </text>
      </g>

      <Via cx={164} cy={78} r={3.5} active />
      <Via cx={316} cy={78} r={3.5} active />
      <Via cx={316} cy={266} r={3.5} active />
      <Via cx={164} cy={266} r={3.5} soldered />
    </PcbStage>
  )
}
