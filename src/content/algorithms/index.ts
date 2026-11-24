import { useEffect, useState } from 'react'
import type { AlgoDetail } from '../schema'

const mods = import.meta.glob<{ default: AlgoDetail }>('./*.json')
const cache = new Map<string, AlgoDetail>()

/** Lazy-loads one algorithm write-up. `undefined` while loading, `null` if there is none yet. */
export function useAlgo(id: string): AlgoDetail | null | undefined {
  const [d, setD] = useState<AlgoDetail | null | undefined>(() => cache.get(id))
  useEffect(() => {
    const load = mods[`./${id}.json`]
    if (cache.has(id)) return setD(cache.get(id))
    if (!load) return setD(null)
    setD(undefined)
    let alive = true
    load().then((m) => {
      cache.set(id, m.default)
      if (alive) setD(m.default)
    })
    return () => {
      alive = false
    }
  }, [id])
  return d
}
export const hasAlgoDetail = (id: string) => `./${id}.json` in mods
