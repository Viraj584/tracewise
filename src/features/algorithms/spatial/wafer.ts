import { BufferGeometry, Float32BufferAttribute } from 'three'

// Normalized to a unit bounding box. The renderer independently sets footprint
// and thickness, so even the tallest bar has the same thin seam as a cell.
export function waferGeometry() {
  const points: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  // The two recessed loops form the graphite seam between satin metal shells.
  const profile = [
    [-0.5, 0.018, 0.56],
    [-0.38, 0, 0.8],
    [-0.13, 0, 0.86],
    [-0.09, 0.009, 0.16],
    [0.08, 0.009, 0.16],
    [0.12, 0, 0.91],
    [0.37, 0, 0.98],
    [0.5, 0.014, 1],
  ]
  const count = 12
  for (const [layer, [z, inset, shade]] of profile.entries()) {
    for (let i = 0; i < count; i++) {
      const corner = Math.floor(i / 3) * Math.PI / 2
      const angle = corner + (i % 3) * Math.PI / 4
      const radius = 0.08 - inset
      points.push(
        Math.sign(Math.cos(corner + Math.PI / 4)) * 0.42 + radius * Math.cos(angle),
        Math.sign(Math.sin(corner + Math.PI / 4)) * 0.42 + radius * Math.sin(angle),
        z,
      )
      colors.push(shade, shade, shade)
      if (layer === 0) continue
      const a = (layer - 1) * count + i
      const b = (layer - 1) * count + (i + 1) % count
      indices.push(a, b, b + count, a, b + count, a + count)
    }
  }
  // Separate caps for crisp edges and an evenly lit face under each value.
  for (const [layer, front] of [[0, false], [profile.length - 1, true]] as const) {
    const offset = points.length / 3
    const start = layer * count * 3
    points.push(...points.slice(start, start + count * 3))
    colors.push(...colors.slice(start, start + count * 3))
    for (let i = 1; i < count - 1; i++) {
      if (front) indices.push(offset, offset + i, offset + i + 1)
      else indices.push(offset, offset + i + 1, offset + i)
    }
  }
  const shape = new BufferGeometry()
  shape.setIndex(indices)
  shape.setAttribute('position', new Float32BufferAttribute(points, 3))
  shape.setAttribute('color', new Float32BufferAttribute(colors, 3))
  shape.computeVertexNormals()
  return shape
}
