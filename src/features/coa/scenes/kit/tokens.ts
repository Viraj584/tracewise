import { useEffect, useState, type RefObject } from 'react'

/** Live theme palette read from Tracewise CSS variables in src/styles/tokens.css. */
export interface SceneTheme {
  isLight: boolean
  mask: string
  maskRaised: string
  maskSunken: string
  silk: string
  silkDim: string
  copper: string
  copperBright: string
  tin: string
  led: string
  line: string
  lineStrong: string
  chip: string
  chipEdge: string
  chipInk: string
}

/**
 * Physical metal & semiconductor finish constants for PBR materials.
 * UI & board colors always come from CSS tokens via readSceneTheme().
 */
export const METALS = {
  gold: '#d6a944',
  goldDim: '#a68232',
  copper: '#c97a3a',
  solder: '#c3cbc7',
  aluminum: '#9ba8b8',
  aluminumDark: '#425066',
  silicon: '#22324a',
  siliconSheen: '#365074',
  ceramic: '#b99364',
  pcbCore: '#7c7656',
  substrate: '#143359',
} as const

const DARK_FALLBACK: SceneTheme = {
  isLight: false,
  mask: 'rgb(10, 31, 61)',
  maskRaised: 'rgb(16, 43, 82)',
  maskSunken: 'rgb(6, 22, 45)',
  silk: 'rgb(232, 238, 247)',
  silkDim: 'rgb(159, 179, 207)',
  copper: 'rgb(212, 137, 58)',
  copperBright: 'rgb(242, 179, 107)',
  tin: 'rgb(183, 192, 188)',
  led: 'rgb(255, 74, 61)',
  line: 'rgba(232, 238, 247, 0.12)',
  lineStrong: 'rgba(232, 238, 247, 0.24)',
  chip: 'rgb(18, 26, 38)',
  chipEdge: 'rgb(42, 56, 80)',
  chipInk: 'rgb(221, 229, 240)',
}

export function readSceneTheme(): SceneTheme {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return DARK_FALLBACK
  }
  const root = document.documentElement
  const styles = getComputedStyle(root)
  const get = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback
  const isLight = root.getAttribute('data-scheme') === 'light' || root.getAttribute('data-theme') === 'light'
  return {
    isLight,
    mask: get('--mask', DARK_FALLBACK.mask),
    maskRaised: get('--mask-raised', DARK_FALLBACK.maskRaised),
    maskSunken: get('--mask-sunken', DARK_FALLBACK.maskSunken),
    silk: get('--silk', DARK_FALLBACK.silk),
    silkDim: get('--silk-dim', DARK_FALLBACK.silkDim),
    copper: get('--copper', DARK_FALLBACK.copper),
    copperBright: get('--copper-bright', DARK_FALLBACK.copperBright),
    tin: get('--tin', DARK_FALLBACK.tin),
    led: get('--led', DARK_FALLBACK.led),
    line: get('--line', DARK_FALLBACK.line),
    lineStrong: get('--line-strong', DARK_FALLBACK.lineStrong),
    chip: get('--chip', DARK_FALLBACK.chip),
    chipEdge: get('--chip-edge', DARK_FALLBACK.chipEdge),
    chipInk: get('--chip-ink', DARK_FALLBACK.chipInk),
  }
}

/** Reads CSS design tokens at mount and re-reads automatically when light/dark theme toggles. */
export function useSceneTheme(): SceneTheme {
  const [theme, setTheme] = useState<SceneTheme>(() => readSceneTheme())

  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return
    const obs = new MutationObserver(() => setTheme(readSceneTheme()))
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => obs.disconnect()
  }, [])

  return theme
}

export function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return reduced
}

export function useInViewport(ref: RefObject<HTMLElement | null>): boolean {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setVisible(entry.isIntersecting)
      },
      { threshold: 0.08 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref])

  return visible
}

let cachedWebgl: boolean | null = null

export function isWebglAvailable(): boolean {
  if (cachedWebgl !== null) return cachedWebgl
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    cachedWebgl = false
    return false
  }
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    cachedWebgl = Boolean(gl)
  } catch {
    cachedWebgl = false
  }
  return cachedWebgl
}
