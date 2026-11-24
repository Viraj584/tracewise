// Usage: node scripts/measure-cpu.mjs <baseUrl> [path=/languages/python]
// Main-thread busy time (CDP TaskDuration) for: tab switching, idle with the explainer on screen, idle after it settles.
import { chromium } from 'playwright'
const [base, path = '/languages/python'] = process.argv.slice(2)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
const cdp = await page.context().newCDPSession(page)
await cdp.send('Performance.enable')
const busy = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value * 1000
await page.goto(base + path, { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)
const tabs = page.getByRole('tablist').first().getByRole('tab')
const n = await tabs.count()
let t = await busy()
const t0 = Date.now()
for (let i = 1; i < n; i++) { await tabs.nth(i).click(); await page.waitForTimeout(150) }
await tabs.nth(0).click(); await page.waitForTimeout(300)
const first = (await busy()) - t
t = await busy()
for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { await tabs.nth(i).click(); await page.waitForTimeout(150) }
await tabs.nth(0).click(); await page.waitForTimeout(300)
const switching = (await busy()) - t, switchWall = Date.now() - t0
t = await busy(); await page.waitForTimeout(5000); const idle1 = (await busy()) - t
await page.waitForTimeout(35000)
t = await busy(); await page.waitForTimeout(5000); const idle2 = (await busy()) - t
const visible = await page.locator('[role=tabpanel]:visible').count()
console.log(JSON.stringify({ base, tabs: n, firstVisitPerSwitchMs: +(first / n).toFixed(1), repeatPerSwitchMs: +(switching / (2 * n + 1)).toFixed(1), idleExplainerPct: +(idle1 / 50).toFixed(1), idleAfter40sPct: +(idle2 / 50).toFixed(1), visiblePanels: visible }))
await browser.close()
