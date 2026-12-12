// Test production assets in a fresh browser context, with no external requests.
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

const output = resolve('.one-brain/processor-check')

await mkdir(output, { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage()
const errors = []
const checks = []
page.setDefaultTimeout(12000)
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 500)) })
// Workers fetch outside Playwright page.route. Serve the actual generated
// assets on loopback so registration and offline navigation are tested too.
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false }, logLevel: 'error' })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
page.on('response', (response) => {
  if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
})
const go = async (path) => {
  await page.goto(origin + path)
  await page.locator('main h1').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
}
const snapshot = async (name) => {
  await page.waitForTimeout(850)
  const metrics = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    screen: innerWidth,
    heading: document.querySelector('main h1')?.textContent,
    canvas: !!document.querySelector('main canvas'),
  }))
  checks.push({ name, ...metrics })
  console.log(name, metrics)
  if (metrics.width > metrics.screen + 1) errors.push('Overflow ' + name)
  await page.screenshot({ path: resolve(output, name + '.png') })
}
try {
  for (const [w, h] of [[1440,900],[1280,800],[768,1024],[390,844],[320,568]]) {
    await page.setViewportSize({ width: w, height: h })
    await go('/')
    await page.waitForTimeout(1300)
    await snapshot('home-' + w)
    if (w === 1440) {
      await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
      await page.getByRole('button', { name: 'Open Atlas Index' }).click()
      await page.getByRole('button', { name: 'Practice', exact: true }).click()
      await page.getByRole('dialog').getByText('Hardware Lab', { exact: true }).waitFor()
      await snapshot('directory')
      await page.keyboard.press('Escape')
      await page.keyboard.press('3')
      await page.waitForTimeout(1100)
      await page.keyboard.press('i')
      await page.locator('#layer-detail-tray:not([inert])').waitFor()
      await snapshot('inspected')
      await page.keyboard.press('Escape')
      await page.getByRole('radio',{name:'X-RAY'}).click()
      await snapshot('xray')
    }
    await page.getByRole('link',{name:'Find my path'}).click()
    await page.getByRole('button',{name:'Add 8',exact:true}).click()
    await page.getByRole('button',{name:'Add 1',exact:true}).click()
    await page.getByText(/Exactly!/).waitFor()
    await snapshot('start-' + w)
    await page.locator('select').first().selectOption('frontend')
    await page.getByRole('button',{name:'Expert',exact:true}).click()
    await snapshot('path-' + w)
    await page.getByRole('link',{name:'Full roadmap'}).click()
    await page.getByRole('region',{name:'Your study path'}).waitFor()
    await snapshot('roadmap-' + w)
    await go('/roadmaps/frontend/web-platform-http')
    await snapshot('lesson-' + w)
  }
  await page.setViewportSize({ width: 1280, height: 800 })
  await go('/')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('#layer-section-0 button').first().waitFor()
  assert.equal(await page.locator('.processor-stage').count(),0)
  await snapshot('reduced')
  await go('/roadmaps/backend#phase-0')
  await page.locator('#phase-0').waitFor()
  await go('/roadmaps/backend/backend-core-language#resources-heading')
  await page.locator('details#resources-heading[open]').waitFor()
  await go('/roadmaps/frontend#practice-foundation')
  await page.locator('#practice-foundation').waitFor()
  await page.getByRole('button',{name:'Pin to home',exact:true}).click()
  await go('/')
  const resume = page.getByRole('link',{name:'Continue Frontend engineering'})
  await resume.waitFor()
  assert.match(await resume.getAttribute('href'), /^\/roadmaps\/frontend\/.+/)
  await page.context().setOffline(true)
  await go('/roadmaps')
  await page.getByRole('button',{name:'Pinned to home'}).waitFor()
  console.log('Offline navigation and pin restoration passed')
} catch (error) {
  errors.push(String(error))
  await page.screenshot({ path: resolve(output, 'issue.png') }).catch(() => {})
} finally {
  await writeFile(resolve(output,'results.json'), JSON.stringify({checks,errors}, null, 2))
  await browser.close()
  await server.close()
}
console.log(errors.length ? errors : 'Browser checks passed')
if (errors.length) process.exitCode = 1
