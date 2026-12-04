import * as THREE from 'three'

export interface PbrTextureSet {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
}

let pcbCache: PbrTextureSet | null = null
let epoxyCache: { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } | null = null
let brushedCache: { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } | null = null

function makeTex(canvas: HTMLCanvasElement, repeatX: number, repeatY: number, srgb = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.anisotropy = 4
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/**
 * Procedural FR-4 fiberglass weave + subtle etched copper-pour hatch + micro-via grid.
 * Gives every motherboard & daughterboard real studio-grade clearcoated PCB materiality.
 */
export function getPcbTextures(): PbrTextureSet | null {
  if (typeof document === 'undefined') return null
  if (pcbCache) return pcbCache

  const size = 256
  // Color/albedo micro-variation (multiplied by soldermask material color)
  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = size
  colorCanvas.height = size
  const cCtx = colorCanvas.getContext('2d')!
  cCtx.fillStyle = '#eceff2'
  cCtx.fillRect(0, 0, size, size)

  // Fine fiberglass weave
  for (let y = 0; y < size; y += 4) {
    cCtx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
    cCtx.fillRect(0, y, size, 2)
  }
  for (let x = 0; x < size; x += 4) {
    cCtx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.05)'
    cCtx.fillRect(x, 0, 2, size)
  }

  // Subtle internal ground-plane copper traces under soldermask
  cCtx.strokeStyle = 'rgba(255,255,255,0.08)'
  cCtx.lineWidth = 1.5
  for (let i = 16; i < size; i += 32) {
    cCtx.beginPath()
    cCtx.moveTo(0, i)
    cCtx.lineTo(size, i)
    cCtx.stroke()
  }
  // Micro-via grid dots
  cCtx.fillStyle = 'rgba(255,255,255,0.12)'
  for (let y = 16; y < size; y += 32) {
    for (let x = 16; x < size; x += 32) {
      cCtx.beginPath()
      cCtx.arc(x, y, 1.4, 0, Math.PI * 2)
      cCtx.fill()
    }
  }

  // Bump map (raised sub-surface traces & weave)
  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bCtx = bumpCanvas.getContext('2d')!
  bCtx.fillStyle = '#808080'
  bCtx.fillRect(0, 0, size, size)
  for (let y = 0; y < size; y += 4) {
    bCtx.fillStyle = y % 8 === 0 ? '#8c8c8c' : '#747474'
    bCtx.fillRect(0, y, size, 2)
  }
  bCtx.strokeStyle = '#9c9c9c'
  bCtx.lineWidth = 2
  for (let i = 16; i < size; i += 32) {
    bCtx.beginPath()
    bCtx.moveTo(0, i)
    bCtx.lineTo(size, i)
    bCtx.stroke()
  }

  // Roughness map (glossy over traces, slightly satin over fiberglass)
  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = size
  roughCanvas.height = size
  const rCtx = roughCanvas.getContext('2d')!
  rCtx.fillStyle = '#5c5c5c'
  rCtx.fillRect(0, 0, size, size)
  rCtx.strokeStyle = '#383838'
  rCtx.lineWidth = 3
  for (let i = 16; i < size; i += 32) {
    rCtx.beginPath()
    rCtx.moveTo(0, i)
    rCtx.lineTo(size, i)
    rCtx.stroke()
  }

  pcbCache = {
    map: makeTex(colorCanvas, 4, 4, true),
    bumpMap: makeTex(bumpCanvas, 4, 4, false),
    roughnessMap: makeTex(roughCanvas, 4, 4, false),
  }
  return pcbCache
}

/**
 * Fine matte sandblasted IC epoxy molding texture (deterministic pseudo-noise).
 */
export function getEpoxyTextures() {
  if (typeof document === 'undefined') return null
  if (epoxyCache) return epoxyCache

  const size = 128
  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bCtx = bumpCanvas.getContext('2d')!
  const img = bCtx.createImageData(size, size)

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = size
  roughCanvas.height = size
  const rCtx = roughCanvas.getContext('2d')!
  const rImg = rCtx.createImageData(size, size)

  let seed = 1337
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let i = 0; i < img.data.length; i += 4) {
    const n = Math.floor(110 + rand() * 36)
    img.data[i] = n
    img.data[i + 1] = n
    img.data[i + 2] = n
    img.data[i + 3] = 255

    const r = Math.floor(108 + rand() * 34)
    rImg.data[i] = r
    rImg.data[i + 1] = r
    rImg.data[i + 2] = r
    rImg.data[i + 3] = 255
  }
  bCtx.putImageData(img, 0, 0)
  rCtx.putImageData(rImg, 0, 0)

  epoxyCache = {
    bumpMap: makeTex(bumpCanvas, 3, 3, false),
    roughnessMap: makeTex(roughCanvas, 3, 3, false),
  }
  return epoxyCache
}

/**
 * Fine directional brushed nickel / anodized aluminum grain for CPU heatspreaders & heatsinks.
 */
export function getBrushedMetalTextures() {
  if (typeof document === 'undefined') return null
  if (brushedCache) return brushedCache

  const size = 256
  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bCtx = bumpCanvas.getContext('2d')!
  bCtx.fillStyle = '#808080'
  bCtx.fillRect(0, 0, size, size)

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = size
  roughCanvas.height = size
  const rCtx = roughCanvas.getContext('2d')!
  rCtx.fillStyle = '#4a4a4a'
  rCtx.fillRect(0, 0, size, size)

  let seed = 4242
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let y = 0; y < size; y++) {
    const shade = Math.floor(110 + rand() * 36)
    bCtx.fillStyle = `rgb(${shade},${shade},${shade})`
    bCtx.fillRect(0, y, size, 1)

    const rShade = Math.floor(54 + rand() * 36)
    rCtx.fillStyle = `rgb(${rShade},${rShade},${rShade})`
    rCtx.fillRect(0, y, size, 1)
  }

  brushedCache = {
    bumpMap: makeTex(bumpCanvas, 2, 2, false),
    roughnessMap: makeTex(roughCanvas, 2, 2, false),
  }
  return brushedCache
}
