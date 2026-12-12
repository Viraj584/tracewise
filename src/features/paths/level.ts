import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Level } from '@/content/schema'

export const levels: Record<Level, string> = {
  foundation: 'Beginner',
  core: 'Core',
  advanced: 'Advanced',
  expert: 'Expert',
}

interface Starts {
  levels: Record<string, Level>
  choose: (id: string, level: Level) => void
}

const useStarts = create<Starts>()(persist(
  (set) => ({
    levels: {},
    choose: (id, level) => set((state) => ({ levels: { ...state.levels, [id]: level } })),
  }),
  { name: 'tracewise-starting-levels' },
))

export function usePathLevel(id: string) {
  const stored = useStarts((s) => s.levels[id])
  const choose = useStarts((s) => s.choose)
  const level: Level = Object.hasOwn(levels, stored) ? stored : 'foundation'
  return [level, (next: Level) => choose(id, next)] as const
}
