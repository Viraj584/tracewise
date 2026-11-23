import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'dark' | 'light'
export const useTheme = create<{ theme: Theme; toggle: () => void }>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      toggle: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
    }),
    { name: 'tracewise-theme' },
  ),
)

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
}
