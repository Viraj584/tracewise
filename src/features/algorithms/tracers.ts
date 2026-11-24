import type { Tracer } from './trace'

/** Tracer modules, one per catalog id, loaded on demand. */
const mods = import.meta.glob<{ trace: Tracer }>('./tracers/*.ts')
export const tracers: Record<string, () => Promise<{ trace: Tracer }>> = Object.fromEntries(
  Object.entries(mods).map(([p, load]) => [p.replace('./tracers/', '').replace('.ts', ''), load]),
)
export const hasTracer = (id: string) => id in tracers
