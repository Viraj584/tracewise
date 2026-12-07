import { useEffect, useState } from 'react'
import type { SubjectGuide } from './schema'

// Each of the 110 subject guides is split into its own tiny lazy chunk (~15 kB each).
const guideMods = import.meta.glob<{ default: SubjectGuide }>('./guides/*.json')
const cache = new Map<string, SubjectGuide | null>()

async function loadGuide(key: string): Promise<SubjectGuide | null> {
  if (cache.has(key)) return cache.get(key) ?? null
  const safe = key.replace(/:/g, '__')
  const loader = guideMods[`./guides/${safe}.json`]
  if (!loader) {
    cache.set(key, null)
    return null
  }
  const mod = await loader()
  const guide = (mod.default ?? mod) as SubjectGuide
  cache.set(key, guide)
  return guide
}

/** The completion guide for a subject key, or null while loading / if none exists yet. */
export function useGuide(key: string) {
  const [g, setG] = useState<SubjectGuide | null>(() => cache.get(key) ?? null)
  useEffect(() => {
    let live = true
    void loadGuide(key).then((val) => {
      if (live) setG(val)
    })
    return () => {
      live = false
    }
  }, [key])
  return g
}

/** Progress key for one "done when" criterion. Separate prefix so it never inflates lesson counts. */
export const criterionKey = (scope: string, stage: number, i: number) => `guide:${scope}:s${stage}:${i}`
