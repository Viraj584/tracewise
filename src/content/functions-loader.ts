import { useEffect, useState } from 'react'
import type { LanguageFunctionReference } from './functions-types'

const modules = import.meta.glob<{ default: LanguageFunctionReference }>('./functions/*.json')
const cache = new Map<string, LanguageFunctionReference>()
const pending = new Map<string, Promise<LanguageFunctionReference>>()

export async function loadLanguageFunctions(langId?: string): Promise<LanguageFunctionReference | null> {
  if (!langId) return null
  const cached = cache.get(langId)
  if (cached) return cached
  const load = modules[`./functions/${langId}.json`]
  if (!load) return null

  let request = pending.get(langId)
  if (!request) {
    request = load().then(({ default: reference }) => {
      cache.set(langId, reference)
      return reference
    }).finally(() => pending.delete(langId))
    pending.set(langId, request)
  }
  return request
}

export async function loadAllLanguageFunctions(): Promise<LanguageFunctionReference[]> {
  const references = await Promise.all(Object.keys(modules).map(path =>
    loadLanguageFunctions(path.slice('./functions/'.length, -'.json'.length)),
  ))
  return references.filter(ref => ref !== null).sort((a, b) => a.langName.localeCompare(b.langName, 'en'))
}

/** Undefined while loading, null when the requested reference is unavailable. */
export function useLanguageFunctions(langId?: string): LanguageFunctionReference | null | undefined {
  const [result, setResult] = useState<{ id: string; reference: LanguageFunctionReference | null }>()
  useEffect(() => {
    if (!langId) return
    let active = true
    const finish = (reference: LanguageFunctionReference | null) => {
      if (active) setResult({ id: langId, reference })
    }
    void loadLanguageFunctions(langId).then(finish, () => finish(null))
    return () => { active = false }
  }, [langId])

  if (!langId || !modules[`./functions/${langId}.json`]) return null
  return cache.get(langId) ?? (result?.id === langId ? result.reference : undefined)
}
