/**
 * Verify candidate media links and build src/content/media.json.
 *   npx tsx scripts/verify-media.mts --dry tasks/media/x.json     shape check only (offline)
 *   npx tsx scripts/verify-media.mts tasks/media/*.json           verify on the web and merge into media.json
 * YouTube links are checked through YouTube's oEmbed endpoint; their title and channel are replaced with YouTube's own.
 * Other links must answer 2xx/3xx (403/429 from bot-hostile hosts are kept but listed for review).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import type { MediaLink } from '../src/content/schema'

const args = process.argv.slice(2)
const dry = args.includes('--dry')
const files = args.filter((a) => !a.startsWith('--'))
const out = path.resolve(import.meta.dirname, '..', 'src/content/media.json')
const LEVELS = new Set(['foundation', 'core', 'advanced', 'expert'])
const MAX_VIDEOS = 4
const MAX_COURSES = 4

const shapeErrors: string[] = []
const input: Record<string, MediaLink[]> = {}
for (const f of files) {
  const data = JSON.parse(readFileSync(f, 'utf8')) as Record<string, MediaLink[]>
  for (const [key, list] of Object.entries(data)) {
    if (!/^(lang|roadmap|track|distro):[a-z0-9-]+$|^coa(:[a-z0-9-]+)?$/.test(key)) shapeErrors.push(`${f}: bad key ${key}`)
    if (!Array.isArray(list)) { shapeErrors.push(`${f}: ${key} is not an array`); continue }
    for (const m of list) {
      const w = `${f} ${key} "${m.title}"`
      if (!['course', 'video', 'playlist'].includes(m.kind)) shapeErrors.push(`${w}: bad kind`)
      if (!m.url?.startsWith('https://')) shapeErrors.push(`${w}: url must be https`)
      if (!m.title || !m.by || !m.note || typeof m.free !== 'boolean') shapeErrors.push(`${w}: missing title/by/note/free`)
      if (m.level && !LEVELS.has(m.level)) shapeErrors.push(`${w}: bad level`)
    }
    ;(input[key] ??= []).push(...list)
  }
}
if (shapeErrors.length) { console.log(shapeErrors.slice(0, 50).join('\n')); process.exit(1) }
const keys = Object.keys(input)
console.log(`shape ok: ${keys.length} keys, ${Object.values(input).flat().length} links`)
if (dry) process.exit(0)

const isYT = (u: string) => /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(u)
const ytId = (u: string) => u.match(/[?&]v=([\w-]{11})/)?.[1] ?? u.match(/youtu\.be\/([\w-]{11})/)?.[1]
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' }

async function check(m: MediaLink): Promise<{ ok: boolean; soft?: boolean; m: MediaLink; why?: string }> {
  try {
    if (isYT(m.url)) {
      const id = ytId(m.url)
      const canonical = id ? `https://www.youtube.com/watch?v=${id}` : m.url
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(canonical)}`, { signal: AbortSignal.timeout(15000) })
      if (!r.ok) return { ok: false, m, why: `youtube ${r.status}` }
      const j = (await r.json()) as { title: string; author_name: string; thumbnail_url?: string }
      return { ok: true, m: { ...m, url: canonical, title: j.title, by: j.author_name, thumb: j.thumbnail_url } }
    }
    const r = await fetch(m.url, { redirect: 'follow', headers: UA, signal: AbortSignal.timeout(20000) })
    if (r.ok) return { ok: true, m }
    if ([401, 403, 429, 999].includes(r.status)) return { ok: true, soft: true, m, why: `http ${r.status}` }
    return { ok: false, m, why: `http ${r.status}` }
  } catch (e) {
    return { ok: false, m, why: (e as Error).name }
  }
}

const existing: Record<string, MediaLink[]> = JSON.parse(readFileSync(out, 'utf8'))
const dropped: string[] = []
const soft: string[] = []
const queue = keys.flatMap((k) => input[k].map((m) => ({ k, m })))
const results = new Map<string, { k: string; r: Awaited<ReturnType<typeof check>> }[]>()
let i = 0
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (i < queue.length) {
      const { k, m } = queue[i++]
      const r = await check(m)
      ;(results.get(k) ?? results.set(k, []).get(k)!).push({ k, r })
    }
  }),
)
for (const k of keys) {
  const order = input[k]
  const res = (results.get(k) ?? []).sort((a, b) => order.indexOf(a.r.m) - order.indexOf(b.r.m))
  // append mode: links already verified for this key stay first
  const kept: MediaLink[] = [...(existing[k] ?? [])]
  const seen = new Set<string>(kept.map((m) => m.url))
  for (const { r } of res) {
    if (!r.ok) { dropped.push(`${k}  ${r.m.url}  (${r.why})  "${r.m.title}"`); continue }
    if (seen.has(r.m.url)) continue
    seen.add(r.m.url)
    if (r.soft) soft.push(`${k}  ${r.m.url}  (${r.why})`)
    kept.push(r.m)
  }
  const vids = kept.filter((m) => m.kind !== 'course').slice(0, MAX_VIDEOS)
  const courses = kept.filter((m) => m.kind === 'course').slice(0, MAX_COURSES)
  existing[k] = [...courses, ...vids]
}
const sorted = Object.fromEntries(Object.entries(existing).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync(out, JSON.stringify(sorted, null, 1) + '\n')
const thin = Object.entries(sorted).filter(([, l]) => l.filter((m) => m.kind !== 'course').length < 2 || l.filter((m) => m.kind === 'course').length < 2).map(([k, l]) => `${k} (${l.filter((m) => m.kind === 'course').length}c/${l.filter((m) => m.kind !== 'course').length}v)`)
const log = path.resolve(import.meta.dirname, '..', 'tasks/media/verify-log.txt')
writeFileSync(log, `DROPPED ${dropped.length}\n${dropped.join('\n')}\n\nSOFT ${soft.length}\n${soft.join('\n')}\n\nTHIN ${thin.length}\n${thin.join('\n')}\n`)
console.log(`kept ${Object.values(sorted).flat().length} links in ${Object.keys(sorted).length} keys; dropped ${dropped.length}; soft ${soft.length}; thin keys ${thin.length} (see tasks/media/verify-log.txt)`)
