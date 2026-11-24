/**
 * Gate for src/content/algorithms/<id>.json.
 *   npx tsx scripts/verify-algos.mts [ids...] [--no-run] [--no-links] [--fix]
 * Checks shape against the catalog, runs the Python, JavaScript and C++ programs and requires identical output,
 * and checks every learn/practice link live (YouTube via oEmbed). --fix drops dead links and rewrites YouTube titles.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ALGORITHMS } from '../src/content/algorithms/catalog.ts'
import { checkAll, checkLink } from './link-check.mts'

const args = process.argv.slice(2)
const flag = (f: string) => args.includes(f)
const only = args.filter((a) => !a.startsWith('--'))
const LANGS = ['python', 'cpp', 'java', 'javascript', 'go', 'rust'] as const
const dir = 'src/content/algorithms'
const tmp = mkdtempSync(join(tmpdir(), 'algos-'))

type D = Record<string, any>
const problems: string[] = []
const bad = (id: string, m: string) => problems.push(`${id}: ${m}`)
let ran = 0, missing = 0

const norm = (s: string) => s.trim().split('\n').map((l) => l.trim().replace(/\s+/g, ' ')).join('\n')
function run(id: string, lang: string, code: string): string | null {
  try {
    if (lang === 'python') {
      const f = join(tmp, `${id}.py`); writeFileSync(f, code)
      return execFileSync('python3', ['-I', f], { timeout: 20000, encoding: 'utf8' })
    }
    if (lang === 'javascript') {
      const f = join(tmp, `${id}.mjs`); writeFileSync(f, code)
      return execFileSync('node', [f], { timeout: 20000, encoding: 'utf8' })
    }
    const f = join(tmp, `${id}.cpp`), out = join(tmp, id)
    writeFileSync(f, code)
    execFileSync('g++', ['-std=c++17', '-O1', '-o', out, f], { timeout: 60000, stdio: 'pipe' })
    return execFileSync(out, { timeout: 20000, encoding: 'utf8' })
  } catch (e: any) {
    bad(id, `${lang} failed: ${String(e.stderr || e.message).split('\n').slice(0, 4).join(' | ')}`)
    return null
  }
}

const files: { id: string; d: D }[] = []
for (const m of ALGORITHMS) {
  if (only.length && !only.includes(m.id)) continue
  const p = join(dir, `${m.id}.json`)
  if (!existsSync(p)) { missing++; continue }
  let d: D
  try { d = JSON.parse(readFileSync(p, 'utf8')) } catch (e) { bad(m.id, `invalid JSON ${(e as Error).message}`); continue }
  files.push({ id: m.id, d })
  if (d.id !== m.id) bad(m.id, 'id mismatch')
  for (const k of ['summary', 'intuition']) if (typeof d[k] !== 'string' || d[k].length < 60) bad(m.id, `${k} too short`)
  if (!(d.whenToUse?.length >= 3)) bad(m.id, 'whenToUse < 3')
  if (!(d.steps?.length >= 4)) bad(m.id, 'steps < 4')
  if (!(d.pitfalls?.length >= 3)) bad(m.id, 'pitfalls < 3')
  if (!d.complexity?.worst || !d.complexity?.space) bad(m.id, 'complexity incomplete')
  if (!(d.learn?.length >= 4)) bad(m.id, 'learn < 4')
  if (!(d.practice?.length >= 4)) bad(m.id, 'practice < 4')
  for (const l of LANGS) if (typeof d.code?.[l] !== 'string' || d.code[l].length < 80) bad(m.id, `code.${l} missing`)
  for (const r of d.related ?? []) if (!ALGORITHMS.some((a) => a.id === r)) bad(m.id, `related ${r} not in catalog`)

  if (!flag('--no-run')) {
    const outs = (['python', 'javascript', 'cpp'] as const).map((l) => [l, d.code?.[l] ? run(m.id, l, d.code[l]) : null] as const)
    const ok = outs.filter(([, o]) => o != null) as [string, string][]
    if (ok.length && !ok[0][1].trim()) bad(m.id, 'programs print nothing')
    for (const [l, o] of ok.slice(1)) if (norm(o) !== norm(ok[0][1])) bad(m.id, `${l} output differs from ${ok[0][0]}:\n    ${norm(ok[0][1]).slice(0, 160)}\n    vs ${norm(o).slice(0, 160)}`)
    ran++
  }
}

if (!flag('--no-links')) {
  const urls = files.flatMap(({ d }) => [...(d.learn ?? []), ...(d.practice ?? [])].map((l: D) => l.url))
  await checkAll(urls, 12)
  let dropped = 0
  for (const { id, d } of files) {
    for (const key of ['learn', 'practice']) {
      const kept: D[] = []
      for (const l of d[key] ?? []) {
        const r = await checkLink(l.url)
        if (!r.ok) { bad(id, `dead ${key} ${l.url} (${r.why})`); dropped++; continue }
        if (r.title && key === 'learn') { l.title = r.title; l.by = r.by; l.url = r.url }
        kept.push(l)
      }
      d[key] = kept
    }
    if (flag('--fix')) writeFileSync(join(dir, `${id}.json`), JSON.stringify(d, null, 2) + '\n')
  }
  console.log(`links: ${new Set(urls).size} checked, ${dropped} dead${flag('--fix') ? ' (dropped)' : ''}`)
}

console.log(`${files.length} files, ${missing} catalog ids without a file, ${ran} run`)
for (const p of problems) console.log('  ✗', p)
process.exit(problems.filter((p) => !p.includes('dead ')).length ? 1 : 0)
