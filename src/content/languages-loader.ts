import { useEffect, useState } from 'react'
import type { Language } from './schema'

const langMods = import.meta.glob<{ language: Language }>('./languages/*.ts')
const cache = new Map<string, Language | null>()
let allPromise: Promise<Language[]> | null = null

export async function loadLanguage(id?: string): Promise<Language | null> {
  if (!id) return null
  if (cache.has(id)) return cache.get(id) ?? null
  const loader = langMods[`./languages/${id}.ts`]
  if (!loader) {
    cache.set(id, null)
    return null
  }
  const mod = await loader()
  const lang = mod.language ?? null
  cache.set(id, lang)
  return lang
}

export function loadAllLanguages(): Promise<Language[]> {
  return (allPromise ??= Promise.all(
    Object.entries(langMods).map(async ([path, load]) => {
      const id = path.replace('./languages/', '').replace('.ts', '')
      if (cache.has(id)) return cache.get(id)
      const mod = await load()
      const lang = mod.language ?? null
      cache.set(id, lang)
      return lang
    }),
  ).then((list) => list.filter((l): l is Language => Boolean(l)).sort((a, b) => a.name.localeCompare(b.name))))
}

/** Lazy-load one full language curriculum (~40 kB) on demand. */
export function useLanguage(id?: string) {
  const [lang, setLang] = useState<Language | null | undefined>(() => (id && cache.has(id) ? cache.get(id) : undefined))
  useEffect(() => {
    if (!id) {
      setLang(null)
      return
    }
    let alive = true
    if (cache.has(id)) {
      setLang(cache.get(id) ?? null)
      return
    }
    setLang(undefined)
    void loadLanguage(id).then((l) => {
      if (alive) setLang(l)
    })
    return () => {
      alive = false
    }
  }, [id])
  return lang
}
