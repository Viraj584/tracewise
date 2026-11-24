/**
 * Content quality gate. Run: npx tsx scripts/validate-content.ts [--only languages|roadmaps|tracks|distros|books|certs] [--ids a,b]
 * Exits 1 if any hard minimum is missed. Agents must make this pass for their files.
 */
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Book, Certification, Distro, Language, ProjectIdea, Roadmap, Stage, Track } from '../src/content/schema'
import { VISUAL_IDS } from '../src/content/schema'

const root = path.resolve(import.meta.dirname, '..', 'src', 'content')
const args = process.argv.slice(2)
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null
const ids = args.includes('--ids') ? new Set(args[args.indexOf('--ids') + 1].split(',')) : null
const problems: string[] = []
const fail = (where: string, msg: string) => problems.push(`${where}: ${msg}`)

const sentences = (s: string) => (s.match(/[.!?](\s|$)/g) ?? []).length
/** ≥ 2 sentences and ≥ min chars, or one long sentence of ≥ 1.5 × min (detailed single sentences are fine). */
const rich = (s: string, min: number) => (s.length >= min && sentences(s) >= 2) || s.length >= min * 1.5

function checkStages(where: string, stages: Stage[], o: { minLessons: number; minTopics: number; snippetRatio: number }) {
  let snippets = 0
  let lessons = 0
  stages.forEach((s, i) => {
    const w = `${where} stage ${i + 1} "${s.title}"`
    if (s.lessons.length < o.minLessons) fail(w, `${s.lessons.length} lessons, need ≥ ${o.minLessons}`)
    if (s.goal.length < 40) fail(w, 'goal too short (< 40 chars)')
    if (s.checkpoint.length < 80) fail(w, 'checkpoint too short (< 80 chars); describe a concrete mini-project')
    const seen = new Set<string>()
    for (const l of s.lessons) {
      lessons++
      const lw = `${w} lesson "${l.title}"`
      if (seen.has(l.id)) fail(lw, 'duplicate lesson id')
      seen.add(l.id)
      if (!rich(l.summary, 220)) fail(lw, `summary must be ≥ 2 sentences and ≥ 220 chars (has ${l.summary.length})`)
      if (l.topics.length < o.minTopics) fail(lw, `${l.topics.length} topics, need ≥ ${o.minTopics}`)
      if (!l.practice || l.practice.length < 60) fail(lw, 'needs a concrete `practice` exercise (≥ 60 chars)')
      if (l.snippet) snippets++
    }
  })
  if (lessons && snippets / lessons < o.snippetRatio) fail(where, `only ${snippets}/${lessons} lessons have snippets, need ≥ ${Math.round(o.snippetRatio * 100)}%`)
}

function checkProjects(where: string, ps: ProjectIdea[], min: number, needParts = false) {
  if (ps.length < min) fail(where, `${ps.length} projects, need ≥ ${min}`)
  const levels = new Set(ps.map((p) => p.level))
  for (const lv of ['foundation', 'core', 'advanced', 'expert']) if (!levels.has(lv as never)) fail(where, `no ${lv} project`)
  for (const p of ps) {
    const w = `${where} project "${p.title}"`
    if (!rich(p.pitch, 120)) fail(w, `pitch must be ≥ 2 sentences and ≥ 120 chars (has ${p.pitch.length})`)
    if (!p.milestones || p.milestones.length < 3) fail(w, 'needs ≥ 3 milestones')
    if (p.skills.length < 3) fail(w, 'needs ≥ 3 skills')
    if (needParts && (!p.parts || p.parts.length < 3)) fail(w, 'hardware project needs a parts list (≥ 3)')
  }
}

const load = async <T,>(file: string, key: string): Promise<T> => (await import(pathToFileURL(file).href))[key]
const visualOk = (where: string, v: string) => (VISUAL_IDS as readonly string[]).includes(v) || fail(where, `unknown visual "${v}"`)

