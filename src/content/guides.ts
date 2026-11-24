import { useEffect, useState } from 'react'
import type { SubjectGuide } from './schema'

// Guides are ~1 MB of text, so they load on demand in their own chunk.
let all: Promise<Record<string, SubjectGuide>> | null = null
const load = () => (all ??= import('./guides.json').then((m) => m.default as unknown as Record<string, SubjectGuide>))

/** The completion guide for a subject key, or null while loading / if none exists yet. */
export function useGuide(key: string) {
  const [g, setG] = useState<SubjectGuide | null>(null)
  useEffect(() => {
    let live = true
    load().then((m) => live && setG(m[key] ?? null))
    return () => {
      live = false
    }
  }, [key])
  return g
}

/** Progress key for one "done when" criterion. Separate prefix so it never inflates lesson counts. */
export const criterionKey = (scope: string, stage: number, i: number) => `guide:${scope}:s${stage}:${i}`
