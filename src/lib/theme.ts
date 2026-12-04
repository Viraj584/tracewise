import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeId = 'blue' | 'green' | 'purple' | 'red' | 'obsidian' | 'light' | 'ceramic'

export interface ThemeMeta {
  id: ThemeId
  name: string
  code: string
  scheme: 'dark' | 'light'
  blurb: string
  swatch: {
    mask: string
    raised: string
    copper: string
    silk: string
  }
  die: {
    interposer: string
    waferA: string
    waferB: string
    waferC: string
    accentLight: string
    copper: string
  }
}

export const THEMES: readonly ThemeMeta[] = [
  {
    id: 'blue',
    name: 'Soldermask Blue',
    code: 'FR4-BLU',
    scheme: 'dark',
    blurb: 'Deep cobalt board with etched copper',
    swatch: { mask: '#081a34', raised: '#0f274a', copper: '#d98c3b', silk: '#eaf0f8' },
    die: { interposer: '#0b2345', waferA: '#0d213d', waferB: '#153860', waferC: '#09182e', accentLight: '#68a8ff', copper: '#d98c3b' },
  },
  {
    id: 'green',
    name: 'Classic FR-4 Green',
    code: 'FR4-GRN',
    scheme: 'dark',
    blurb: 'Emerald circuit board with warm gold traces',
    swatch: { mask: '#071e16', raised: '#0d2e23', copper: '#dfa045', silk: '#ebf3ee' },
    die: { interposer: '#0a2b20', waferA: '#08241a', waferB: '#114533', waferC: '#061a13', accentLight: '#5be095', copper: '#dfa045' },
  },
  {
    id: 'purple',
    name: 'OSH Park Purple',
    code: 'OSH-PRP',
    scheme: 'dark',
    blurb: 'Royal violet soldermask with ENIG gold',
    swatch: { mask: '#170e29', raised: '#241740', copper: '#e5af4e', silk: '#f2eefb' },
    die: { interposer: '#20133a', waferA: '#1a0f30', waferB: '#321e57', waferC: '#110921', accentLight: '#b388ff', copper: '#e5af4e' },
  },
  {
    id: 'red',
    name: 'SparkFun Crimson',
    code: 'SFN-RED',
    scheme: 'dark',
    blurb: 'Deep crimson mask with bright copper leads',
    swatch: { mask: '#240b10', raised: '#36131a', copper: '#ed9f47', silk: '#faf0ee' },
    die: { interposer: '#300f16', waferA: '#290c12', waferB: '#4c1823', waferC: '#1a060a', accentLight: '#ff7b72', copper: '#ed9f47' },
  },
  {
    id: 'obsidian',
    name: 'Matte Black ENIG',
    code: 'ENIG-BLK',
    scheme: 'dark',
    blurb: 'Stealth obsidian board with 24k gold finish',
    swatch: { mask: '#0b0e13', raised: '#141922', copper: '#e5b54f', silk: '#eef1f5' },
    die: { interposer: '#12161f', waferA: '#0e1118', waferB: '#1e2633', waferC: '#080a0e', accentLight: '#9bb4d8', copper: '#e5b54f' },
  },
  {
    id: 'light',
    name: 'Fab Blueprint',
    code: 'FAB-WHT',
    scheme: 'light',
    blurb: 'Crisp drafting paper with navy silkscreen',
    swatch: { mask: '#eff3f8', raised: '#e2e9f2', copper: '#b0641b', silk: '#0e2c57' },
    die: { interposer: '#132a4f', waferA: '#0f2342', waferB: '#1c3d6b', waferC: '#0a182e', accentLight: '#7ab4ff', copper: '#d4893a' },
  },
  {
    id: 'ceramic',
    name: 'Alumina Ceramic',
    code: 'CER-CRM',
    scheme: 'light',
    blurb: 'Warm ceramic substrate with burnt copper',
    swatch: { mask: '#f5efe4', raised: '#ebe2d3', copper: '#b5561a', silk: '#261b12' },
    die: { interposer: '#2c2118', waferA: '#241a12', waferB: '#423022', waferC: '#17100b', accentLight: '#f0b878', copper: '#d67630' },
  },
] as const

const VALID_IDS = new Set<string>(THEMES.map((t) => t.id))

export function normalizeTheme(raw: unknown): ThemeId {
  if (raw === 'dark') return 'blue'
  if (typeof raw === 'string' && VALID_IDS.has(raw)) return raw as ThemeId
  return 'blue'
}

export function getThemeMeta(id: ThemeId): ThemeMeta {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]
}

interface ThemeStore {
  theme: ThemeId
  lastDark: ThemeId
  setTheme: (id: ThemeId) => void
  toggle: () => void
}

export const useTheme = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'blue',
      lastDark: 'blue',
      setTheme: (id) => {
        const next = normalizeTheme(id)
        const meta = getThemeMeta(next)
        set({ theme: next, lastDark: meta.scheme === 'dark' ? next : get().lastDark })
      },
      toggle: () => {
        const cur = getThemeMeta(get().theme)
        if (cur.scheme === 'dark') set({ theme: 'light' })
        else set({ theme: get().lastDark || 'blue' })
      },
    }),
    {
      name: 'tracewise-theme',
      version: 2,
      migrate: (persisted: unknown) => {
        const state = (persisted && typeof persisted === 'object' ? persisted : {}) as Record<string, unknown>
        const theme = normalizeTheme(state.theme)
        const meta = getThemeMeta(theme)
        const lastDark = normalizeTheme(state.lastDark ?? (meta.scheme === 'dark' ? theme : 'blue'))
        return { theme, lastDark }
      },
    },
  ),
)

export function applyTheme(theme: ThemeId) {
  const id = normalizeTheme(theme)
  const meta = getThemeMeta(id)
  document.documentElement.dataset.theme = id
  document.documentElement.dataset.scheme = meta.scheme
  const metaColor = document.querySelector('meta[name="theme-color"]')
  if (metaColor) metaColor.setAttribute('content', meta.swatch.mask)
}
