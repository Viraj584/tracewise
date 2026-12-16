import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function sanitizeDoneMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Backup data must be an object of progress keys.')
  }
  const clean: Record<string, number> = {}
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k) || typeof k !== 'string' || !k.trim()) continue
    const ts = typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : Date.now()
    clean[k] = ts
  }
  return clean
}

function parseBackupPayload(json: string): Record<string, number> {
  if (json.length > 5_000_000) throw new Error('Backup file is larger than 5 MB.')
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    throw new Error('Could not parse JSON backup.')
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid Tracewise backup format.')
  }
  const obj = parsed as Record<string, unknown>
  if ('done' in obj) return sanitizeDoneMap(obj.done)
  return sanitizeDoneMap(obj)
}

/**
 * Local progress store. Keys are namespaced strings:
 *   lang:<id>:s<stageIdx>:<lessonId>   distro:<id>:s<stageIdx>:<lessonId>   track:<id>:s<stageIdx>:<lessonId>  (use lessonKey())
 *   roadmap:<id>:<nodeId>   coa:<chapter>:<section>   algo:<id>   project:<scope>:<projectId>
 *   guide:<scope>:s<stageIdx>:<idx>   cert:plan:<id>   cert:earned:<id>
 */
interface ProgressState {
  done: Record<string, number> // key -> completedAt (ms)
  isDone: (key: string) => boolean
  toggle: (key: string) => void
  set: (key: string, value: boolean) => void
  countPrefix: (prefix: string) => number
  exportJSON: () => string
  importJSON: (json: string, mode?: 'replace' | 'merge') => number
  reset: () => void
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
      exportJSON: () =>
        JSON.stringify(
          {
            app: 'tracewise',
            version: 1,
            exportedAt: new Date().toISOString(),
            done: get().done,
          },
          null,
          2,
        ),
      importJSON: (json, mode = 'replace') => {
        const incoming = parseBackupPayload(json)
        if (mode === 'merge') {
          const merged = { ...get().done }
          for (const [k, v] of Object.entries(incoming)) {
            merged[k] = Math.max(merged[k] ?? 0, v)
          }
          set({ done: merged })
          return Object.keys(incoming).length
        }
        set({ done: incoming })
        return Object.keys(incoming).length
      },
      reset: () => set({ done: {} }),
    }),
    { name: 'tracewise-progress', version: 1 },
  ),
)

/** Canonical progress key for a lesson in a staged curriculum. scope: 'lang:rust' | 'track:git' | 'distro:arch' */
export const lessonKey = (scope: string, stageIdx: number, lessonId: string) => `${scope}:s${stageIdx}:${lessonId}`
/** DOM anchor id for a lesson. */
export const lessonAnchor = (stageIdx: number, lessonId: string) => `s${stageIdx}-${lessonId}`
/** Progress keys for certifications (planned vs earned). */
export const certPlanKey = (id: string) => `cert:plan:${id}`
export const certEarnedKey = (id: string) => `cert:earned:${id}`

/** Map any stored progress key back to a navigable route + readable label. */
export function resolveProgressKey(k: string): { label: string; category: string; href: string } {
  const parts = k.split(':')
  const clean = (s: string) => s.replace(/-/g, ' ')
  if (parts[0] === 'lang' && parts.length >= 4) {
    return { category: parts[1], label: clean(parts.slice(3).join(':')), href: `/languages/${parts[1]}#${parts[2]}-${parts.slice(3).join(':')}` }
  }
  if (parts[0] === 'distro' && parts.length >= 4) {
    return { category: parts[1], label: clean(parts.slice(3).join(':')), href: `/linux/${parts[1]}#${parts[2]}-${parts.slice(3).join(':')}` }
  }
  if (parts[0] === 'track' && parts.length >= 4) {
    const base = parts[1] === 'linux' ? '/linux' : parts[1] === 'git' ? '/git' : parts[1] === 'hardware' ? '/hardware' : '/dsa'
    return { category: parts[1], label: clean(parts.slice(3).join(':')), href: `${base}#${parts[2]}-${parts.slice(3).join(':')}` }
  }
  if (parts[0] === 'roadmap' && parts.length >= 3) {
    if (parts[1].startsWith('custom-')) {
      const customId = parts[1].slice('custom-'.length)
      return { category: clean(customId), label: clean(parts.slice(2).join(':')), href: `/roadmaps/custom/${customId}` }
    }
    return { category: clean(parts[1]), label: clean(parts.slice(2).join(':')), href: `/roadmaps/${parts[1]}/${parts.slice(2).join(':')}` }
  }
  if (parts[0] === 'roadmap-topic' && parts.length >= 4) {
    return { category: clean(parts[1]), label: `${clean(parts[2])} · topic ${Number(parts[3]) + 1}`, href: `/roadmaps/${parts[1]}/${parts[2]}` }
  }
  if (parts[0] === 'coa' && parts.length >= 3) {
    return { category: 'COA', label: clean(parts.slice(2).join(':')), href: `/coa/${parts[1]}/${parts.slice(2).join(':')}` }
  }
  if (parts[0] === 'fn' && parts.length >= 3) {
    return {
      category: `${clean(parts[1])} function`,
      label: clean(parts.slice(2).join(':')),
      href: `/functions/${parts[1]}#fn-${parts.slice(2).join(':')}`,
    }
  }
  if (parts[0] === 'algo' && parts.length >= 2) {
    return { category: 'Algorithm', label: clean(parts[1]), href: `/dsa/algorithms/${parts[1]}` }
  }
  if (parts[0] === 'project' && parts.length >= 4) {
    const scope = `${parts[1]}:${parts[2]}`
    return { category: 'Project', label: clean(parts.slice(3).join(':')), href: `/projects?source=${encodeURIComponent(scope)}#${parts[2]}-${parts.slice(3).join(':')}` }
  }
  if (parts[0] === 'cert' && parts.length >= 3) {
    return { category: parts[1] === 'earned' ? 'Cert earned' : 'Cert planned', label: clean(parts[2]), href: `/certifications#${parts[2]}` }
  }
  if (parts[0] === 'guide' && parts.length >= 4) {
    const scopeKind = parts[1]
    const scopeId = parts[2]
    const href =
      scopeKind === 'lang'
        ? `/languages/${scopeId}`
        : scopeKind === 'roadmap'
          ? `/roadmaps/${scopeId}`
          : scopeKind === 'distro'
            ? `/linux/${scopeId}`
            : scopeKind === 'track'
              ? `/${scopeId}`
              : '/coa'
    return { category: 'Exit check', label: `${clean(scopeId || scopeKind)} · stage ${Number(parts[3]?.replace('s', '') ?? 0) + 1}`, href }
  }
  return { category: parts[0] ?? 'study', label: clean(parts.at(-1) ?? k), href: '/' }
}
