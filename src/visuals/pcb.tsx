import { useId, type ReactNode, type RefObject } from 'react'
import { cn } from '@/lib/utils'

/**
 * Generates an SVG path string connecting (x1, y1) to (x2, y2) with crisp 45° bends.
 * Mode 'hv' goes horizontal -> 45° -> vertical; 'vh' goes vertical -> 45° -> horizontal;
 * 'hvh' creates a centered dogleg with 45° chamfers.
 */
export function trace45(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  mode: 'hv' | 'vh' | 'hvh' | 'vhv' = 'hv',
  chamfer = 10,
): string {
  const dx = x2 - x1
  const dy = y2 - y1
  const adx = Math.abs(dx)
  const ady = Math.abs(dy)
  if (adx < 0.5 || ady < 0.5) {
    return `M ${x1} ${y1} L ${x2} ${y2}`
  }
  const sx = Math.sign(dx)
  const sy = Math.sign(dy)
  const c = Math.min(chamfer, adx * 0.45, ady * 0.45)

  if (mode === 'hv') {
    return `M ${x1} ${y1} L ${x2 - sx * c} ${y1} L ${x2} ${y1 + sy * c} L ${x2} ${y2}`
  }
  if (mode === 'vh') {
    return `M ${x1} ${y1} L ${x1} ${y2 - sy * c} L ${x1 + sx * c} ${y2} L ${x2} ${y2}`
  }
  if (mode === 'hvh') {
    const mx = (x1 + x2) / 2
    const c2 = Math.min(chamfer, Math.abs(mx - x1) * 0.6, ady * 0.45)
    return `M ${x1} ${y1} L ${mx - sx * c2} ${y1} L ${mx} ${y1 + sy * c2} L ${mx} ${y2 - sy * c2} L ${mx + sx * c2} ${y2} L ${x2} ${y2}`
  }
  const my = (y1 + y2) / 2
  const c2 = Math.min(chamfer, Math.abs(my - y1) * 0.6, adx * 0.45)
  return `M ${x1} ${y1} L ${x1} ${my - sy * c2} L ${x1 + sx * c2} ${my} L ${x2 - sx * c2} ${my} L ${x2} ${my + sy * c2} L ${x2} ${y2}`
}

export interface PcbStageProps {
  title: string
  designator?: string
  svgRef?: RefObject<SVGSVGElement | null>
  caption?: string
  showStandaloneCaption?: boolean
  compact?: boolean
  className?: string
  children: ReactNode
}

/**
 * Standard 4:3 PCB instrument stage (480x360 coordinate space).
 * Renders soldermask backdrop, subtle via-pitch grid pattern, corner mounting pads,
 * and an accessible <title> with role="img".
 */
export function PcbStage({
  title,
  designator,
  svgRef,
  caption,
  showStandaloneCaption = false,
  compact = false,
  className,
  children,
}: PcbStageProps) {
  const rawId = useId()
  const patternId = `pcb-grid-${rawId.replace(/:/g, '')}`
  return (
    <div
      className={cn(
        'relative w-full select-none overflow-hidden bg-mask-sunken',
        showStandaloneCaption && 'rounded-[6px] border border-line-strong',
        className,
      )}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 480 360"
        role="img"
        aria-label={title}
        className="block w-full aspect-[4/3]"
      >
        <title>{title}</title>
        <defs>
          <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="12" r="0.85" fill="var(--line)" />
          </pattern>
        </defs>

        {/* Soldermask substrate */}
        <rect x="0" y="0" width="480" height="360" fill="var(--mask)" />
        <rect x="0" y="0" width="480" height="360" fill={`url(#${patternId})`} />

        {/* Subtle inner board keepout border */}
        <rect
          x="8"
          y="8"
          width="464"
          height="344"
          rx="4"
          fill="none"
          stroke="var(--line)"
          strokeWidth="1"
        />

        {/* Four corner mounting vias */}
        <CornerVia cx={18} cy={18} />
        <CornerVia cx={462} cy={18} />
        <CornerVia cx={18} cy={342} />
        <CornerVia cx={462} cy={342} />

        {/* Silkscreen board designator */}
        {designator && (
          <text
            x="30"
            y="22"
            fill="var(--silk-dim)"
            fontFamily="var(--font-mono)"
            fontSize="9"
            opacity="0.7"
          >
            {designator}
          </text>
        )}

        {children}
      </svg>

      {showStandaloneCaption && caption && (
        <div
          className={cn(
            'border-t border-line bg-mask-raised px-3 py-1.5 font-body text-silk-dim',
            compact ? 'text-[11px] leading-snug' : 'text-xs leading-snug',
          )}
        >
          {caption}
        </div>
      )}
    </div>
  )
}

