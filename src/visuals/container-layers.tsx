import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Base OS, runtime, dependencies, and app stack as read-only image layers',
  'Container C1 mounts all layers plus a thin writable top layer',
  'Container C2 shares the exact same read-only layers on disk',
  'C1 edits app.conf: Copy-on-Write clones the file into C1 writable layer',
  'Base image and C2 remain completely unaffected and immutable',
] as const

export default function ContainerLayers({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.cl-c1, .cl-c2, .cl-cow, .cl-immut', { opacity: 0 })

      step(0, (t) => {
        t.to('.cl-ro', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        t.to('.cl-c1', { opacity: 1, duration: 0.35 })
        pulseTrace(t, '.cl-p-c1', '<0.08', 0.45)
      })

      step(2, (t) => {
        t.to('.cl-c2', { opacity: 1, duration: 0.35 })
        pulseTrace(t, '.cl-p-c2', '<0.08', 0.45)
      })

      step(3, (t) => {
        pulseTrace(t, '.cl-p-cow', 0, 0.5)
        t.to('.cl-cow', { opacity: 1, duration: 0.35 }, '<0.2')
      })

      step(4, (t) => {
        t.to('.cl-immut', { opacity: 1, duration: 0.35 })
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="OCI container UnionFS image layers shared read-only with copy-on-write container overlays"
      designator="U37"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* Shared container mount traces */}
      <Trace d={trace45(132, 92, 166, 152, 'vh')} pulseClassName="cl-p-c1" />
      <Trace d={trace45(348, 92, 314, 152, 'vh')} pulseClassName="cl-p-c2" />
      <Trace d={trace45(112, 168, 92, 92, 'vh')} pulseClassName="cl-p-cow" dashed />

      {/* Writable container layers on top */}
      <g className="cl-c1">
        <IcBox x={36} y={36} w={184} h={56} designator="R/W LAYER" label="Container C1" sublabel="thin overlay" accent />
      </g>
      <g className="cl-c2">
        <IcBox x={260} y={36} w={184} h={56} designator="R/W LAYER" label="Container C2" sublabel="thin overlay" accent />
      </g>

      {/* Copy-on-Write badge */}
      <g className="cl-cow">
        <rect x={44} y={102} width={128} height={24} rx="2" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.2" />
        <text x={108} y={118} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="8.5" fontWeight="700">
          CoW: app.conf&apos;
        </text>
      </g>

      {/* Read-only image stack */}
      <g className="cl-ro">
        <IcBox x={64} y={142} w={352} h={172} designator="SHARED READ-ONLY IMAGE (OverlayFS)" sunken />
        {[
          { y: 164, label: 'Layer 4: app code + app.conf', tag: '4 MB' },
          { y: 200, label: 'Layer 3: npm dependencies', tag: '42 MB' },
          { y: 236, label: 'Layer 2: node:22 runtime', tag: '58 MB' },
          { y: 272, label: 'Layer 1: alpine base OS', tag: '7 MB' },
        ].map((l, i) => (
          <g key={l.label}>
            <rect
              x={78}
              y={l.y}
              width={324}
              height={28}
              rx="2"
              fill="var(--mask-raised)"
              stroke={i === 0 ? 'var(--copper)' : 'var(--line-strong)'}
              strokeWidth="1.1"
            />
            <text x={92} y={l.y + 18} fill="var(--silk)" fontFamily="var(--font-mono)" fontSize="9.5">
              {l.label}
            </text>
            <text x={390} y={l.y + 18} textAnchor="end" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
              {l.tag} (RO)
            </text>
          </g>
        ))}
      </g>

      {/* Immutability confirmation */}
      <g className="cl-immut">
        <text x={240} y={334} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          111 MB shared once on disk — C2 untouched
        </text>
      </g>

      <Via cx={166} cy={142} r={3.5} active />
      <Via cx={314} cy={142} r={3.5} active />
    </PcbStage>
  )
}
