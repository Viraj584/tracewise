import { books, certifications, distros, languages, roadmaps, tracks } from '@/content'
import { ALGORITHMS } from '@/content/algorithms/catalog'
import { repoData } from '@/content/repos'

export interface SearchItem {
  title: string
  kind: string
  href: string
  hint?: string
}

const trackHref: Record<string, string> = { linux: '/linux', git: '/git', hardware: '/hardware', dsa: '/dsa' }

export function buildSearchIndex(extra: SearchItem[] = []): SearchItem[] {
  const items: SearchItem[] = [
    { title: 'Board', kind: 'Page', href: '/' },
    { title: 'Languages', kind: 'Page', href: '/languages' },
    { title: 'Roadmaps', kind: 'Page', href: '/roadmaps' },
    { title: 'Library', kind: 'Page', href: '/library' },
    { title: 'Certifications', kind: 'Page', href: '/certifications' },
    { title: 'Projects', kind: 'Page', href: '/projects' },
    { title: 'Computer organisation & architecture', kind: 'Page', href: '/coa' },
    { title: 'Visual lab', kind: 'Page', href: '/lab/visuals' },
    { title: 'Algorithm atlas', kind: 'Page', href: '/dsa/algorithms' },
    { title: 'Repositories', kind: 'Page', href: '/repos' },
  ]
  for (const l of languages) {
    items.push({ title: l.name, kind: 'Language', href: `/languages/${l.id}`, hint: l.tagline })
    for (const [si, s] of l.stages.entries())
      for (const les of s.lessons)
        items.push({ title: `${les.title}`, kind: `${l.name} lesson`, href: `/languages/${l.id}#s${si}-${les.id}`, hint: les.topics.join(', ') })
    for (const p of l.projects) items.push({ title: p.title, kind: `${l.name} project`, href: `/projects#${l.id}-${p.id}`, hint: p.pitch })
  }
  for (const t of tracks) {
    const base = trackHref[t.id] ?? `/tracks/${t.id}`
    items.push({ title: t.title, kind: 'Track', href: base, hint: t.summary })
    for (const [si, s] of t.stages.entries()) for (const les of s.lessons) items.push({ title: les.title, kind: `${t.title} lesson`, href: `${base}#s${si}-${les.id}` })
  }
  for (const d of distros) items.push({ title: d.name, kind: 'Linux distro', href: `/linux/${d.id}`, hint: d.summary })
  for (const r of roadmaps) {
    items.push({ title: r.title, kind: 'Roadmap', href: `/roadmaps/${r.id}`, hint: r.summary })
    for (const n of r.nodes) items.push({ title: n.title, kind: `${r.title} roadmap`, href: `/roadmaps/${r.id}?node=${n.id}`, hint: n.topics.join(', ') })
  }
  for (const b of books) items.push({ title: b.title, kind: 'Book', href: `/library?book=${b.id}`, hint: b.authors })
  for (const c of certifications) items.push({ title: c.name, kind: 'Certification', href: `/certifications#${c.id}`, hint: c.issuer })
  for (const a of ALGORITHMS) items.push({ title: a.name, kind: 'Algorithm', href: `/dsa/algorithms/${a.id}`, hint: a.category })
  for (const r of repoData.repos) items.push({ title: r.name, kind: 'Repository', href: '/repos', hint: r.repo })
  return [...items, ...extra]
}
