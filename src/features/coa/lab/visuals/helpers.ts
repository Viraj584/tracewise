/**
 * Generates an SVG path connecting (x1, y1) to (x2, y2) with crisp 45-degree PCB bends.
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
  if (adx < 0.5 || ady < 0.5) return `M ${x1} ${y1} L ${x2} ${y2}`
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

export const LAB_DESIGNATORS: Record<string, string> = {
  bases: 'U1',
  signed: 'U2',
  booth: 'U3',
  division: 'U4',
  ieee: 'U5',
  logic: 'U6',
  cache: 'U7',
  paging: 'U8',
  pipeline: 'U9',
  '8086': 'U10',
  io: 'U11',
}
