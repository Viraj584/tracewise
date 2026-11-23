import { useRef } from 'react'
import { IcBox, PcbStage, Trace, Via, pulseTrace, trace45 } from './pcb'
import type { VisualProps } from './types'
import { useVisualTimeline } from './useVisualTimeline'

const STEPS = [
  'Nine permission bits group into Owner, Group, and Other',
  'Owner bits 111 sum 4+2+1 = 7 (rwx: full access)',
  'Group bits 101 sum 4+0+1 = 5 (r-x: read and execute)',
  'Other bits 100 sum 4+0+0 = 4 (r--: read only)',
  'Combined octal mode becomes chmod 754 app.sh',
  'Other user attempts write: bit is 0, kernel raises EACCES',
] as const

const BITS = [
  { group: 'owner', label: 'r', weight: 4, val: 1 },
  { group: 'owner', label: 'w', weight: 2, val: 1 },
  { group: 'owner', label: 'x', weight: 1, val: 1 },
  { group: 'group', label: 'r', weight: 4, val: 1 },
  { group: 'group', label: 'w', weight: 2, val: 0 },
  { group: 'group', label: 'x', weight: 1, val: 1 },
  { group: 'other', label: 'r', weight: 4, val: 1 },
  { group: 'other', label: 'w', weight: 2, val: 0 },
  { group: 'other', label: 'x', weight: 1, val: 0 },
] as const

export default function PermissionsBits({ playing, compact, className }: VisualProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)

  const state = useVisualTimeline({
    scopeRef: svgRef,
    steps: STEPS,
    playing,
    compact,
    build: (tl, { step }) => {
      tl.set('.pb-g-owner, .pb-g-group, .pb-g-other, .pb-octal, .pb-deny', { opacity: 0 })

      step(0, (t) => {
        t.to('.pb-row', { opacity: 1, duration: 0.3 })
      })

      step(1, (t) => {
        pulseTrace(t, '.pb-p-o', 0, 0.4)
        t.to('.pb-g-owner', { opacity: 1, duration: 0.35 }, '<0.15')
      })

      step(2, (t) => {
        pulseTrace(t, '.pb-p-g', 0, 0.4)
        t.to('.pb-g-group', { opacity: 1, duration: 0.35 }, '<0.15')
      })

      step(3, (t) => {
        pulseTrace(t, '.pb-p-t', 0, 0.4)
        t.to('.pb-g-other', { opacity: 1, duration: 0.35 }, '<0.15')
      })

      step(4, (t) => {
        t.to('.pb-octal', { opacity: 1, duration: 0.35 })
      })

      step(5, (t) => {
        pulseTrace(t, '.pb-p-chk', 0, 0.45)
        t.to('.pb-deny', { opacity: 1, duration: 0.3 }, '<0.2')
      }, 1.1)
    },
  })

  return (
    <PcbStage
      title="Unix 9-bit rwx file permissions decoded into octal mode 754 with kernel access check"
      designator="U15"
      svgRef={svgRef}
      caption={state.caption}
      showStandaloneCaption={!state.inFrame}
      compact={state.compact}
      className={className}
    >
      {/* 9-bit register row */}
      <g className="pb-row">
        <text x={96} y={48} textAnchor="middle" fill="var(--copper-bright)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          OWNER (u)
        </text>
        <text x={240} y={48} textAnchor="middle" fill="var(--copper)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          GROUP (g)
        </text>
        <text x={384} y={48} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
          OTHER (o)
        </text>

        {BITS.map((b, idx) => {
          const groupIdx = Math.floor(idx / 3)
          const inGroup = idx % 3
          const x = 36 + groupIdx * 144 + inGroup * 40
          return (
            <g key={`${b.group}-${b.label}`}>
              <rect
                x={x}
                y={58}
                width={34}
                height={54}
                rx="3"
                fill="var(--mask-sunken)"
                stroke={b.val ? 'var(--copper)' : 'var(--line-strong)'}
                strokeWidth={b.val ? 1.5 : 1}
              />
              <text
                x={x + 17}
                y={74}
                textAnchor="middle"
                fill="var(--silk-dim)"
                fontFamily="var(--font-mono)"
                fontSize="9"
              >
                {b.label}({b.weight})
              </text>
              <text
                x={x + 17}
                y={101}
                textAnchor="middle"
                fill={b.val ? 'var(--copper-bright)' : 'var(--silk-dim)'}
                fontFamily="var(--font-mono)"
                fontSize="16"
                fontWeight="700"
              >
                {b.val}
              </text>
            </g>
          )
        })}
      </g>

      {/* Traces down to octal adders */}
      <Trace d="M 96 112 L 96 156" pulseClassName="pb-p-o" />
      <Trace d="M 240 112 L 240 156" pulseClassName="pb-p-g" />
      <Trace d="M 384 112 L 384 156" pulseClassName="pb-p-t" />
      <Trace d={trace45(381, 112, 344, 276, 'vh')} pulseClassName="pb-p-chk" dashed />

      {/* Octal decode cards */}
      <g className="pb-g-owner">
        <IcBox x={36} y={156} w={120} h={64} label="7  (rwx)" sublabel="4 + 2 + 1" accent />
      </g>
      <g className="pb-g-group">
        <IcBox x={180} y={156} w={120} h={64} label="5  (r-x)" sublabel="4 + 0 + 1" accent />
      </g>
      <g className="pb-g-other">
        <IcBox x={324} y={156} w={120} h={64} label="4  (r--)" sublabel="4 + 0 + 0" />
      </g>

      {/* Combined chmod bar */}
      <g className="pb-octal">
        <IcBox x={36} y={252} w={218} h={66} designator="MODE" sunken accent />
        <text x={145} y={292} textAnchor="middle" fill="var(--tin)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="700">
          chmod 754 app.sh
        </text>
        <text x={145} y={309} textAnchor="middle" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="9">
          -rwxr-xr--
        </text>
      </g>

      {/* Kernel write check -> EACCES */}
      <g className="pb-deny">
        <IcBox x={274} y={252} w={170} h={66} designator="GATE CHECK" sunken />
        <circle cx={292} cy={292} r="4.5" fill="var(--led)" />
        <text x={304} y={290} fill="var(--led)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          EACCES (denied)
        </text>
        <text x={304} y={305} fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="8.5">
          other: write bit = 0
        </text>
      </g>

      <Via cx={96} cy={156} r={3.5} active />
      <Via cx={240} cy={156} r={3.5} active />
      <Via cx={384} cy={156} r={3.5} />
    </PcbStage>
  )
}
