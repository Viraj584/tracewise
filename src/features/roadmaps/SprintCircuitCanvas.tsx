import { useId } from 'react'
import { cn } from '@/lib/utils'

export interface SprintPhaseDatum {
  index: number
  code: string
  label: string
  weeks: string
  completed: number
  total: number
  active: boolean
}

/**
 * Borderless PCB copper-bus diagram for the 16-week sprint roadmap.
 * Uses 45-degree routed copper traces, soldered tin vias, and CSS design tokens only.
 */
export function SprintCircuitCanvas({
  phases,
  activeWeek,
  totalWeeks = 16,
  title = '16-week C++, DSA, and Rust sprint circuit bus',
  busCode = 'BUS // 16-WEEK SIGNAL ROUTE',
  onSelectPhase,
}: {
  phases: SprintPhaseDatum[]
  activeWeek: number
  totalWeeks?: number
  title?: string
  busCode?: string
  onSelectPhase?: (phaseIndex: number) => void
}) {
  const uid = useId()
  const titleId = `${uid}-title`
  const descId = `${uid}-desc`
  const count = Math.max(1, phases.length)
  const totalDone = phases.reduce((acc, p) => acc + p.completed, 0)
  const totalSkills = phases.reduce((acc, p) => acc + p.total, 0)

  // Node X centers across a 960x132 board schematic coordinate system
  const width = 960
  const height = 132
  const padX = 112
  const stepX = count > 1 ? (width - padX * 2) / (count - 1) : 0
  const centers = phases.map((_, i) => Math.round(padX + i * stepX))

  return (
    <div className="w-full py-2">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 text-xs">
        <span className="font-mono uppercase tracking-[0.12em] text-silk-dim">
          {busCode} · WEEK <span className="tnum text-copper-bright">{String(activeWeek).padStart(2, '0')}</span> OF {totalWeeks}
        </span>
        <span className="tnum font-mono text-silk-dim">
          {totalDone} / {totalSkills} pads soldered
        </span>
      </div>

      {/* Desktop 45-degree routed copper bus SVG */}
      <div className="hidden overflow-x-auto md:block">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[680px]"
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
        >
          <title id={titleId}>{title}</title>
          <desc id={descId}>
            Four sequential study phases connected by 45-degree copper traces. Active week is week {activeWeek} of {totalWeeks}, with {totalDone} of {totalSkills} skills completed.
          </desc>

          {/* Background litho datum hairline */}
          <line x1="24" y1="66" x2={width - 24} y2="66" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 5" />

          {/* Power-in connector stub (J1) */}
          <path d={`M 24 66 H ${centers[0] - 58}`} fill="none" stroke="var(--copper)" strokeWidth="2.5" opacity="0.85" />
          <circle cx="24" cy="66" r="5" fill="var(--mask)" stroke="var(--copper-bright)" strokeWidth="2" />
          <text x="24" y="46" fill="var(--silk-dim)" fontFamily="var(--font-mono)" fontSize="10" letterSpacing="1.2">
            J1 START
          </text>

          {/* 45-degree chamfered copper traces between phase pads */}
          {phases.slice(0, -1).map((phase, i) => {
            const x1 = centers[i] + 54
            const x2 = centers[i + 1] - 54
            const mid = Math.round((x1 + x2) / 2)
            const jog = i % 2 === 0 ? -14 : 14
            const d = `M ${x1} 66 H ${mid - 16} L ${mid - 2} ${66 + jog} H ${mid + 12} L ${mid + 26} 66 H ${x2}`
            const completedPhase = phase.total > 0 && phase.completed >= phase.total
            const energized = phase.active || completedPhase
            return (
              <g key={`trace-${phase.code}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={completedPhase ? 'var(--tin)' : energized ? 'var(--copper-bright)' : 'var(--copper)'}
                  strokeWidth={energized ? 2.5 : 1.8}
                  opacity={energized ? 0.95 : 0.4}
                  strokeLinejoin="round"
                />
                {phase.active && (
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--copper-bright)"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    className="motion-safe:tw-pulse motion-reduce:hidden"
                  />
                )}
              </g>
            )
          })}

          {/* Output termination pad */}
          <path
            d={`M ${centers[centers.length - 1] + 54} 66 H ${width - 24}`}
            fill="none"
            stroke="var(--copper)"
            strokeWidth="2"
            opacity="0.55"
          />
          <circle cx={width - 24} cy="66" r="4.5" fill="var(--mask)" stroke="var(--copper)" strokeWidth="1.8" />

          {/* Phase IC footprints & soldered progress vias */}
          {phases.map((phase, i) => {
            const cx = centers[i]
            const pct = phase.total > 0 ? phase.completed / phase.total : 0
            const done = phase.total > 0 && phase.completed >= phase.total
            const viaCount = Math.min(6, Math.max(3, phase.total))
            const filledVias = Math.round(pct * viaCount)
            return (
              <g key={phase.code} transform={`translate(${cx}, 66)`}>
                {/* IC footprint outline (3px radius per BRIEF.md) */}
                <rect
                  x="-54"
                  y="-30"
                  width="108"
                  height="60"
                  rx="3"
                  fill="var(--mask-raised)"
                  stroke={phase.active ? 'var(--copper-bright)' : done ? 'var(--tin)' : 'var(--line-strong, var(--line))'}
                  strokeWidth={phase.active ? 2 : 1.2}
                />
                {/* Top ref designator */}
                <text
                  x="-44"
                  y="-11"
                  fill={phase.active ? 'var(--copper-bright)' : 'var(--silk-dim)'}
                  fontFamily="var(--font-mono)"
                  fontSize="10"
                  letterSpacing="1"
                >
                  {phase.code} · {phase.weeks}
                </text>
                {/* Completion fraction */}
                <text
                  x="-44"
                  y="7"
                  fill="var(--silk)"
                  fontFamily="var(--font-mono)"
                  fontSize="13"
                  fontWeight="600"
                >
                  {phase.completed}/{phase.total} skills
                </text>
                {/* Soldered progress vias along bottom edge */}
                {Array.from({ length: viaCount }).map((_, vi) => {
                  const vx = -40 + vi * 15
                  const soldered = vi < filledVias
                  return (
                    <circle
                      key={vi}
                      cx={vx}
                      cy="20"
                      r="3.2"
                      fill={soldered ? 'var(--tin)' : 'var(--mask)'}
                      stroke={soldered ? 'var(--tin)' : 'var(--copper)'}
                      strokeWidth="1.3"
                    />
                  )
                })}
              </g>
            )
          })}
        </svg>
      </div>

      {/* Accessible interactive phase selector strip (works on both desktop & mobile) */}
      <div className="mt-2 grid grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {phases.map((phase) => {
          const done = phase.total > 0 && phase.completed >= phase.total
          return (
            <button
              key={phase.code}
              type="button"
              onClick={() => onSelectPhase?.(phase.index)}
              aria-pressed={phase.active}
              className={cn(
                'group flex min-h-11 flex-col items-start justify-between gap-1 px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-copper',
                phase.active ? 'bg-mask-raised/70' : 'hover:bg-mask-raised/40',
              )}
            >
              <span className="flex w-full items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.1em]">
                <span className={cn(phase.active ? 'text-copper-bright' : done ? 'text-tin' : 'text-silk-dim')}>
                  {phase.code} · {phase.weeks}
                </span>
                <span className="tnum text-silk-dim">
                  {phase.completed}/{phase.total}
                </span>
              </span>
              <span className={cn('text-sm font-medium leading-snug', phase.active ? 'text-silk' : 'text-silk-dim group-hover:text-silk')}>
                {phase.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
