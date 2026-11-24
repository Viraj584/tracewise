// Usage: node scripts/shot-player.mjs <outDir> <algoId> [fraction=0.5 ...]  → screenshots of the player at those points
import { chromium } from 'playwright'
const [out, id, ...fr] = process.argv.slice(2)
const fracs = fr.length ? fr.map(Number) : [0.5]
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } })
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await page.addInitScript(() => localStorage.setItem('tracewise-theme', JSON.stringify({ state: { theme: 'dark' }, version: 0 })))
await page.goto(`http://localhost:5199/dsa/algorithms/${id}`, { waitUntil: 'networkidle' })
const player = page.locator('[aria-label^="Algorithm animation"]')
await player.waitFor({ timeout: 15000 })
const total = +(await player.locator('text=/^\\d+ \\/ \\d+$/').first().innerText()).split('/')[1]
for (const f of fracs) {
  const target = Math.round((total - 1) * f)
  const slider = player.locator('input[type=range]')
  await slider.fill(String(target))
  await page.waitForTimeout(900)
  const name = `${out}/${id}_${String(target).padStart(3, '0')}.png`
  await player.screenshot({ path: name })
  console.log(name)
}
if (errors.length) console.log('ERRORS:\n' + errors.slice(0, 8).join('\n'))
await browser.close()
