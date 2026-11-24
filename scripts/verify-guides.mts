/**
 * Completion guides gate.
 *   npx tsx scripts/verify-guides.mts --dry tasks/guides/x.json   shape check against the real curricula (offline)
 *   npx tsx scripts/verify-guides.mts tasks/guides/*.json         + live link check, merge into src/content/guides.json
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Distro, GuideLink, Language, Roadmap, SubjectGuide, Track } from '../src/content/schema'
import { checkAll, checkLink } from './link-check.mts'

const root = path.resolve(import.meta.dirname, '..')
const args = process.argv.slice(2)
const dry = args.includes('--dry')
const files = args.filter((a) => !a.startsWith('--'))
const imp = async (p: string) => import(pathToFileURL(path.join(root, p)).href)

// expected stage counts per key
const expected = new Map<string, { stages: number; nodes?: string[] }>()
for (const f of readdirSync(path.join(root, 'src/content/languages')).filter((f) => f.endsWith('.ts') && f !== 'index.ts')) {
  const l: Language = (await imp(`src/content/languages/${f}`)).language
  expected.set(`lang:${l.id}`, { stages: l.stages.length })
}
for (const f of readdirSync(path.join(root, 'src/content/tracks'))) for (const t of Object.values(await imp(`src/content/tracks/${f}`)) as Track[]) expected.set(`track:${t.id}`, { stages: t.stages.length })
for (const d of (await imp('src/content/linux/distros.ts')).distros as Distro[]) expected.set(`distro:${d.id}`, { stages: 1 + d.mastery.length })
for (const f of readdirSync(path.join(root, 'src/content/roadmaps'))) {
  const r: Roadmap = (await imp(`src/content/roadmaps/${f}`)).roadmap
  expected.set(`roadmap:${r.id}`, { stages: -1, nodes: r.nodes.map((n) => n.id) })
}
expected.set('coa', { stages: 15 })

const errs: string[] = []
const input: Record<string, SubjectGuide> = {}
const links = (g: SubjectGuide): GuideLink[] => [...g.stages.flatMap((s) => s.learn), ...g.expert.learn]
for (const f of files) {
  const data = JSON.parse(readFileSync(f, 'utf8')) as Record<string, SubjectGuide>
  for (const [k, g] of Object.entries(data)) {
    const w = `${path.basename(f)} ${k}`
    const exp = expected.get(k)
    if (!exp) { errs.push(`${w}: unknown key`); continue }
    if (exp.nodes) {
      if (!g.phases || g.phases.length < 4 || g.phases.length > 6) errs.push(`${w}: needs 4–6 phases`)
      const covered = (g.phases ?? []).flatMap((p) => p.nodes)
      const missing = exp.nodes.filter((n) => !covered.includes(n))
      const extra = covered.filter((n) => !exp.nodes!.includes(n))
      if (missing.length) errs.push(`${w}: phases miss nodes ${missing.join(',')}`)
      if (extra.length) errs.push(`${w}: phases name unknown nodes ${extra.join(',')}`)
      if (covered.length !== new Set(covered).size) errs.push(`${w}: a node appears in two phases`)
      if (g.stages?.length !== g.phases?.length) errs.push(`${w}: stages must match phases (${g.stages?.length} vs ${g.phases?.length})`)
    } else if (g.stages?.length !== exp.stages) errs.push(`${w}: ${g.stages?.length} stages, curriculum has ${exp.stages}`)
    for (const [i, s] of (g.stages ?? []).entries()) {
      const sw = `${w} stage ${i + 1}`
      if (!(s.hours > 0)) errs.push(`${sw}: hours`)
      if ((s.learn?.length ?? 0) < 2) errs.push(`${sw}: needs ≥ 2 learn links`)
      if ((s.steps?.length ?? 0) < 4) errs.push(`${sw}: needs ≥ 4 steps`)
      if ((s.doneWhen?.length ?? 0) < 3) errs.push(`${sw}: needs ≥ 3 doneWhen`)
    }
    if (!g.approach || !g.weekly || !(g.totalHours > 0)) errs.push(`${w}: approach/weekly/totalHours`)
    if ((g.expert?.steps?.length ?? 0) < 5 || (g.expert?.signals?.length ?? 0) < 4 || (g.expert?.learn?.length ?? 0) < 2 || !g.expert?.meaning) errs.push(`${w}: expert section thin`)
    if ((g.pitfalls?.length ?? 0) < 3) errs.push(`${w}: needs ≥ 3 pitfalls`)
    for (const l of links(g)) if (!l?.url?.startsWith('https://') || !l.title || !['read', 'watch', 'do', 'course'].includes(l.kind)) errs.push(`${w}: bad link ${JSON.stringify(l).slice(0, 120)}`)
    input[k] = g
  }
}
if (errs.length) { console.log(`✗ ${errs.length} problems\n` + errs.slice(0, 60).join('\n')); process.exit(1) }
console.log(`shape ok: ${Object.keys(input).length} guides, ${Object.values(input).flatMap(links).length} links`)
if (dry) process.exit(0)

await checkAll(Object.values(input).flatMap(links).map((l) => l.url))
const out = path.join(root, 'src/content/guides.json')
const merged: Record<string, SubjectGuide> = JSON.parse(readFileSync(out, 'utf8'))
const dropped: string[] = []
const soft: string[] = []
const thin: string[] = []
const fix = async (k: string, list: GuideLink[]) => {
  const kept: GuideLink[] = []
  for (const l of list) {
    const r = await checkLink(l.url)
    if (!r.ok) { dropped.push(`${k}  ${l.url}  (${r.why})  "${l.title}"`); continue }
    if (r.soft) soft.push(`${k}  ${l.url}  (${r.why})`)
    kept.push(r.title ? { ...l, url: r.url, title: r.title, by: r.by } : l)
  }
  return kept
}
for (const [k, g] of Object.entries(input)) {
  for (const [i, s] of g.stages.entries()) {
    s.learn = await fix(k, s.learn)
    if (s.learn.length < 1) thin.push(`${k} stage ${i + 1}`)
  }
  g.expert.learn = await fix(k, g.expert.learn)
  merged[k] = g
}
writeFileSync(out, JSON.stringify(Object.fromEntries(Object.entries(merged).sort(([a], [b]) => a.localeCompare(b)))) + '\n')
writeFileSync(path.join(root, 'tasks/guides/verify-log.txt'), `DROPPED ${dropped.length}\n${dropped.join('\n')}\n\nSOFT ${soft.length}\n${soft.join('\n')}\n\nNO LINKS LEFT ${thin.length}\n${thin.join('\n')}\n`)
console.log(`merged ${Object.keys(input).length} guides; dropped ${dropped.length} links; soft ${soft.length}; stages left without links ${thin.length} (tasks/guides/verify-log.txt)`)
