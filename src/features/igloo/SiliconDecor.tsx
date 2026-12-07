import { cn } from '@/lib/utils'

/**
 * Decorative silicon-lithography fiducial ornament (+ reticle + micro-ticks).
 * Purely decorative (`aria-hidden`) — elevates inner pages & headers without adding boxes.
 */
export function LithoFiducial({ code, className }: { code?: string; className?: string }) {
  return (
    <span aria-hidden className={cn('inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-silk-dim/85', className)}>
      <svg width="14" height="14" viewBox="0 0 14 14" className="shrink-0 text-copper">
        <path d="M7 0v4M7 10v4M0 7h4M10 7h4" stroke="currentColor" strokeWidth="1" />
        <rect x="5" y="5" width="4" height="4" transform="rotate(45 7 7)" fill="none" stroke="var(--signal)" strokeWidth="1" />
      </svg>
      {code && <span>{code}</span>}
    </span>
  )
}

/**
 * Decorative animated signal datum rule: full-width 1px architectural line with
 * leading copper segment, diamond phase node, and micro calibration ticks.
 */
export function DatumRule({ accentWidth = '30%', className }: { accentWidth?: string; className?: string }) {
  return (
    <div aria-hidden className={cn('relative h-px w-full bg-line', className)}>
      <span className="absolute inset-y-0 left-0 bg-copper" style={{ width: accentWidth }} />
      <span
        className="absolute -top-[3.5px] size-[8px] rotate-45 border border-signal bg-mask"
        style={{ left: accentWidth }}
      />
      <span className="absolute -top-[3px] right-0 h-[7px] w-px bg-line-strong" />
      <span className="absolute -top-[2px] right-4 h-[5px] w-px bg-line" />
      <span className="absolute -top-[2px] right-8 h-[5px] w-px bg-line" />
    </div>
  )
}

/**
 * Subtle decorative silicon wafer reticle watermark for inner route headers.
 */
export function WaferCornerWatermark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 180 96"
      className={cn('pointer-events-none select-none text-line', className)}
    >
      <g fill="none" stroke="currentColor" strokeWidth="0.75">
        <path d="M12 84 L74 22 H168" />
        <path d="M36 84 L90 30 H168" stroke="var(--copper)" strokeOpacity="0.45" />
        <path d="M62 84 L106 40 H168" stroke="var(--signal)" strokeOpacity="0.4" />
        <circle cx="74" cy="22" r="2.2" fill="var(--copper)" stroke="none" />
        <circle cx="90" cy="30" r="2" fill="var(--signal)" stroke="none" />
        <rect x="150" y="18" width="16" height="16" strokeOpacity="0.55" />
        <rect x="154" y="22" width="8" height="8" stroke="var(--copper)" strokeOpacity="0.65" />
      </g>
    </svg>
  )
}

/** Reusable open-air sheet registration crosshair. */
export function RegistrationMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('relative block size-4 text-line-strong', className)}>
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
      <span className="absolute left-1/2 top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 border border-current bg-mask" />
    </span>
  )
}
