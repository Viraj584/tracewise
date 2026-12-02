// Usage: node scripts/audit-coa.mjs
// Checks the COA machine path, the 3D explainers and the stage-aware curriculum at desktop and phone widths.
import { chromium } from 'playwright'

const BASE = process.env.BASE_URL || 'http://localhost:4173'
const out = 'tasks/media/coa-visual'
const routes = [
  '/coa',
  '/coa/explore',
  '/coa/explore?journey=boot',
  '/coa/machine-map',
  '/coa/machine-electrical',
  '/coa/machine-electrical/elec-gates',
  '/coa/machine-cpu',
  '/coa/machine-memory',
  '/coa/machine-storage',
  '/coa/machine-io',
  '/coa/machine-gpu',
  '/coa/machine-software',
  '/coa/machine-runtime',
  '/coa/machine-runtime/runtime-load',
  '/coa/machine-journeys',
  '/coa/machine-journeys/journey-exec',
  '/languages/c',
  '/roadmaps/frontend',
]
const viewports = [
  { width: 1440, height: 1000, name: 'desktop' },
  { width: 390, height: 844, name: 'phone' },
]

const browser = await chromium.launch()
let failures = 0

for (const vp of viewports) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.addInitScript(() => {
    localStorage.setItem('tracewise-theme', JSON.stringify({ state: { theme: 'dark' }, version: 0 }))
  })

  for (const route of routes) {
    errors.length = 0
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    await page.waitForTimeout(600)
    const r = await page.evaluate(() => ({
      h1: document.querySelectorAll('h1').length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      study: document.body.innerText.includes('Study resources'),
      finish: document.body.innerText.includes('Finish this stage'),
      scene: !!document.querySelector('canvas, .coa-scene-missing, [aria-label*="3D"]'),
      missing: [...document.querySelectorAll('.coa-scene-missing')].map((e) => e.textContent),
    }))
    const path = new URL('http://x' + route).pathname.split('/').filter(Boolean)
    const needsCurriculum = !route.startsWith('/coa') || (path.length === 2 && path[1] !== 'explore')
    const bad =
      r.h1 !== 1 ||
      r.overflow > 1 ||
      errors.length > 0 ||
      r.missing.length > 0 ||
      (needsCurriculum && (!r.study || !r.finish))
    if (bad) failures++
    console.log(
      `${vp.name.padEnd(7)} ${route.padEnd(42)} h1=${r.h1} overflow=${r.overflow} study=${r.study} finish=${r.finish} scene=${r.scene} missing=${r.missing.length} errors=${errors.length}`,
    )
    if (errors.length) console.log('  ' + errors.slice(0, 3).join('\n  '))
    if (['/coa', '/coa/machine-electrical', '/coa/machine-runtime', '/coa/machine-software'].includes(route)) {
      await page.screenshot({ path: `${out}/${route.replace(/[^a-z0-9]+/gi, '_') || 'home'}_${vp.name}.png`, fullPage: route !== '/coa' })
    }
  }
  await page.close()
}

// Interaction smoke test on the COA explainer tabs.
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await page.goto(BASE + '/coa', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
const tabs = page.locator('[aria-label="3D machine walkthroughs"] [role="tab"]')
const tabCount = await tabs.count()
console.log(`\nexplainer tabs: ${tabCount}`)
const labels = await tabs.allInnerTexts()
console.log('labels:', labels.map((s) => s.replace(/\s+/g, ' ').trim()).join(' | '))
for (let i = 0; i < tabCount; i++) {
  await tabs.nth(i).click()
  await page.waitForTimeout(1400)
  const panel = page.locator('[role="tabpanel"]:not([hidden])')
  const heading = panel.locator('h3').first()
  console.log(`tab ${i + 1}: ${(await heading.innerText()).trim()} · canvas=${await panel.locator('canvas').count()}`)
}
await page.screenshot({ path: `${out}/coa_tab_last_desktop.png` })

// Chapter pages carry the chapter-specific scene and the collapsible curriculum decks.
await page.goto(BASE + '/coa/machine-electrical', { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
console.log('electrical scene blocks:', await page.locator('section[aria-label="3D walkthrough"]').count())
console.log('electrical deck:', await page.locator('summary', { hasText: 'Study resources' }).count(), await page.locator('summary', { hasText: 'Finish this stage' }).count())
await page.goto(BASE + '/coa/machine-runtime/runtime-load', { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
console.log('runtime lesson canvases:', await page.locator('canvas').count())

// Language page: the visual follows the stage being read.
await page.goto(BASE + '/languages/c', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
for (const i of [0, 2, 3]) {
  await page.evaluate((idx) => document.getElementById(`stage-${idx}`)?.scrollIntoView(), i)
  await page.waitForTimeout(1400)
  const heading = await page
    .locator('section')
    .filter({ has: page.locator('[aria-label="Animation playback controls"]') })
    .locator('h3')
    .first()
    .innerText()
    .catch(() => 'missing')
  console.log(`language stage ${i + 1} visual: ${heading}`)
}
await page.screenshot({ path: `${out}/language_c_stage_visual_desktop.png`, fullPage: false })
if (errors.length) console.log('interaction errors:\n' + errors.slice(0, 5).join('\n'))

await browser.close()
console.log(`\nfailures: ${failures}`)
process.exit(failures ? 1 : 0)
