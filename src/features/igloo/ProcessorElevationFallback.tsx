import type { KeyboardEvent } from 'react'
import { getPaletteSpec, useTheme } from '@/lib/theme'

export interface ProcessorElevationFallbackProps {
  activeLayer: number
  onSelectLayer?: (idx: number) => void
  light?: boolean
}

interface WaferSpec {
  index: number
  code: string
  label: string
  role: string
  cy: number
  rx: number
  ry: number
  h: number
}

const WAFERS: readonly WaferSpec[] = [
  {
    index: 0,
    code: 'L0',
    label: 'PACKAGE SUBSTRATE',
    role: 'BGA CARRIER · J1 POWER',
    cy: 506,
    rx: 162,
    ry: 72,
    h: 15,
  },
  {
    index: 1,
    code: 'L1',
    label: 'SILICON INTERPOSER',
    role: 'TSV MICRO-PILLARS · BUS',
    cy: 410,
    rx: 148,
    ry: 66,
    h: 10,
  },
  {
    index: 2,
    code: 'L2',
    label: 'EXECUTION CORE DIE',
    role: '8× ALU · SRAM LITHO',
    cy: 314,
    rx: 130,
    ry: 58,
    h: 12,
  },
  {
    index: 3,
    code: 'L3',
    label: 'I/O FABRIC MESH',
    role: 'SERDES · OPTICAL RING',
    cy: 218,
    rx: 142,
    ry: 63,
    h: 9,
  },
  {
    index: 4,
    code: 'L4',
    label: 'TENSOR & IHS',
    role: '4×4 SYSTOLIC · CUTAWAY',
    cy: 118,
    rx: 156,
    ry: 69,
    h: 14,
  },
]

const CX = 266

/** Machined assembly-floor datum plane beneath L0 (isometric, radially masked). */
const FLOOR = { cy: 600, rx: 205, ry: 90 }
const FLOOR_STEPS: readonly number[] = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1]
const BASELINE_Y = 606

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const num = Number.parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHexRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = parseHexRgb(hexA)
  const [r2, g2, b2] = parseHexRgb(hexB)
  const r = Math.round(r1 + (r2 - r1) * t)
  const g = Math.round(g1 + (g2 - g1) * t)
  const b = Math.round(b1 + (b2 - b1) * t)
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}

function isoPoint(cx: number, cy: number, rx: number, ry: number, u: number, v: number): [number, number] {
  return [cx + (u - v) * rx * 0.5, cy + (u + v) * ry * 0.5]
}

function isoQuad(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
): string {
  const p0 = isoPoint(cx, cy, rx, ry, u0, v0)
  const p1 = isoPoint(cx, cy, rx, ry, u1, v0)
  const p2 = isoPoint(cx, cy, rx, ry, u1, v1)
  const p3 = isoPoint(cx, cy, rx, ry, u0, v1)
  return `M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} L ${p3[0].toFixed(1)} ${p3[1].toFixed(1)} Z`
}

function diamondPoints(cx: number, cy: number, rx: number, ry: number): string {
  return `${cx},${cy - ry} ${cx + rx},${cy} ${cx},${cy + ry} ${cx - rx},${cy}`
}

/** Lock-on reticle: four axis-aligned corner brackets framing the wafer's bounding box. */
function reticleBracketPath(cx: number, cy: number, rx: number, ry: number): string {
  const leg = 11
  const padX = 11
  const padY = 9
  const x0 = cx - rx - padX
  const x1 = cx + rx + padX
  const y0 = cy - ry - padY
  const y1 = cy + ry + padY
  return [
    `M ${x0 + leg} ${y0} H ${x0} V ${y0 + leg}`,
    `M ${x1 - leg} ${y0} H ${x1} V ${y0 + leg}`,
    `M ${x1 - leg} ${y1} H ${x1} V ${y1 - leg}`,
    `M ${x0 + leg} ${y1} H ${x0} V ${y1 - leg}`,
  ].join(' ')
}

function leftFacePoints(cx: number, cy: number, rx: number, ry: number, h: number): string {
  return `${cx - rx},${cy} ${cx},${cy + ry} ${cx},${cy + ry + h} ${cx - rx},${cy + h}`
}

