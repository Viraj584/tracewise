import { useMemo } from 'react'
import type { Roadmap } from '@/content/schema'
import { layoutRoadmap } from './roadmap-layout'

/** Progress as a row of sleek hairline signal ticks with tabular percentage readout. */
export function PinMeter({ ratio, label, pins = 8 }: { ratio: number; label: string; pins?: number }) {
  const filled = Math.round(ratio * pins)
  const pct = Math.round(ratio * 100)
  return (
    <span className="flex shrink-0 items-center gap-2.5" role="img" aria-label={`${label}: ${pct}% complete`}>
      <span className="flex items-center gap-[3px]" aria-hidden>
        {Array.from({ length: pins }, (_, i) => (
          <span key={i} className={i < filled ? 'h-3 w-[3px] bg-ok' : 'h-3 w-[3px] bg-line'} />
        ))}
      </span>
      <span
        className={
          pct === 100
            ? 'tnum w-9 text-right font-mono text-[12px] font-medium text-ok'
            : pct > 0
              ? 'tnum w-9 text-right font-mono text-[12px] text-copper'
              : 'tnum w-9 text-right font-mono text-[12px] text-silk-dim'
        }
        aria-hidden
      >
        {pct}%
      </span>
    </span>
  )
}

/** A thumbnail of a roadmap's actual graph: warm SW-140 copper traces with Antwarp Blue & emerald completed nodes. */
export function MiniRoute({ roadmap, done }: { roadmap: Roadmap; done: (nodeId: string) => boolean }) {
  const g = useMemo(() => layoutRoadmap(roadmap, 'horizontal'), [roadmap])
  const W = 280
  const H = 76
  const sx = W / g.width
  const sy = H / g.height
  const centre = (id: string) => {
    const p = g.pos.get(id)!
    return { x: (p.x + 107) * sx, y: (p.y + 28) * sy }
  }
  return (
    <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className="h-20 w-full" aria-hidden preserveAspectRatio="xMidYMid meet">
      <g fill="none">
        {roadmap.nodes.flatMap((n) =>
          n.dependsOn
            .filter((d) => g.pos.has(d))
            .map((d) => {
              const a = centre(d)
              const b = centre(n.id)
              const mx = (a.x + b.x) / 2
              const lit = done(d) && done(n.id)
              return (
                <path
                  key={`${d}-${n.id}`}
                  d={`M${a.x} ${a.y} H${mx} V${b.y} H${b.x}`}
                  stroke={lit ? 'var(--copper-bright)' : 'var(--copper)'}
                  strokeWidth={lit ? 1.35 : 1.05}
                  strokeOpacity={lit ? 0.95 : 0.58}
                  strokeDasharray={n.optional ? '2 2' : undefined}
                />
              )
            }),
        )}
      </g>
      {roadmap.nodes.map((n) => {
        const c = centre(n.id)
        const d = done(n.id)
        return (
          <rect
            key={n.id}
            x={c.x - 3}
            y={c.y - 2}
            width="6"
            height="4"
            rx="0.75"
            fill={d ? 'var(--ok)' : 'var(--mask)'}
            stroke={d ? 'var(--signal)' : 'var(--copper)'}
            strokeWidth="0.95"
            strokeOpacity={d ? 0.95 : 0.78}
          />
        )
      })}
    </svg>
  )
}
