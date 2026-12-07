import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'dark' | 'light'
export type PaletteId = 'silicon' | 'glacial' | 'wafer' | 'blueprint' | 'cleanroom'

export interface PaletteSpec {
  id: PaletteId
  name: string
  wadaId: string
  mode: Theme
  swatches: readonly [string, string, string]
  /** 3D Three.js & Canvas 2D synchronized metallurgy colors */
  three: {
    bg: string
    slab: string
    interposer: string
    die: string
    ihs: string
    primary: string
    secondary: string
    wire: string
    particleA: string
    particleB: string
    rimLight: string
    keyLight: string
    overheadLight: string
  }
}

export const PALETTES: readonly PaletteSpec[] = [
  {
    id: 'silicon',
    name: 'Silicon Copper',
    wadaId: 'SW-140',
    mode: 'dark',
    swatches: ['#080d12', '#f3a257', '#007190'],
    three: {
      bg: '#080d12',
      slab: '#141e26',
      interposer: '#092431',
      die: '#0d151d',
      ihs: '#2a3740',
      primary: '#f3a257',
      secondary: '#007190',
      wire: '#2fa7c8',
      particleA: '#ffbe7d',
      particleB: '#2fa7c8',
      rimLight: '#f3a257',
      keyLight: '#007190',
      overheadLight: '#eef2f5',
    },
  },
  {
    id: 'glacial',
    name: 'Igloo Cryo',
    wadaId: 'SW-139',
    mode: 'dark',
    swatches: ['#060b14', '#97acc8', '#cfe2f7'],
    three: {
      bg: '#060b14',
      slab: '#101b2c',
      interposer: '#0b1c36',
      die: '#0a1324',
      ihs: '#263852',
      primary: '#cfe2f7',
      secondary: '#97acc8',
      wire: '#b6bfc1',
      particleA: '#e8f3ff',
      particleB: '#97acc8',
      rimLight: '#cfe2f7',
      keyLight: '#5a82b3',
      overheadLight: '#edf3fa',
    },
  },
  {
    id: 'wafer',
    name: 'Emerald Fab',
    wadaId: 'SW-149',
    mode: 'dark',
    swatches: ['#071311', '#d6b43e', '#4fd495'],
    three: {
      bg: '#071311',
      slab: '#102420',
      interposer: '#0a2b25',
      die: '#0b1b18',
      ihs: '#213a34',
      primary: '#d6b43e',
      secondary: '#4fd495',
      wire: '#5de0a4',
      particleA: '#f2d36b',
      particleB: '#4fd495',
      rimLight: '#d6b43e',
      keyLight: '#1f8a68',
      overheadLight: '#e8f5f1',
    },
  },
  {
    id: 'blueprint',
    name: 'Avionics Cobalt',
    wadaId: 'SW-155',
    mode: 'dark',
    swatches: ['#040b1c', '#eb5324', '#00b8ac'],
    three: {
      bg: '#040b1c',
      slab: '#0d1a38',
      interposer: '#08253b',
      die: '#081229',
      ihs: '#1e2f54',
      primary: '#eb5324',
      secondary: '#00978d',
      wire: '#00c4b8',
      particleA: '#ff7d52',
      particleB: '#00c4b8',
      rimLight: '#eb5324',
      keyLight: '#00978d',
      overheadLight: '#edf3fc',
    },
  },
  {
    id: 'cleanroom',
    name: 'Cleanroom Light',
    wadaId: 'SW-140',
    mode: 'light',
    swatches: ['#f4f6f8', '#b3621a', '#007190'],
    three: {
      bg: '#f4f6f8',
      slab: '#cbd6df',
      interposer: '#8fb9ca',
      die: '#18242e',
      ihs: '#bac6cf',
      primary: '#d47b2a',
      secondary: '#007190',
      wire: '#007190',
      particleA: '#b3621a',
      particleB: '#007190',
      rimLight: '#f3a257',
      keyLight: '#007190',
      overheadLight: '#ffffff',
    },
  },
] as const

export function getPaletteSpec(id: PaletteId): PaletteSpec {
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0]
}

interface ThemeStore {
  theme: Theme
  palette: PaletteId
  setPalette: (palette: PaletteId) => void
  cyclePalette: () => void
  toggle: () => void
}

export const useTheme = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      palette: 'silicon',
      setPalette: (palette) => {
        const spec = getPaletteSpec(palette)
        set({ palette: spec.id, theme: spec.mode })
      },
      cyclePalette: () => {
        const idx = PALETTES.findIndex((p) => p.id === get().palette)
        const next = PALETTES[(idx + 1) % PALETTES.length]
        set({ palette: next.id, theme: next.mode })
      },
      toggle: () => {
        const next: PaletteId = get().theme === 'dark' ? 'cleanroom' : 'silicon'
        const spec = getPaletteSpec(next)
        set({ palette: spec.id, theme: spec.mode })
      },
    }),
    { name: 'tracewise-theme-v3' },
  ),
)

export function applyTheme(theme: Theme, palette: PaletteId = theme === 'light' ? 'cleanroom' : 'silicon') {
  document.documentElement.dataset.theme = theme
  document.documentElement.dataset.palette = palette
}