async function main() {
  if (!only || only === 'languages') {
    const dir = path.join(root, 'languages')
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== 'index.ts')) {
      const l = await load<Language>(path.join(dir, f), 'language')
      if (ids && !ids.has(l.id)) continue
      const w = `language ${l.id}`
      if (l.stages.length !== 4) fail(w, `${l.stages.length} stages, need exactly 4`)
      checkStages(w, l.stages, { minLessons: 6, minTopics: 4, snippetRatio: 0.6 })
      checkProjects(w, l.projects, 10)
      if (l.books.length < 2) fail(w, 'needs ≥ 2 books')
      if (l.resources.length < 2) fail(w, 'needs ≥ 2 resources')
      if (l.hello.code.split('\n').length < 1) fail(w, 'hello snippet missing')
      visualOk(w, l.visual)
    }
  }
  if (!only || only === 'tracks') {
    const dir = path.join(root, 'tracks')
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.ts'))) {
      const mod = await import(pathToFileURL(path.join(dir, f)).href)
      for (const t of Object.values(mod) as Track[]) {
        if (ids && !ids.has(t.id)) continue
        const w = `track ${t.id}`
        checkStages(w, t.stages, { minLessons: 6, minTopics: 4, snippetRatio: t.id === 'hardware' ? 0.25 : 0.5 })
        checkProjects(w, t.projects, t.id === 'hardware' ? 15 : 10, t.id === 'hardware')
        if ((t.id === 'linux' || t.id === 'git') && (t.cheatsheet?.length ?? 0) < 30) fail(w, 'cheatsheet needs ≥ 30 rows')
        visualOk(w, t.visual)
      }
    }
  }
  if (!only || only === 'distros') {
    const distros = await load<Distro[]>(path.join(root, 'linux', 'distros.ts'), 'distros')
    if (distros.length < 18) fail('distros', `${distros.length} distros, need ≥ 18`)
    for (const d of distros) {
      if (ids && !ids.has(d.id)) continue
      const w = `distro ${d.id}`
      if (d.mastery.length < 3) fail(w, 'needs 3 mastery stages')
      checkStages(w, [d.install, ...d.mastery], { minLessons: 5, minTopics: 3, snippetRatio: 0.4 })
      if (d.cheatsheet.length < 12) fail(w, 'cheatsheet needs ≥ 12 rows')
      checkProjects(w, d.projects, 3)
    }
  }
  if (!only || only === 'roadmaps') {
    const dir = path.join(root, 'roadmaps')
    const certIds = new Set((await load<Certification[]>(path.join(root, 'certifications.ts'), 'certifications').catch(() => [])).map((c) => c.id))
    const bookIds = new Set((await load<Book[]>(path.join(root, 'books.ts'), 'books').catch(() => [])).map((b) => b.id))
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.ts'))) {
      const r = await load<Roadmap>(path.join(dir, f), 'roadmap')
      if (ids && !ids.has(r.id)) continue
      const w = `roadmap ${r.id}`
      if (r.nodes.length < 20) fail(w, `${r.nodes.length} nodes, need ≥ 20`)
      const nids = new Set(r.nodes.map((n) => n.id))
      for (const n of r.nodes) {
        const nw = `${w} node "${n.title}"`
        if (!rich(n.summary, 160)) fail(nw, `summary must be ≥ 2 sentences, ≥ 160 chars (has ${n.summary.length})`)
        if (n.topics.length < 4) fail(nw, `${n.topics.length} topics, need ≥ 4`)
        if (!n.resources?.length) fail(nw, 'needs ≥ 1 resource')
        for (const d of n.dependsOn) if (!nids.has(d)) fail(nw, `dependsOn unknown node "${d}"`)
      }
      checkProjects(w, r.projects, 8)
      for (const c of r.certifications) if (certIds.size && !certIds.has(c)) fail(w, `unknown certification "${c}"`)
      for (const b of r.books) if (bookIds.size && !bookIds.has(b)) fail(w, `unknown book "${b}"`)
      if (r.books.length < 4) fail(w, 'needs ≥ 4 books')
      visualOk(w, r.visual)
    }
  }
  if (!only || only === 'books') {
    const books = await load<Book[]>(path.join(root, 'books.ts'), 'books')
    if (books.length < 120) fail('books', `${books.length} books, need ≥ 120`)
    for (const b of books) if (b.why.length < 80) fail(`book ${b.id}`, '`why` too short (< 80 chars)')
  }
  if (!only || only === 'certs') {
    const certs = await load<Certification[]>(path.join(root, 'certifications.ts'), 'certifications')
    if (certs.length < 45) fail('certifications', `${certs.length}, need ≥ 45`)
    for (const c of certs) if (c.why.length < 100) fail(`cert ${c.id}`, '`why` too short (< 100 chars)')
  }

  if (problems.length) {
    const byTarget = new Map<string, number>()
    for (const p of problems) {
      const k = p.split(' ').slice(0, 2).join(' ').replace(/:$/, '')
      byTarget.set(k, (byTarget.get(k) ?? 0) + 1)
    }
    console.log(`✗ ${problems.length} problems\n`)
    console.log([...byTarget].map(([k, n]) => `  ${k}: ${n}`).join('\n'))
    console.log('\nFirst 60:\n' + problems.slice(0, 60).join('\n'))
    process.exit(1)
  }
  console.log('✓ content passes')
}
main()
