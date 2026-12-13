import * as THREE from 'three'

const assets = import.meta.glob<string>('./models/tracewise-tile.glb', { query: '?url', import: 'default' })

/**
 * Optional local replacement for the wafer blank. The procedural plate remains
 * visible until an untextured, single-mesh and self-contained GLB is ready.
 */
export async function loadTile(): Promise<THREE.BufferGeometry | undefined> {
  const resolve = Object.values(assets)[0]
  if (!resolve) return
  const response = await fetch(await resolve())
  if (!response.ok) return
  const bytes = await response.arrayBuffer()
  if (bytes.byteLength < 20 || bytes.byteLength > 512 * 1024) return
  const header = new DataView(bytes)
  if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2) return
  const data = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, header.getUint32(12, true))))
  if (data.images?.length || data.buffers?.length !== 1 || data.buffers[0].uri ||
      data.meshes?.length !== 1 || data.meshes[0].primitives?.length !== 1 ||
      data.materials?.length > 1 || data.extensionsRequired?.length) return
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
  const { scene } = await new GLTFLoader().parseAsync(bytes, '')
  const meshes: THREE.Mesh[] = []
  scene.updateMatrixWorld()
  scene.traverse((obj) => { if (obj instanceof THREE.Mesh) meshes.push(obj) })
  let geometry: THREE.BufferGeometry | undefined
  for (const mesh of meshes) {
    const g = mesh.geometry
    if (meshes.length === 1 && (g.index?.count ?? g.attributes.position.count) <= 750) {
      geometry = g.clone().applyMatrix4(mesh.matrixWorld)
    }
    g.dispose()
    for (const material of [mesh.material].flat()) material.dispose()
  }
  if (!geometry) return
  geometry.computeBoundingBox()
  const size = geometry.boundingBox!.getSize(new THREE.Vector3())
  if (!(Math.min(size.x, size.y, size.z) > 0)) {
    geometry.dispose()
    return
  }
  geometry.center().scale(1 / size.x, 1 / size.y, 1 / size.z)
  // A tile exported flat on a tabletop is Y-up. A face-on export is Z-up.
  if (size.y < size.x && size.y < size.z) geometry.rotateX(Math.PI / 2)
  else if (size.x < size.y && size.x < size.z) geometry.rotateY(-Math.PI / 2)
  if (!geometry.attributes.normal) geometry.computeVertexNormals()
  return geometry
}
