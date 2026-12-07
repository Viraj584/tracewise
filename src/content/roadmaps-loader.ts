import { useEffect, useState } from 'react'
import type { Roadmap } from './schema'

const roadmapMods = import.meta.glob<{ roadmap: Roadmap }>('./roadmaps/*.ts')
const cache = new Map<string, Roadmap | null>()
let allPromise: Promise<Roadmap[]> | null = null

export async function loadRoadmap(id?: string): Promise<Roadmap | null> {
  if (!id) return null
  if (cache.has(id)) return cache.get(id) ?? null
  const loader = roadmapMods[`./roadmaps/${id}.ts`]
  if (!loader) {
    cache.set(id, null)
    return null
  }
  const mod = await loader()
  const rm = mod.roadmap ?? null
  cache.set(id, rm)
  return rm
}

export function loadAllRoadmaps(): Promise<Roadmap[]> {
  return (allPromise ??= Promise.all(
    Object.entries(roadmapMods).map(async ([path, load]) => {
      const id = path.replace('./roadmaps/', '').replace('.ts', '')
      if (cache.has(id)) return cache.get(id)
      const mod = await load()
      const rm = mod.roadmap ?? null
      cache.set(id, rm)
      return rm
    }),
  ).then((list) => list.filter((r): r is Roadmap => Boolean(r)).sort((a, b) => a.title.localeCompare(b.title))))
}

/** Lazy-load one full roadmap (~40 kB) on demand. */
export function useRoadmap(id?: string | null) {
  const [rm, setRm] = useState<Roadmap | null | undefined>(() => (id && cache.has(id) ? cache.get(id) : id ? undefined : null))
  useEffect(() => {
    if (!id) {
      setRm(null)
      return
    }
    let alive = true
    if (cache.has(id)) {
      setRm(cache.get(id) ?? null)
      return
    }
    setRm(undefined)
    void loadRoadmap(id).then((r) => {
      if (alive) setRm(r)
    })
    return () => {
      alive = false
    }
  }, [id])
  return rm
}
