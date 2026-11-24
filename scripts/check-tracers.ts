/**
 * Gate for src/features/algorithms/tracers/<id>.ts
 *   npx tsx scripts/check-tracers.ts [ids...]
 * Runs each tracer and validates every frame against the contract in src/features/algorithms/trace.ts.
 */
import { readdirSync } from 'node:fs'
import { ALGORITHMS } from '../src/content/algorithms/catalog.ts'

const only = process.argv.slice(2)
const dir = 'src/features/algorithms/tracers'
const TONES = new Set(['active', 'compare', 'swap', 'frontier', 'visited', 'done', 'found', 'muted'])
const ids = readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)).filter((id) => !only.length || only.includes(id))
const catalog = new Set(ALGORITHMS.map((a) => a.id))
let failed = 0

for (const id of ids) {
  const errs: string[] = []
  const e = (m: string) => errs.length < 8 && errs.push(m)
  if (!catalog.has(id)) e('file name is not a catalog id')
  try {
    const { trace } = await import(`../${dir}/${id}.ts`)
    const t = trace()
    if (!t.input) e('missing input')
    if (!(t.pseudo?.length >= 4 && t.pseudo.length <= 16)) e(`pseudo has ${t.pseudo?.length} lines (want 4–16)`)
    if (!(t.frames?.length >= 8)) e(`only ${t.frames?.length} frames (want ≥ 8)`)
    if (t.frames?.length > 400) e(`${t.frames.length} frames is too many (≤ 400); use a smaller input`)
    t.frames?.forEach((f: any, k: number) => {
      const at = `frame ${k}`
      if (typeof f.note !== 'string' || f.note.length < 12) e(`${at}: note missing or too short`)
      if (f.line !== undefined && (f.line < 0 || f.line >= t.pseudo.length)) e(`${at}: line ${f.line} out of range`)
      if (!f.arrays && !f.grid && !f.graph) e(`${at}: no layer to draw`)
      for (const a of f.arrays ?? []) {
        const n = a.values.length
        if (n > 24) e(`${at}: array "${a.label}" has ${n} cells (≤ 24)`)
        for (const [i, tone] of Object.entries(a.tones ?? {})) { if (+i < 0 || +i >= n) e(`${at}: ${a.label} tone index ${i} out of range`); if (!TONES.has(tone as string)) e(`${at}: bad tone ${tone}`) }
        for (const [p, i] of Object.entries(a.pointers ?? {})) if ((i as number) < 0 || (i as number) > n) e(`${at}: pointer ${p}=${i} out of range`)
        if (a.ids && a.ids.length !== n) e(`${at}: ids length ≠ values length`)
        if (a.ids && new Set(a.ids).size !== a.ids.length) e(`${at}: ids not unique`)
        if (a.bars && a.values.some((v: unknown) => typeof v !== 'number' && v !== null)) e(`${at}: bars need numeric values`)
        for (const r of a.ranges ?? []) if (r.from < 0 || r.to >= n || r.from > r.to || !TONES.has(r.tone)) e(`${at}: bad range ${JSON.stringify(r)}`)
      }
      if (f.grid) {
        const g = f.grid, R = g.cells.length, C = g.cells[0]?.length ?? 0
        if (R > 18 || C > 18) e(`${at}: grid ${R}×${C} too big (≤ 18×18)`)
        for (const [key, tone] of Object.entries(g.tones ?? {})) { const [r, c] = key.split(',').map(Number); if (!(r >= 0 && r < R && c >= 0 && c < C)) e(`${at}: grid tone ${key} out of range`); if (!TONES.has(tone as string)) e(`${at}: bad tone ${tone}`) }
        if (g.rowLabels && g.rowLabels.length !== R) e(`${at}: rowLabels length`)
        if (g.colLabels && g.colLabels.length !== C) e(`${at}: colLabels length`)
      }
      if (f.graph) {
        const g = f.graph, ns = new Set(g.nodes.map((n: any) => n.id))
        if (g.nodes.length > 20) e(`${at}: ${g.nodes.length} nodes (≤ 20)`)
        for (const n of g.nodes) if (!(n.x >= 0 && n.x <= 100 && n.y >= 0 && n.y <= 100)) e(`${at}: node ${n.id} outside 0..100`)
        const ek = new Set(g.edges.map((x: any) => `${x.from}-${x.to}`))
        for (const x of g.edges) if (!ns.has(x.from) || !ns.has(x.to)) e(`${at}: edge ${x.from}-${x.to} to unknown node`)
        for (const [n, tone] of Object.entries(g.nodeTones ?? {})) { if (!ns.has(n)) e(`${at}: tone for unknown node ${n}`); if (!TONES.has(tone as string)) e(`${at}: bad tone ${tone}`) }
        for (const [k, tone] of Object.entries(g.edgeTones ?? {})) { if (!ek.has(k)) e(`${at}: edgeTone ${k} matches no edge (key is from-to as written)`); if (!TONES.has(tone as string)) e(`${at}: bad tone ${tone}`) }
        for (const n of Object.keys(g.badges ?? {})) if (!ns.has(n)) e(`${at}: badge for unknown node ${n}`)
      }
    })
    const last = t.frames?.at(-1)
    if (last && !/(sorted|found|answer|result|done|final|complete|finish|return|total|empty|every|all )/i.test(last.note)) e('last frame should state the result')
    console.log(`${errs.length ? '✗' : '✓'} ${id} (${t.frames?.length} frames)`)
  } catch (err) {
    e(`threw: ${(err as Error).message}`)
    console.log(`✗ ${id}`)
  }
  errs.forEach((m) => console.log('    ', m))
  if (errs.length) failed++
}
const missing = ALGORITHMS.filter((a) => !ids.includes(a.id)).map((a) => a.id)
if (!only.length) console.log(`\n${ids.length} tracers, ${failed} failing, ${missing.length} catalog ids without a tracer`)
process.exit(failed ? 1 : 0)
