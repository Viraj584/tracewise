// Usage: node scripts/shot.mjs <outDir> <path> [width] [height] [fullPage] [theme]
import { chromium } from 'playwright'
const [out, path = '/', w = '1440', h = '1000', full = '0', theme = 'dark'] = process.argv.slice(2)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: +w, height: +h } })
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await page.addInitScript((t) => { localStorage.setItem('tracewise-theme', JSON.stringify({ state: { theme: t }, version: 0 })) }, theme)
await page.goto('http://localhost:5199' + path, { waitUntil: 'networkidle' })
await page.waitForTimeout(4500)
const name = `${out}/${path.replace(/[^a-z0-9]+/gi, '_') || 'home'}_${w}_${theme}.png`
await page.screenshot({ path: name, fullPage: full === '1' })
console.log(name)
if (errors.length) console.log('ERRORS:\n' + errors.slice(0, 8).join('\n'))
await browser.close()
