/**
 * Content registry. Heavy language curricula, full roadmaps, and per-subject guides are lazy-loaded per item;
 * lightweight catalogs (languageCatalog, roadmapCatalog, tracks, distros, books, certifications) load fast.
 */
import type { Book, Certification, Distro, Track } from './schema'
export { languageCatalog, type LanguageMeta } from './languages-catalog'
export { loadAllLanguages, loadLanguage, useLanguage } from './languages-loader'
export { functionCatalog, functionSearchIndex } from './functions-catalog'
export { loadAllLanguageFunctions, loadLanguageFunctions, useLanguageFunctions } from './functions-loader'
export {
  FUNCTION_CATEGORIES,
  type FunctionCatalogEntry,
  type FunctionCategory,
  type FunctionLevel,
  type FunctionParam,
  type FunctionSearchEntry,
  type LanguageFunction,
  type LanguageFunctionReference,
} from './functions-types'
export { roadmapCatalog, type RoadmapMeta, type RoadmapNodeLite } from './roadmaps-catalog'
export { loadAllRoadmaps, loadRoadmap, useRoadmap } from './roadmaps-loader'

const one = <T,>(mods: Record<string, unknown>, key: string, fallback: T): T => {
  const m = Object.values(mods)[0] as Record<string, T> | undefined
  return m?.[key] ?? fallback
}

export const distros: Distro[] = one(import.meta.glob('./linux/distros.ts', { eager: true }), 'distros', [])
export const books: Book[] = one(import.meta.glob('./books.ts', { eager: true }), 'books', [])
export const certifications: Certification[] = one(
  import.meta.glob('./certifications.ts', { eager: true }),
  'certifications',
  [],
)

const trackMods = import.meta.glob('./tracks/*.ts', { eager: true })
export const tracks: Track[] = Object.values(trackMods).flatMap((m) =>
  Object.values(m as Record<string, unknown>).filter(
    (v): v is Track => !!v && typeof v === 'object' && 'stages' in v && 'visual' in v,
  ),
)

export const byId = <T extends { id: string }>(list: T[], id?: string) => list.find((x) => x.id === id)

/** Count lessons in a staged curriculum (for progress denominators). */
export const lessonCount = (stages: { lessons: unknown[] }[]) => stages.reduce((n, s) => n + s.lessons.length, 0)
