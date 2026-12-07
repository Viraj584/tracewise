import type { StackLayer } from '@/content/stacks.types'

interface StackSignalDiagramProps {
  refCode: string
  name: string
  layers: StackLayer[]
}

/**
 * Hand-authored 45-degree PCB signal-flow schematic showing how a request moves
 * from the client layer through servers, auth, storage, and runtime.
 */
export function StackSignalDiagram({ refCode, name, layers }: StackSignalDiagramProps) {
  const count = Math.max(1, layers.length)
  const nodeW = 166
  const nodeH = 62
  const gapX = 34
  const padX = 24
  const topY = 34
  const totalW = padX * 2 + count * nodeW + Math.max(0, count - 1) * gapX
  const totalH = 132

  return (
    <div className="overflow-x-auto rounded-[6px] border border-line bg-mask-sunken p-3">
      <svg
        role="img"
        viewBox={`0 0 ${totalW} ${totalH}`}
        className="h-auto min-w-[540px] w-full"
        aria-label={`${refCode} ${name} architecture signal flow`}
      >
        <title>{`${refCode} ${name} layer pipeline: ${layers.map((l) => `${l.role} (${l.tech})`).join(' -> ')}`}</title>

        {/* Subtle PCB drill grid */}
        <defs>
          <pattern id={`grid-${refCode}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="0.8" fill="var(--line-strong)" opacity="0.45" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={totalW} height={totalH} fill={`url(#grid-${refCode})`} />

        {/* Power rail label */}
        <text
          x={padX}
          y={18}
          fill="var(--copper)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          letterSpacing="0.08em"
        >
          {`SIGNAL BUS · ${refCode} · ${count} LAYERS`}
        </text>

        {/* 45-degree copper traces connecting adjacent IC packages */}
        {layers.map((layer, idx) => {
          if (idx === layers.length - 1) return null
          const x1 = padX + idx * (nodeW + gapX) + nodeW
          const x2 = x1 + gapX
          const yMid = topY + nodeH / 2
          const stepY = idx % 2 === 0 ? yMid - 8 : yMid + 8
          const d = `M ${x1} ${yMid} L ${x1 + 8} ${yMid} L ${x1 + 14} ${stepY} L ${x2 - 14} ${stepY} L ${x2 - 8} ${yMid} L ${x2} ${yMid}`
          return (
            <g key={`trace-${layer.role}-${idx}`}>
              <path d={d} fill="none" stroke="var(--copper)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
              <circle cx={x1 + 4} cy={yMid} r="2.6" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.4" />
              <circle cx={x2 - 4} cy={yMid} r="2.6" fill="var(--mask-sunken)" stroke="var(--copper-bright)" strokeWidth="1.4" />
            </g>
          )
        })}

        {/* IC Layer Packages */}
        {layers.map((layer, idx) => {
          const x = padX + idx * (nodeW + gapX)
          const techShort = layer.tech.length > 22 ? `${layer.tech.slice(0, 20)}…` : layer.tech
          const roleShort = layer.role.toUpperCase()
          return (
            <g key={`${layer.role}-${idx}`}>
              {/* Top & bottom IC pins */}
              <line x1={x + 28} y1={topY - 5} x2={x + 28} y2={topY} stroke="var(--tin)" strokeWidth="2" />
              <line x1={x + nodeW / 2} y1={topY - 5} x2={x + nodeW / 2} y2={topY} stroke="var(--tin)" strokeWidth="2" />
              <line x1={x + nodeW - 28} y1={topY - 5} x2={x + nodeW - 28} y2={topY} stroke="var(--tin)" strokeWidth="2" />
              <line x1={x + 28} y1={topY + nodeH} x2={x + 28} y2={topY + nodeH + 5} stroke="var(--tin)" strokeWidth="2" />
              <line x1={x + nodeW / 2} y1={topY + nodeH} x2={x + nodeW / 2} y2={topY + nodeH + 5} stroke="var(--tin)" strokeWidth="2" />
              <line x1={x + nodeW - 28} y1={topY + nodeH} x2={x + nodeW - 28} y2={topY + nodeH + 5} stroke="var(--tin)" strokeWidth="2" />

              {/* IC Body */}
              <rect
                x={x}
                y={topY}
                width={nodeW}
                height={nodeH}
                rx="3"
                fill="var(--chip)"
                stroke={idx === 0 ? 'var(--copper)' : 'var(--chip-edge)'}
                strokeWidth={idx === 0 ? '1.6' : '1.2'}
              />

              {/* Pin-1 dot */}
              <circle cx={x + 9} cy={topY + 10} r="2" fill="var(--copper-bright)" />

              {/* Layer index & role */}
              <text
                x={x + 16}
                y={topY + 13}
                fill="var(--copper-bright)"
                fontSize="8.5"
                fontFamily="var(--font-mono)"
                letterSpacing="0.06em"
              >
                {`L${idx + 1} · ${roleShort}`}
              </text>

              {/* Tech name */}
              <text
                x={x + 10}
                y={topY + 35}
                fill="var(--chip-ink)"
                fontSize="11.5"
                fontWeight="600"
                fontFamily="var(--font-body)"
              >
                {techShort}
              </text>

              {/* Footplate indicator */}
              <text
                x={x + 10}
                y={topY + 52}
                fill="var(--silk-dim)"
                fontSize="8.5"
                fontFamily="var(--font-mono)"
              >
                {`${refCode}-U${idx + 1}`}
              </text>
            </g>
          )
        })}

        {/* Footer note */}
        <text
          x={padX}
          y={totalH - 10}
          fill="var(--silk-dim)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          LEFT-TO-RIGHT WRITE BOUNDARY · FOLLOW DATA OWNERSHIP ACROSS EACH HOP
        </text>
      </svg>
    </div>
  )
}
