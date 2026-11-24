import { useMemo } from 'react'
import type { Roadmap } from '@/content/schema'
import { layoutRoadmap } from './roadmap-layout'

/** Progress as a row of pads that get soldered, matching the home board. */
export function PinMeter({ ratio, label, pins = 8 }: { ratio: number; label: string; pins?: number }) {
  const filled = Math.round(ratio * pins)
  const pct = Math.round(ratio * 100)
  return (
    <span className="flex shrink-0 items-center gap-2" role="img" aria-label={`${label}: ${pct}% complete`}>
      <span className="flex gap-[3px]" aria-hidden>
        {Array.from({ length: pins }, (_, i) => (
          <span key={i} className={i < filled ? 'h-2.5 w-[5px] rounded-[1px] bg-tin' : 'h-2.5 w-[5px] rounded-[1px] border border-copper/60'} />
        ))}
      </span>
      <span className="w-8 text-right font-mono text-[12px] text-silk-dim" aria-hidden>
        {pct}%
      </span>
    </span>
  )
}

/** A thumbnail of a roadmap's actual graph: nodes as pads, prerequisites as traces. */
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
      <g stroke="var(--copper)" strokeOpacity="0.75" strokeWidth="1.1" fill="none">
        {roadmap.nodes.flatMap((n) =>
          n.dependsOn
            .filter((d) => g.pos.has(d))
            .map((d) => {
              const a = centre(d)
              const b = centre(n.id)
              const mx = (a.x + b.x) / 2
              return <path key={`${d}-${n.id}`} d={`M${a.x} ${a.y} H${mx} V${b.y} H${b.x}`} strokeDasharray={n.optional ? '2 2' : undefined} />
            }),
        )}
      </g>
      {roadmap.nodes.map((n) => {
        const c = centre(n.id)
        const d = done(n.id)
        return <rect key={n.id} x={c.x - 3} y={c.y - 2} width="6" height="4" rx="1" fill={d ? 'var(--tin)' : 'var(--mask-sunken)'} stroke={d ? 'none' : 'var(--copper)'} strokeWidth="0.9" />
      })}
    </svg>
  )
}
