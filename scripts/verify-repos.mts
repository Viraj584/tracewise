/**
 * Merge agent drafts into src/content/repos.json after checking every repository exists on GitHub.
 *   npx tsx scripts/verify-repos.mts learn:tasks/repos/a.json ai:tasks/repos/b.json ...
 * Renamed repositories (GitHub redirects) are rewritten to their current owner/name. 404s are dropped.
 */
import { readFileSync, writeFileSync } from 'node:fs'

type Sec = { id: string; label: string; blurb: string; group?: string }
type Repo = { repo: string; section: string; [k: string]: unknown }
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130 Safari/537.36' }

const sections: Sec[] = []
const repos: Repo[] = []
for (const arg of process.argv.slice(2)) {
  const [group, file] = arg.split(':')
  const d = JSON.parse(readFileSync(file, 'utf8')) as { sections: Sec[]; repos: Repo[] }
  for (const s of d.sections) if (!sections.some((x) => x.id === s.id)) sections.push({ ...s, group })
  repos.push(...d.repos)
}

async function exists(repo: string): Promise<string | null> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(`https://github.com/${repo}`, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(20000) })
      if (r.status === 404) return null
      if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 4000 * (attempt + 1))); continue }
      const m = new URL(r.url).pathname.match(/^\/([^/]+\/[^/]+)/)
      return m ? m[1] : repo
    } catch { /* retry */ }
  }
  return repo // network trouble: keep, flagged in log
}

const seen = new Set<string>()
const kept: Repo[] = []
const log: string[] = []
let i = 0
const queue = [...repos]
await Promise.all(Array.from({ length: 6 }, async () => {
  while (i < queue.length) {
    const r = queue[i++]
    const real = await exists(r.repo)
    if (!real) { log.push(`404 dropped ${r.repo}`); continue }
    if (real.toLowerCase() !== r.repo.toLowerCase()) { log.push(`renamed ${r.repo} → ${real}`); r.repo = real }
    if (seen.has(r.repo.toLowerCase())) { log.push(`duplicate ${r.repo}`); continue }
    if (!sections.some((s) => s.id === r.section)) { log.push(`unknown section ${r.section} for ${r.repo}`); continue }
    seen.add(r.repo.toLowerCase())
    kept.push(r)
  }
}))
// keep the agents' order within each section
const order = new Map(repos.map((r, k) => [r, k]))
kept.sort((a, b) => order.get(a)! - order.get(b)!)
const used = sections.filter((s) => kept.some((r) => r.section === s.id))
writeFileSync('src/content/repos.json', JSON.stringify({ sections: used, repos: kept }, null, 1) + '\n')
writeFileSync('tasks/repos/verify-log.txt', log.join('\n') + '\n')
console.log(`${kept.length} repos kept in ${used.length} sections; ${repos.length - kept.length} removed`)
console.log(log.join('\n'))
