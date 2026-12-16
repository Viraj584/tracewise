import { books, certifications, distros, functionCatalog, functionSearchIndex, loadAllLanguages, loadAllRoadmaps, tracks } from '@/content'
import { domainResources } from '@/content/domain-resources'
import { ALGORITHMS } from '@/content/algorithms/catalog'
import { repoData } from '@/content/repos'
import { STACK_BLUEPRINTS } from '@/content/stacks'
import { chapters } from '@/features/coa/guide'
import { labs } from '@/features/coa/lab/catalog'

export interface SearchItem {
  title: string
  kind: string
  href: string
  hint?: string
}

const trackHref: Record<string, string> = { linux: '/linux', git: '/git', hardware: '/hardware', dsa: '/dsa' }

export async function buildSearchIndex(extra: SearchItem[] = []): Promise<SearchItem[]> {
  const [languages, roadmaps] = await Promise.all([loadAllLanguages(), loadAllRoadmaps()])
  const items: SearchItem[] = [
    { title: 'Board', kind: 'Page', href: '/' },
    { title: 'Languages', kind: 'Page', href: '/languages' },
    {
      title: 'Function Atlas',
      kind: 'Page',
      href: '/functions',
      hint: `${functionSearchIndex.length} explained functions across all ${functionCatalog.length} languages`,
    },
    { title: 'Roadmaps', kind: 'Page', href: '/roadmaps', hint: 'Find my path, learning paths' },
    { title: 'Custom roadmap studio', kind: 'Page', href: '/roadmaps#custom-studio', hint: 'Build, clone, import, and export personal PCB roadmaps' },
    { title: 'Computing from scratch', kind: 'First exercise', href: '/roadmaps?path=basics', hint: 'Bit switches and binary numbers' },
    { title: 'Library', kind: 'Page', href: '/library' },
    { title: 'Certifications', kind: 'Page', href: '/certifications' },
    { title: 'Projects', kind: 'Page', href: '/projects' },
    { title: 'Computer organisation & architecture', kind: 'Page', href: '/coa' },
    { title: '3D motherboard explorer', kind: 'Page', href: '/coa/explore' },
    { title: 'Interactive Hardware Workbench', kind: 'Page', href: '/coa/lab', hint: '4-bit ALU, cache simulator, IEEE-754 float, virtual memory TLB, 5-stage pipeline' },
    { title: '2-Month DSA Mastery & LeetCode Hub', kind: 'Page', href: '/dsa/practice', hint: 'LeetCode, Codeforces, AtCoder, CSES, NeetCode, Striver, 8-week DSA study guide and pattern table' },
    { title: 'Algorithm Race (Side-by-Side)', kind: 'Page', href: '/dsa/algorithms/race', hint: 'Compare sorting and searching algorithms live on custom arrays' },
    { title: 'Interactive Pathfinding Grid', kind: 'Page', href: '/dsa/algorithms/pathfinding', hint: 'Draw walls and weights to race BFS, DFS, Dijkstra, and A*' },
    { title: 'Notes & Bookmarks Vault', kind: 'Page', href: '/notes', hint: 'Search personal notes and export Markdown handbook' },
    { title: 'Proof-of-Work Portfolio', kind: 'Page', href: '/portfolio', hint: 'Printable portfolio of roadmaps, GitHub repos, and certifications' },
    { title: 'Timed Mock Drills', kind: 'Page', href: '/drills', hint: 'Timed technical interview and readiness drills' },
    { title: 'Visual lab', kind: 'Page', href: '/lab/visuals' },
    { title: 'Algorithm atlas', kind: 'Page', href: '/dsa/algorithms' },
    { title: 'Repositories', kind: 'Page', href: '/repos' },
    { title: 'Tech Stack Atlas', kind: 'Page', href: '/stacks', hint: '36 stacks for websites, web apps, Android, backends, databases, servers & AI' },
  ]
  const paths = new Set(roadmaps.map((r) => r.id))
  for (const { domain, title, level, activity } of domainResources) {
    const base = paths.has(domain) ? `/roadmaps/${domain}` : `/${domain}`
    items.push({
      title, href: `${base}#practice-${level}`,
      kind: level === 'expert' ? 'Expert challenge' : 'First exercise',
      hint: `${domain} · ${activity}`,
    })
  }
  for (const c of chapters) {
    items.push({ title: c.title, kind: 'COA chapter', href: `/coa/${c.id}`, hint: c.summary })
    for (const s of c.sections) {
      items.push({ title: s.title, kind: `COA · ${c.title}`, href: `/coa/${c.id}/${s.id}`, hint: s.tags.join(', ') })
    }
  }
  for (const lab of labs) {
    items.push({ title: lab.title, kind: 'COA simulator', href: `/coa/lab/${lab.id}`, hint: lab.description })
  }
  for (const l of languages) {
    items.push({ title: l.name, kind: 'Language', href: `/languages/${l.id}`, hint: l.tagline })
    for (const [si, s] of l.stages.entries())
      for (const les of s.lessons)
        items.push({ title: les.title, kind: `${l.name} lesson`, href: `/languages/${l.id}#s${si}-${les.id}`, hint: les.topics.join(', ') })
    for (const p of l.projects)
      items.push({
        title: p.title,
        kind: `${l.name} project`,
        href: `/projects?source=lang:${l.id}#${l.id}-${p.id}`,
        hint: p.pitch,
      })
  }
  for (const t of tracks) {
    const base = trackHref[t.id] ?? `/tracks/${t.id}`
    items.push({ title: t.title, kind: 'Track', href: base, hint: t.summary })
    for (const [si, s] of t.stages.entries())
      for (const les of s.lessons)
        items.push({ title: les.title, kind: `${t.title} lesson`, href: `${base}#s${si}-${les.id}`, hint: les.topics.join(', ') })
    for (const p of t.projects)
      items.push({
        title: p.title,
        kind: `${t.title} project`,
        href: `/projects?source=track:${t.id}#${t.id}-${p.id}`,
        hint: p.pitch,
      })
  }
  for (const d of distros) {
    items.push({ title: d.name, kind: 'Linux distro', href: `/linux/${d.id}`, hint: d.summary })
    const stages = [d.install, ...d.mastery]
    for (const [si, s] of stages.entries())
      for (const les of s.lessons)
        items.push({ title: les.title, kind: `${d.name} lesson`, href: `/linux/${d.id}#s${si}-${les.id}`, hint: les.topics.join(', ') })
    for (const p of d.projects)
      items.push({
        title: p.title,
        kind: `${d.name} project`,
        href: `/projects?source=distro:${d.id}#${d.id}-${p.id}`,
        hint: p.pitch,
      })
  }
  for (const r of roadmaps) {
    items.push({ title: r.title, kind: 'Roadmap', href: `/roadmaps/${r.id}`, hint: r.summary })
    for (const n of r.nodes)
      items.push({ title: n.title, kind: `${r.title} roadmap`, href: `/roadmaps/${r.id}/${n.id}`, hint: n.topics.join(', ') })
    for (const p of r.projects)
      items.push({
        title: p.title,
        kind: `${r.title} project`,
        href: `/projects?source=roadmap:${r.id}#${r.id}-${p.id}`,
        hint: p.pitch,
      })
  }
  for (const b of books) items.push({ title: b.title, kind: 'Book', href: `/library?book=${b.id}`, hint: b.authors })
  for (const c of certifications) items.push({ title: c.name, kind: 'Certification', href: `/certifications#${c.id}`, hint: c.issuer })
  for (const a of ALGORITHMS) items.push({ title: a.name, kind: 'Algorithm', href: `/dsa/algorithms/${a.id}`, hint: a.category })
  for (const r of repoData.repos)
    items.push({ title: r.name, kind: 'Repository', href: `/repos?q=${encodeURIComponent(r.repo)}`, hint: r.repo })
  for (const s of STACK_BLUEPRINTS)
    items.push({
      title: `${s.refCode} · ${s.name}`,
      kind: `Stack · ${s.category}`,
      href: `/stacks?stack=${encodeURIComponent(s.id)}`,
      hint: s.pipeline,
    })
  for (const fc of functionCatalog) {
    items.push({
      title: `${fc.langName} functions`,
      kind: 'Function Atlas',
      href: `/functions/${fc.langId}`,
      hint: `${fc.functionCount} functions · ${fc.officialDocsName}`,
    })
  }
  for (const fn of functionSearchIndex) {
    items.push({
      title: `${fn.langName}: ${fn.name}`,
      kind: `${fn.langName} function`,
      href: `/functions/${fn.langId}#fn-${fn.id}`,
      hint: [fn.summary, ...fn.keywords].join(' · '),
    })
  }
  return [...items, ...extra]
}
