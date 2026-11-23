import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Local progress store. Keys are namespaced strings:
 *   lang:<id>:s<stageIdx>:<lessonId>   distro:<id>:s<stageIdx>:<lessonId>   track:<id>:s<stageIdx>:<lessonId>  (use lessonKey())
 *   roadmap:<id>:<nodeId>          coa:<chapter>:<section>          project:<scope>:<projectId>
 */
interface ProgressState {
  done: Record<string, number> // key -> completedAt (ms)
  isDone: (key: string) => boolean
  toggle: (key: string) => void
  set: (key: string, value: boolean) => void
  countPrefix: (prefix: string) => number
  exportJSON: () => string
  importJSON: (json: string) => void
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      done: {},
      isDone: (key) => key in get().done,
      toggle: (key) => get().set(key, !(key in get().done)),
      set: (key, value) =>
        set((s) => {
          const done = { ...s.done }
          if (value) done[key] = Date.now()
          else delete done[key]
          return { done }
        }),
      countPrefix: (prefix) => Object.keys(get().done).filter((k) => k.startsWith(prefix)).length,
      exportJSON: () => JSON.stringify({ version: 1, done: get().done }, null, 2),
      importJSON: (json) => {
        const parsed = JSON.parse(json) as { done?: Record<string, number> }
        if (parsed && typeof parsed.done === 'object') set({ done: parsed.done })
      },
    }),
    { name: 'tracewise-progress', version: 1 },
  ),
)

/** Canonical progress key for a lesson in a staged curriculum. scope: 'lang:rust' | 'track:git' | 'distro:arch' */
export const lessonKey = (scope: string, stageIdx: number, lessonId: string) => `${scope}:s${stageIdx}:${lessonId}`
/** DOM anchor id for a lesson. */
export const lessonAnchor = (stageIdx: number, lessonId: string) => `s${stageIdx}-${lessonId}`
