import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { GridLayer } from '../trace'

/** Route distant dependencies through the gaps, keeping intermediate values visible. */
export function GridArrows({ arrows }: { arrows: NonNullable<GridLayer['arrows']> }) {
  const id = useId()
  const ref = useRef<SVGSVGElement>(null)
  const [paths, setPaths] = useState<string[]>([])
  useLayoutEffect(() => {
    const grid = ref.current?.parentElement
    if (!grid) return
    const layout = () => {
      const paths: string[] = []
      for (const { from, to } of arrows) {
        const a = grid.querySelector<HTMLElement>(`[data-grid-cell="${from}"]`)
        const b = grid.querySelector<HTMLElement>(`[data-grid-cell="${to}"]`)
        if (!a || !b || a === b) continue
        const x = a.offsetLeft + a.offsetWidth / 2
        const y = a.offsetTop + a.offsetHeight / 2
        const tx = b.offsetLeft + b.offsetWidth / 2
        const ty = b.offsetTop + b.offsetHeight / 2
        const dx = Math.sign(tx - x), dy = Math.sign(ty - y)
        if (Math.abs(from[0] - to[0]) <= 1 && Math.abs(from[1] - to[1]) <= 1) {
          paths.push(`M${x + dx * a.offsetWidth / 2},${y + dy * a.offsetHeight / 2} L${tx - dx * b.offsetWidth / 2},${ty - dy * b.offsetHeight / 2}`)
        } else if (!dx) {
          const aisle = a.offsetLeft - 6
          paths.push(`M${a.offsetLeft},${y} H${aisle} V${ty} H${b.offsetLeft + 1}`)
        } else {
          const aisle = a.offsetTop + (dy > 0 ? a.offsetHeight + 6 : -6)
          const turn = b.offsetLeft + (dx > 0 ? -6 : b.offsetWidth + 6)
          paths.push(`M${x},${y + (dy > 0 ? 1 : -1) * a.offsetHeight / 2} V${aisle} H${turn} V${ty} H${tx - dx * (b.offsetWidth / 2 - 1)}`)
        }
      }
      setPaths(paths)
    }
    layout()
    const resize = new ResizeObserver(layout)
    resize.observe(grid)
    return () => resize.disconnect()
  }, [arrows])
  return (
    <svg ref={ref} className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible" role="img">
      <title>{arrows.map(({ from, to }) => `Cell ${from} feeds ${to}`).join('. ')}</title>
      <defs>
        <marker id={id} markerWidth="6" markerHeight="7" refX="5" refY="3.5" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M0 0 6 3.5 0 7z" fill="var(--copper-bright)" />
        </marker>
      </defs>
      {paths.map((d, i) => (
        <path key={i} d={d} markerEnd={`url(#${id})`} fill="none" stroke="var(--copper-bright)" strokeWidth="1.6" />
      ))}
    </svg>
  )
}
