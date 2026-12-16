// Run with: npx tsx scripts/build-seo.ts
// Generates public/robots.txt and public/sitemap.xml for https://tracewise.cv
import { readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SITE = 'https://tracewise.cv'
const root = join(import.meta.dirname, '..')
const contentDir = join(root, 'src', 'content')
const publicDir = join(root, 'public')

const idsFromDir = (dir: string, ext: string) =>
  readdirSync(dir)
    .filter((f) => f.endsWith(ext) && f !== 'index.ts' && f !== 'catalog.ts')
    .map((f) => f.slice(0, -ext.length))
    .sort()

const languages = idsFromDir(join(contentDir, 'languages'), '.ts')
const functionLangs = idsFromDir(join(contentDir, 'functions'), '.json')
const roadmaps = idsFromDir(join(contentDir, 'roadmaps'), '.ts')
const algorithms = idsFromDir(join(contentDir, 'algorithms'), '.json')

const today = new Date().toISOString().slice(0, 10)

interface UrlEntry {
  loc: string
  changefreq: 'daily' | 'weekly' | 'monthly'
  priority: string
}

const urls: UrlEntry[] = [
  { loc: '/', changefreq: 'weekly', priority: '1.0' },
  { loc: '/functions', changefreq: 'weekly', priority: '0.95' },
  { loc: '/languages', changefreq: 'weekly', priority: '0.95' },
  { loc: '/roadmaps', changefreq: 'weekly', priority: '0.90' },
  { loc: '/dsa', changefreq: 'weekly', priority: '0.85' },
  { loc: '/dsa/practice', changefreq: 'weekly', priority: '0.85' },
  { loc: '/dsa/algorithms', changefreq: 'weekly', priority: '0.90' },
  { loc: '/dsa/algorithms/race', changefreq: 'monthly', priority: '0.80' },
  { loc: '/dsa/algorithms/pathfinding', changefreq: 'monthly', priority: '0.80' },
  { loc: '/coa', changefreq: 'monthly', priority: '0.85' },
  { loc: '/coa/explore', changefreq: 'monthly', priority: '0.80' },
  { loc: '/coa/lab', changefreq: 'monthly', priority: '0.85' },
  { loc: '/stacks', changefreq: 'monthly', priority: '0.85' },
  { loc: '/linux', changefreq: 'monthly', priority: '0.80' },
  { loc: '/git', changefreq: 'monthly', priority: '0.80' },
  { loc: '/hardware', changefreq: 'monthly', priority: '0.80' },
  { loc: '/projects', changefreq: 'monthly', priority: '0.75' },
  { loc: '/library', changefreq: 'monthly', priority: '0.75' },
  { loc: '/certifications', changefreq: 'monthly', priority: '0.75' },
  { loc: '/repos', changefreq: 'monthly', priority: '0.75' },
  { loc: '/drills', changefreq: 'monthly', priority: '0.75' },
  { loc: '/portfolio', changefreq: 'monthly', priority: '0.70' },
]

const deepFnLangs = new Set(['python', 'c', 'cpp', 'rust'])
for (const id of functionLangs) {
  urls.push({
    loc: `/functions/${id}`,
    changefreq: 'weekly',
    priority: deepFnLangs.has(id) ? '0.95' : '0.80',
  })
}
for (const id of languages) {
  urls.push({ loc: `/languages/${id}`, changefreq: 'monthly', priority: '0.80' })
}
for (const id of roadmaps) {
  urls.push({ loc: `/roadmaps/${id}`, changefreq: 'monthly', priority: '0.80' })
}
for (const id of algorithms) {
  urls.push({ loc: `/dsa/algorithms/${id}`, changefreq: 'monthly', priority: '0.75' })
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(
    (u) =>
      `  <url>\n    <loc>${SITE}${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
  ),
  '</urlset>',
  '',
].join('\n')

const robots = [
  'User-agent: *',
  'Allow: /',
  '',
  `Sitemap: ${SITE}/sitemap.xml`,
  '',
].join('\n')

writeFileSync(join(publicDir, 'sitemap.xml'), xml)
writeFileSync(join(publicDir, 'robots.txt'), robots)
console.log(`Generated public/robots.txt and public/sitemap.xml (${urls.length} URLs for ${SITE})`)