function CornerVia({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g opacity="0.55">
      <circle cx={cx} cy={cy} r="3.5" fill="none" stroke="var(--copper)" strokeWidth="1" />
      <circle cx={cx} cy={cy} r="1.4" fill="var(--mask-sunken)" />
    </g>
  )
}

export interface ViaProps {
  cx: number
  cy: number
  r?: number
  soldered?: boolean
  active?: boolean
  alert?: boolean
  className?: string
}

/** Through-hole copper via or soldered tin pad */
export function Via({
  cx,
  cy,
  r = 4.5,
  soldered = false,
  active = false,
  alert = false,
  className,
}: ViaProps) {
  const ring = alert
    ? 'var(--led)'
    : active
      ? 'var(--copper-bright)'
      : soldered
        ? 'var(--tin)'
        : 'var(--copper)'
  return (
    <g className={className}>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={soldered ? 'var(--tin)' : 'var(--mask-sunken)'}
        stroke={ring}
        strokeWidth="1.6"
      />
      {!soldered && <circle cx={cx} cy={cy} r={r * 0.36} fill="var(--mask-sunken)" />}
    </g>
  )
}

export interface IcBoxProps {
  x: number
  y: number
  w: number
  h: number
  label?: string
  sublabel?: string
  designator?: string
  className?: string
  sunken?: boolean
  accent?: boolean
  notch?: boolean
}

/** Near-square PCB IC / module block with high-contrast silkscreen typography in dark & light themes */
export function IcBox({
  x,
  y,
  w,
  h,
  label,
  sublabel,
  designator,
  className,
  sunken = false,
  accent = false,
  notch = false,
}: IcBoxProps) {
  return (
    <g className={className}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="3"
        fill={sunken ? 'var(--mask-sunken)' : 'var(--mask-raised)'}
        stroke={accent ? 'var(--copper)' : 'var(--line-strong)'}
        strokeWidth={accent ? 1.5 : 1.15}
      />
      {notch && (
        <path
          d={`M ${x + w / 2 - 5} ${y} A 5 5 0 0 0 ${x + w / 2 + 5} ${y}`}
          fill="var(--mask)"
          stroke="var(--line-strong)"
          strokeWidth="1"
        />
      )}
      {designator && (
        <text
          x={x + 6}
          y={y + 12}
          fill="var(--copper)"
          fontFamily="var(--font-mono)"
          fontSize="8.5"
          fontWeight="600"
        >
          {designator}
        </text>
      )}
      {label && (
        <text
          x={x + w / 2}
          y={sublabel ? y + h / 2 - 2 : y + h / 2 + 4}
          textAnchor="middle"
          fill="var(--silk)"
          fontFamily="var(--font-mono)"
          fontSize="11"
          fontWeight="600"
        >
          {label}
        </text>
      )}
      {sublabel && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 12}
          textAnchor="middle"
          fill="var(--silk-dim)"
          fontFamily="var(--font-mono)"
          fontSize="9"
        >
          {sublabel}
        </text>
      )}
    </g>
  )
}

export interface TraceProps {
  d: string
  className?: string
  pulseClassName?: string
  width?: number
  dim?: boolean
  dashed?: boolean
}

/** Copper PCB trace with an optional overlay stroke class for GSAP current pulses */
export function Trace({
  d,
  className,
  pulseClassName,
  width = 2,
  dim = false,
  dashed = false,
}: TraceProps) {
  return (
    <g className={className}>
      <path
        d={d}
        fill="none"
        stroke={dim ? 'var(--line-strong)' : 'var(--copper)'}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashed ? '4 4' : undefined}
        opacity={dim ? 0.85 : 0.72}
      />
      {pulseClassName && (
        <path
          d={d}
          className={pulseClassName}
          fill="none"
          stroke="var(--copper-bright)"
          strokeWidth={width + 1}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={100}
          strokeDasharray="18 100"
          strokeDashoffset={118}
          opacity={0}
        />
      )}
    </g>
  )
}

/** Reusable GSAP helper to fire a bright copper current pulse along a Trace pulseClassName */
export function pulseTrace(
  tl: gsap.core.Timeline,
  selector: string,
  position?: gsap.Position,
  duration = 0.55,
) {
  tl.fromTo(
    selector,
    { strokeDashoffset: 118, opacity: 1 },
    { strokeDashoffset: -20, opacity: 1, duration, ease: 'power1.inOut' },
    position,
  ).to(selector, { opacity: 0, duration: 0.12 }, '>')
}
