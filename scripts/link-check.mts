/** Shared live link check. YouTube via oEmbed (returns the real title/channel); others must answer 2xx/3xx. */
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' }
const isYT = (u: string) => /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(u)
const ytId = (u: string) => u.match(/[?&]v=([\w-]{11})/)?.[1] ?? u.match(/youtu\.be\/([\w-]{11})/)?.[1]

export type LinkResult = { ok: boolean; soft?: boolean; url: string; title?: string; by?: string; thumb?: string; why?: string }
const cache = new Map<string, Promise<LinkResult>>()

export function checkLink(url: string): Promise<LinkResult> {
  let p = cache.get(url)
  if (!p) cache.set(url, (p = run(url)))
  return p
}

async function run(url: string): Promise<LinkResult> {
  try {
    if (isYT(url)) {
      const id = ytId(url)
      const canonical = id ? `https://www.youtube.com/watch?v=${id}${url.match(/[?&](t=\d+s?)/)?.[0]?.replace('?', '&') ?? ''}` : url
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(id ? `https://www.youtube.com/watch?v=${id}` : url)}`, { signal: AbortSignal.timeout(15000) })
      if (!r.ok) return { ok: false, url, why: `youtube ${r.status}` }
      const j = (await r.json()) as { title: string; author_name: string; thumbnail_url?: string }
      return { ok: true, url: canonical, title: j.title, by: j.author_name, thumb: j.thumbnail_url }
    }
    const r = await fetch(url, { redirect: 'follow', headers: UA, signal: AbortSignal.timeout(20000) })
    if (r.ok) return { ok: true, url }
    if ([401, 403, 429, 999].includes(r.status)) return { ok: true, soft: true, url, why: `http ${r.status}` }
    return { ok: false, url, why: `http ${r.status}` }
  } catch (e) {
    return { ok: false, url, why: (e as Error).name }
  }
}

/** Run checks with bounded concurrency. */
export async function checkAll(urls: string[], concurrency = 10) {
  const uniq = [...new Set(urls)]
  let i = 0
  await Promise.all(Array.from({ length: concurrency }, async () => { while (i < uniq.length) await checkLink(uniq[i++]) }))
}
