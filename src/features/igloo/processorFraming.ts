import * as THREE from 'three'

export const WAFER_RADII = [1.75, 1.575, 1.325, 1.436, 1.691]
export const WAFER_TOPS = [0.07, 0.04, 0.055, 0.046, 0.076]

export function createFraming() {
  return { zoom: 0, panX: 0, panY: 0, point: new THREE.Vector3() }
}

/**
 * Measure all five wafers in camera space before zoom and lens shift. This keeps
 * the silhouette inside the available column, including in portrait and during
 * a free orbit. The same projection also drives raycasting and callouts.
 */
export function frameProcessor(
  camera: THREE.PerspectiveCamera,
  layers: (THREE.Group | null)[],
  frame: ReturnType<typeof createFraming>,
  size: { width: number; height: number },
  compact: boolean,
  expanded: boolean,
  separation: number,
  dt: number,
): boolean {
  if (!size.width || !size.height) return false
  const aspect = size.width / size.height
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  const point = frame.point
  let left = Infinity, bottom = Infinity, right = -Infinity, top = -Infinity
  for (let i = 0; i < layers.length; i++) {
    const layer = layers[i]
    if (!layer) continue
    const r = WAFER_RADII[i]
    for (let corner = 0; corner < 8; corner++) {
      const y = corner & 4 ? WAFER_TOPS[i] : i === 0 ? -0.15 : -WAFER_TOPS[i]
      point.set(corner & 1 ? r : -r, y, corner & 2 ? r : -r)
        .applyMatrix4(layer.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
      const x = point.x / (-point.z * halfHeight * aspect)
      const v = point.y / (-point.z * halfHeight)
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.max(top, v)
      bottom = Math.min(bottom, v)
    }
  }
  if (!Number.isFinite(top)) return false

  const center = compact ? 0.5 : expanded ? 0.7 : 0.65
  const width = compact ? 0.9 : expanded ? 0.43 : 0.53
  const height = compact ? 0.89 : 0.68 + 0.10 * separation
  const zoom = Math.min(2 * width / (right - left), 2 * height / (top - bottom))
  const panX = center - 0.5 - (left + right) * zoom * 0.25
  const panY = (top + bottom) * zoom * 0.25
  const alpha = frame.zoom === 0 ? 1 : 1 - Math.exp(-8 * dt)
  frame.zoom += (zoom - frame.zoom) * alpha
  frame.panX += (panX - frame.panX) * alpha
  frame.panY += (panY - frame.panY) * alpha
  camera.zoom = frame.zoom
  camera.setViewOffset(size.width, size.height, -frame.panX * size.width, -frame.panY * size.height,
    size.width, size.height)
  return Math.abs(zoom - frame.zoom) + Math.abs(frame.panX - panX) + Math.abs(frame.panY - panY) > 0.0002
}