function rightFacePoints(cx: number, cy: number, rx: number, ry: number, h: number): string {
  return `${cx},${cy + ry} ${cx + rx},${cy} ${cx + rx},${cy + h} ${cx},${cy + ry + h}`
}

export function ProcessorElevationFallback({
  activeLayer,
  onSelectLayer,
  light,
}: ProcessorElevationFallbackProps) {
  const activePaletteId = useTheme((s) => s.palette)
  const resolvedPaletteId = light === true && activePaletteId !== 'cleanroom' ? 'cleanroom' : activePaletteId
  const spec = getPaletteSpec(resolvedPaletteId)
  const isLight = light ?? spec.mode === 'light'
  const { three } = spec

  const primaryAccent = isLight ? spec.swatches[1] : three.primary
  const secondaryAccent = isLight ? three.secondary : three.wire

  const palette = {
    primary: primaryAccent,
    primarySoft: hexToRgba(primaryAccent, isLight ? 0.22 : 0.18),
    secondary: secondaryAccent,
    secondarySoft: hexToRgba(three.secondary, isLight ? 0.2 : 0.26),
    slabTop: isLight ? mixHex(three.slab, '#ffffff', 0.28) : mixHex(three.slab, '#ffffff', 0.05),
    slabLeft: isLight ? mixHex(three.slab, '#000000', 0.1) : mixHex(three.slab, three.bg, 0.36),
    slabRight: isLight ? mixHex(three.slab, '#000000', 0.2) : mixHex(three.slab, three.bg, 0.62),
    interposerTop: isLight ? mixHex(three.interposer, '#ffffff', 0.42) : mixHex(three.interposer, three.wire, 0.08),
    dieTop: isLight ? mixHex(three.slab, '#000000', 0.06) : mixHex(three.die, '#ffffff', 0.04),
    ihsTop: isLight ? mixHex(three.ihs, '#ffffff', 0.48) : mixHex(three.ihs, '#ffffff', 0.06),
    recessFill: isLight ? mixHex(three.slab, '#000000', 0.08) : mixHex(three.bg, three.die, 0.5),
    stroke: isLight ? hexToRgba(three.die, 0.36) : hexToRgba(three.wire, 0.45),
    strokeMuted: isLight ? hexToRgba(three.die, 0.2) : hexToRgba(three.wire, 0.26),
    spine: hexToRgba(secondaryAccent, 0.36),
    ink: isLight ? '#111a20' : three.overheadLight,
    inkDim: isLight ? '#34454c' : mixHex(three.overheadLight, three.bg, 0.36),
    bga: primaryAccent,
    floorGrid: isLight ? hexToRgba(three.secondary, 0.16) : hexToRgba(three.wire, 0.12),
    floorGridMajor: isLight ? hexToRgba(three.secondary, 0.32) : hexToRgba(three.wire, 0.24),
    floorShadow: isLight ? three.die : '#000000',
    dropLine: hexToRgba(three.secondary, 0.42),
  }

  const handleKeyDown = (idx: number, event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelectLayer?.(idx)
    }
  }

  // Four optical corner alignment spines uniting L0..L4
  const spineCorners: readonly [number, number][] = [
    [CX, 118 - 70],
    [CX + 162, 118],
    [CX, 118 + 70],
    [CX - 162, 118],
  ]
  const spineBottomOffsets: readonly number[] = [506 - 72, 506, 506 + 72, 506]

  return (
    <div className="processor-fallback relative flex h-full w-full items-center justify-center select-none">
      <svg
        viewBox="0 0 660 620"
        className="h-full max-h-[640px] w-full max-w-[660px]"
        role="group"
        aria-label="Exploded 5-layer silicon processor isometric elevation"
      >
        <defs>
          <filter id="tw-primary-bloom" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="tw-contact-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.floorShadow} stopOpacity={isLight ? 0.16 : 0.5} />
            <stop offset="60%" stopColor={palette.floorShadow} stopOpacity={isLight ? 0.07 : 0.22} />
            <stop offset="100%" stopColor={palette.floorShadow} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="tw-floor-fade" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="62%" stopColor="#ffffff" stopOpacity="0.66" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <mask id="tw-floor-fade-mask" maskUnits="userSpaceOnUse" x="20" y="380" width="620" height="240">
            <ellipse cx={CX} cy={548} rx={262} ry={148} fill="url(#tw-floor-fade)" />
          </mask>
        </defs>

        {/* Subtle datum elevation ruler ticks on far left */}
        <g aria-hidden="true" opacity="0.72">
          <line x1="36" y1="92" x2="36" y2="540" stroke={palette.strokeMuted} strokeWidth="1" />
          {[118, 218, 314, 410, 506].map((y, idx) => (
            <g key={y}>
              <line x1="30" y1={y} x2="42" y2={y} stroke={palette.stroke} strokeWidth="1" />
              <text
                x="24"
                y={y + 3}
                textAnchor="end"
                fill={palette.inkDim}
                fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
                fontSize="9"
                letterSpacing="0.06em"
              >
                {`${(4 - idx) * 25}`}
              </text>
            </g>
          ))}
        </g>

        {/* Machined assembly-floor datum grid beneath L0 (masked radial fade; blueprint dashes in light) */}
        <g aria-hidden="true" mask="url(#tw-floor-fade-mask)">
          {FLOOR_STEPS.map((t) => {
            const [ax, ay] = isoPoint(CX, FLOOR.cy, FLOOR.rx, FLOOR.ry, t, -1)
            const [bx, by] = isoPoint(CX, FLOOR.cy, FLOOR.rx, FLOOR.ry, t, 1)
            return (
              <line
                key={`floor-u-${t}`}
                x1={ax}
                y1={ay}
                x2={bx}
                y2={by}
                stroke={t === 0 ? palette.floorGridMajor : palette.floorGrid}
                strokeWidth="1"
                strokeDasharray={isLight && t !== 0 ? '5 4' : undefined}
              />
            )
          })}
          {FLOOR_STEPS.map((t) => {
            const [ax, ay] = isoPoint(CX, FLOOR.cy, FLOOR.rx, FLOOR.ry, -1, t)
            const [bx, by] = isoPoint(CX, FLOOR.cy, FLOOR.rx, FLOOR.ry, 1, t)
            return (
              <line
                key={`floor-v-${t}`}
                x1={ax}
                y1={ay}
                x2={bx}
                y2={by}
                stroke={t === 0 ? palette.floorGridMajor : palette.floorGrid}
                strokeWidth="1"
                strokeDasharray={isLight && t !== 0 ? '5 4' : undefined}
              />
            )
          })}
          {/* Front platform edges of the machined floor plate */}
          <path
            d={`M ${CX - FLOOR.rx} ${FLOOR.cy} L ${CX} ${FLOOR.cy + FLOOR.ry} L ${CX + FLOOR.rx} ${FLOOR.cy}`}
            fill="none"
            stroke={palette.floorGridMajor}
            strokeWidth="1"
          />
          <path
            d={isoQuad(CX, FLOOR.cy, FLOOR.rx, FLOOR.ry, -0.5, -0.5, 0.5, 0.5)}
            fill="none"
            stroke={palette.floorGrid}
            strokeWidth="1"
            strokeDasharray={isLight ? '5 4' : '2 4'}
          />
        </g>

        {/* Radial contact shadow plane beneath L0 */}
        <ellipse aria-hidden="true" cx={CX} cy={598} rx={196} ry={56} fill="url(#tw-contact-shadow)" />

        {/* Light (cleanroom) mode: dashed blueprint drop-lines to the shared baseline registration rule */}
        {isLight && (
          <g aria-hidden="true">
            <line x1={88} y1={BASELINE_Y} x2={452} y2={BASELINE_Y} stroke={palette.dropLine} strokeWidth="1" />
            {WAFERS.map((wafer) => {
              const x = CX - wafer.rx
              return (
                <g key={`drop-${wafer.code}`}>
                  <line
                    x1={x}
                    y1={wafer.cy - 2}
                    x2={x}
                    y2={BASELINE_Y}
                    stroke={palette.dropLine}
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />
                  <circle cx={x} cy={BASELINE_Y} r={3} fill="none" stroke={palette.dropLine} strokeWidth="1" />
                  <line x1={x - 7} y1={BASELINE_Y} x2={x + 7} y2={BASELINE_Y} stroke={palette.dropLine} strokeWidth="1" />
                </g>
              )
            })}
            <text
              x={452}
              y={BASELINE_Y - 7}
              textAnchor="end"
              fill={palette.inkDim}
              fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
              fontSize="8"
              letterSpacing="0.1em"
            >
              Z-DATUM 0.00
            </text>
          </g>
        )}

        {/* Back corner optical alignment spines (top, left, right) */}
        <g aria-hidden="true">
          {[0, 1, 3].map((cornerIdx) => {
            const [x, yTop] = spineCorners[cornerIdx]
            const yBot = spineBottomOffsets[cornerIdx]
            return (
              <line
                key={cornerIdx}
                x1={x}
                y1={yTop - 16}
                x2={x}
                y2={yBot + 22}
                stroke={palette.spine}
                strokeWidth="1"
                strokeDasharray="3 5"
              />
            )
          })}
        </g>

        {/* Render L0 (bottom) -> L4 (top) for proper isometric occlusion */}
        {WAFERS.map((wafer) => {
          const isActive = activeLayer === wafer.index
          const strokeColor = isActive ? palette.primary : palette.stroke
          const strokeWidth = isActive ? 1.75 : 1
          const shiftX = isActive ? 10 : 0
          const shiftY = isActive ? -3 : 0

          const topFill =
            wafer.index === 2
              ? palette.dieTop
              : wafer.index === 4
                ? palette.ihsTop
                : wafer.index === 1
                  ? palette.interposerTop
                  : palette.slabTop

          const outerDiamondPath = isoQuad(CX, wafer.cy, wafer.rx, wafer.ry, -1, -1, 1, 1)
          const innerWindowPath = isoQuad(CX, wafer.cy, wafer.rx, wafer.ry, -0.62, -0.62, 0.62, 0.62)

          return (
            <g
              key={wafer.code}
              transform={`translate(${shiftX}, ${shiftY})`}
              tabIndex={0}
              role="button"
              aria-pressed={isActive}
              aria-label={`${wafer.code} ${wafer.label}: ${wafer.role}`}
              onClick={() => onSelectLayer?.(wafer.index)}
              onKeyDown={(e) => handleKeyDown(wafer.index, e)}
              className="cursor-pointer outline-none focus-visible:opacity-100"
              style={{ transition: 'transform 220ms cubic-bezier(0.18, 0.8, 0.24, 1)' }}
            >
              {/* L0: BGA solder spheres beneath substrate */}
              {wafer.index === 0 && (
                <g aria-hidden="true" opacity={isActive ? 0.95 : 0.65}>
                  {[-0.78, -0.46, -0.15, 0.16, 0.47, 0.78].map((u) =>
                    [-0.78, -0.46, -0.15, 0.16, 0.47, 0.78].map((v) => {
                      const [bx, by] = isoPoint(CX, wafer.cy + wafer.h + 5, wafer.rx * 0.9, wafer.ry * 0.9, u, v)
                      return <circle key={`${u}-${v}`} cx={bx} cy={by} r={2.1} fill={palette.bga} />
                    }),
                  )}
                </g>
              )}

              {/* L1: TSV micro-pillars underneath interposer */}
              {wafer.index === 1 && (
                <g aria-hidden="true" opacity={isActive ? 0.9 : 0.55}>
                  {[-0.65, -0.22, 0.22, 0.65].map((u) =>
                    [-0.65, -0.22, 0.22, 0.65].map((v) => {
                      const [px, py] = isoPoint(CX, wafer.cy + wafer.h, wafer.rx * 0.82, wafer.ry * 0.82, u, v)
                      return (
                        <line
                          key={`${u}-${v}`}
                          x1={px}
                          y1={py}
                          x2={px}
                          y2={py + 9}
                          stroke={palette.primary}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      )
                    }),
                  )}
                </g>
              )}

              {/* Slab side thickness faces */}
              <polygon
                points={leftFacePoints(CX, wafer.cy, wafer.rx, wafer.ry, wafer.h)}
                fill={palette.slabLeft}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeLinejoin="round"
              />
              <polygon
                points={rightFacePoints(CX, wafer.cy, wafer.rx, wafer.ry, wafer.h)}
                fill={palette.slabRight}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeLinejoin="round"
              />

              {/* Top surface — L3 uses open perimeter ring (evenodd cutaway) */}
              {wafer.index === 3 ? (
                <path
                  d={`${outerDiamondPath} ${innerWindowPath}`}
                  fillRule="evenodd"
                  fill={topFill}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                />
              ) : (
                <polygon
                  points={diamondPoints(CX, wafer.cy, wafer.rx, wafer.ry)}
                  fill={topFill}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                />
              )}

              {/* Active palette accent sheen overlay */}
              {isActive && (
                <polygon
                  points={diamondPoints(CX, wafer.cy, wafer.rx, wafer.ry)}
                  fill={palette.primarySoft}
                  stroke={palette.primary}
                  strokeWidth="1.6"
                  filter="url(#tw-primary-bloom)"
                  pointerEvents="none"
                />
              )}

              {/* Layer-specific silicon detail */}
              {wafer.index === 0 && (
                <g aria-hidden="true" opacity={isActive ? 0.92 : 0.52}>
                  {[-0.6, -0.25, 0.25, 0.6].map((t) => {
                    const a = isoPoint(CX, wafer.cy, wafer.rx, wafer.ry, -0.82, t)
                    const b = isoPoint(CX, wafer.cy, wafer.rx, wafer.ry, 0.82, t)
                    const c = isoPoint(CX, wafer.cy, wafer.rx, wafer.ry, t, -0.82)
                    const d = isoPoint(CX, wafer.cy, wafer.rx, wafer.ry, t, 0.82)
                    return (
                      <g key={t}>
                        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={palette.primary} strokeWidth="0.9" />
                        <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke={palette.secondary} strokeWidth="0.7" />
                      </g>
                    )
                  })}
                </g>
              )}

              {wafer.index === 1 && (
                <g aria-hidden="true">
                  <path
                    d={isoQuad(CX, wafer.cy, wafer.rx, wafer.ry, -0.78, -0.78, 0.78, 0.78)}
                    fill={palette.secondarySoft}
                    stroke={palette.secondary}
                    strokeWidth="0.9"
                    strokeDasharray="4 3"
                  />
                </g>
              )}

              {wafer.index === 2 && (
                <g aria-hidden="true">
                  {/* 2×4 ALU Core Chiplets */}
                  {[-0.64, -0.22, 0.22, 0.64].map((u) =>
                    [-0.42, 0.42].map((v) => (
                      <path
                        key={`${u}-${v}`}
                        d={isoQuad(CX, wafer.cy, wafer.rx, wafer.ry, u - 0.14, v - 0.24, u + 0.14, v + 0.24)}
                        fill={isActive ? palette.primarySoft : palette.secondarySoft}
                        stroke={isActive ? palette.primary : palette.secondary}
                        strokeWidth="1"
                      />
                    )),
                  )}
                </g>
              )}

              {wafer.index === 3 && (
                <g aria-hidden="true">
                  {/* Optical inner perimeter ring */}
                  <path
                    d={innerWindowPath}
                    fill="none"
                    stroke={palette.secondary}
                    strokeWidth={isActive ? 2 : 1.3}
                  />
                  {/* SerDes tick bridges along outer rails */}
                  {[-0.6, -0.2, 0.2, 0.6].map((t) => {
                    const p1 = isoPoint(CX, wafer.cy, wafer.rx, wafer.ry, t, 0.66)
                    const p2 = isoPoint(CX, wafer.cy, wafer.rx, wafer.ry, t, 0.94)
                    const p3 = isoPoint(CX, wafer.cy, wafer.rx, wafer.ry, 0.66, t)
                    const p4 = isoPoint(CX, wafer.cy, wafer.rx, wafer.ry, 0.94, t)
                    return (
                      <g key={t}>
                        <line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={palette.primary} strokeWidth="1.6" />
                        <line x1={p3[0]} y1={p3[1]} x2={p4[0]} y2={p4[1]} stroke={palette.primary} strokeWidth="1.6" />
                      </g>
                    )
                  })}
                </g>
              )}

              {wafer.index === 4 && (
                <g aria-hidden="true">
                  {/* Cutaway recess border */}
                  <path
                    d={isoQuad(CX, wafer.cy, wafer.rx, wafer.ry, -0.62, -0.62, 0.62, 0.62)}
                    fill={palette.recessFill}
                    stroke={palette.stroke}
                    strokeWidth="1"
                  />
                  {/* 4×4 Systolic Tensor Array */}
                  {[-0.44, -0.15, 0.15, 0.44].map((u) =>
                    [-0.44, -0.15, 0.15, 0.44].map((v) => (
                      <path
                        key={`${u}-${v}`}
                        d={isoQuad(CX, wafer.cy, wafer.rx, wafer.ry, u - 0.1, v - 0.1, u + 0.1, v + 0.1)}
                        fill={palette.primary}
                        fillOpacity={isActive ? 0.92 : 0.62}
                        stroke={isActive ? palette.ink : palette.primary}
                        strokeWidth="0.6"
                      />
                    )),
                  )}
                  {/* Laser-etched TW-03 fiducial mark */}
                  <text
                    x={CX + 56}
                    y={wafer.cy + 41}
                    fill={palette.inkDim}
                    fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
                    fontSize="8.5"
                    letterSpacing="0.14em"
                  >
                    {`TW-03 · ${spec.wadaId}`}
                  </text>
                </g>
              )}

              {/* Active-layer lock-on reticle: dashed lock diamond + corner brackets */}
              {isActive && (
                <g aria-hidden="true" pointerEvents="none">
                  <polygon
                    points={diamondPoints(CX, wafer.cy, wafer.rx + 9, wafer.ry + 5)}
                    fill="none"
                    stroke={palette.primary}
                    strokeWidth="1"
                    strokeDasharray="5 4"
                    opacity="0.5"
                  />
                  <path
                    d={reticleBracketPath(CX, wafer.cy, wafer.rx, wafer.ry)}
                    fill="none"
                    stroke={palette.primary}
                    strokeWidth="1.4"
                    opacity="0.9"
                  />
                </g>
              )}

              {/* Open-air hairline leader & tabular mono layer callout on right */}
              <g>
                <line
                  x1={CX + wafer.rx + 8}
                  y1={wafer.cy}
                  x2={472 - shiftX}
                  y2={wafer.cy}
                  stroke={isActive ? palette.primary : palette.strokeMuted}
                  strokeWidth="1"
                  strokeDasharray={isActive ? undefined : '2 3'}
                />
                {isActive && (
                  <circle
                    cx={CX + wafer.rx + 12}
                    cy={wafer.cy}
                    r={1.8}
                    fill={palette.primary}
                    pointerEvents="none"
                  />
                )}
                {/* Palette registration diamond tick */}
                <polygon
                  points={`${472 - shiftX},${wafer.cy - 4} ${476 - shiftX},${wafer.cy} ${472 - shiftX},${wafer.cy + 4} ${468 - shiftX},${wafer.cy}`}
                  fill={isActive ? palette.primary : palette.secondary}
                />
                <text
                  x={484 - shiftX}
                  y={wafer.cy - 3}
                  fill={isActive ? palette.primary : palette.ink}
                  fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
                  fontSize="11"
                  fontWeight={isActive ? 600 : 500}
                  letterSpacing="0.08em"
                >
                  {`${wafer.code} // ${wafer.label}`}
                </text>
                <text
                  x={484 - shiftX}
                  y={wafer.cy + 12}
                  fill={palette.inkDim}
                  fontFamily="'JetBrains Mono Variable', ui-monospace, monospace"
                  fontSize="9"
                  letterSpacing="0.06em"
                >
                  {wafer.role}
                </text>
              </g>
            </g>
          )
        })}

        {/* Front corner optical alignment spine (foreground dashed line) */}
        <line
          aria-hidden="true"
          x1={spineCorners[2][0]}
          y1={spineCorners[2][1] - 6}
          x2={spineCorners[2][0]}
          y2={spineBottomOffsets[2] + 22}
          stroke={palette.spine}
          strokeWidth="1"
          strokeDasharray="3 5"
          pointerEvents="none"
        />
      </svg>
    </div>
  )
}
