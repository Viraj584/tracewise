/** Depth gate for COA Part 2. Run: npx tsx scripts/check-machine.ts [chapter-id,...] */
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Chapter } from '../src/features/coa/guide/types'
import { SCENE_IDS } from '../src/features/coa/scenes/ids'

const dir = path.resolve(import.meta.dirname, '..', 'src/features/coa/guide/machine')
const only = process.argv[2] ? new Set(process.argv[2].split(',')) : null
const problems: string[] = []
const sentences = (s: string) => (s.match(/[.!?](\s|$)/g) ?? []).length
const usedScenes = new Set<string>()
for (const f of readdirSync(dir).filter((f) => f.endsWith('.ts'))) {
  const c: Chapter = (await import(pathToFileURL(path.join(dir, f)).href)).chapter
  if (!c) { problems.push(`${f}: no \`chapter\` export`); continue }
  c.sections.forEach((s) => s.scene && usedScenes.add(s.scene))
  if (only && !only.has(c.id)) continue
  const w = `chapter ${c.id}`
  if (c.sections.length < 6) problems.push(`${w}: ${c.sections.length} sections, need ≥ 6`)
  const ids = new Set<string>()
  for (const s of c.sections) {
    const sw = `${w} section "${s.id}"`
    if (ids.has(s.id)) problems.push(`${sw}: duplicate id`)
    ids.add(s.id)
    if (s.paragraphs.length < 4) problems.push(`${sw}: ${s.paragraphs.length} paragraphs, need ≥ 4`)
    s.paragraphs.forEach((p, i) => { if (sentences(p) < 3 || p.length < 280) problems.push(`${sw}: paragraph ${i + 1} thin (needs ≥ 3 sentences, ≥ 280 chars)`) })
    if (s.rules.length < 4) problems.push(`${sw}: ${s.rules.length} rules, need ≥ 4`)
    if (s.example.length < 200 || !/\d/.test(s.example)) problems.push(`${sw}: example needs real numbers and ≥ 200 chars`)
    if (s.practice.length < 3) problems.push(`${sw}: ${s.practice.length} practice items, need ≥ 3`)
    s.practice.forEach(([q, a]) => { if (a.length < 80) problems.push(`${sw}: answer to "${q.slice(0, 40)}…" too short`) })
    if (s.scene && !(SCENE_IDS as readonly string[]).includes(s.scene)) problems.push(`${sw}: unknown scene "${s.scene}"`)
  }
}
if (!only) for (const id of SCENE_IDS) if (!usedScenes.has(id)) problems.push(`scene "${id}" not used by any section`)
if (problems.length) { console.log(`✗ ${problems.length} problems\n` + problems.slice(0, 80).join('\n')); process.exit(1) }
console.log('✓ machine chapters pass')
