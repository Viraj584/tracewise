import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { preview } from 'vite'

const output = resolve('.one-brain/dsa-check')
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false }, logLevel: 'error' })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const page = await browser.newPage()
page.setDefaultTimeout(12000)
const checks = []
const errors = []
page.on('pageerror', e => errors.push(String(e)))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 400)) })
page.on('response', res => { if (res.status() >= 400) errors.push(res.status() + ' ' + res.url()) })
const stage = page.locator('.trace-stage').first()
const lab = page.locator('.trace-lab')
const step = lab.getByRole('slider')
const button = name => lab.getByRole('button', { name, exact: true })
const go = async (id = '', mode = 'webgl') => {
  await page.goto(origin + '/dsa/algorithms' + (id ? '/' + id : ''))
  await page.locator('main h1').first().waitFor()
  if (id) await page.locator('.trace-stage[data-renderer="' + mode + '"]').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
}
const capture = async name => {
  await page.waitForTimeout(650)
  const metrics = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth, screen: innerWidth,
    canvases: document.querySelectorAll('.trace-webgl canvas').length,
    surfaces: document.querySelectorAll('[data-surface]').length,
    stage: document.querySelector('.trace-stage')?.dataset.renderer,
    scroll: [...document.querySelectorAll('.trace-viewport')].map(el => el.scrollWidth - el.clientWidth),
  }))
  checks.push({ name, ...metrics })
  console.log(name, metrics)
  if (metrics.width > metrics.screen + 1) errors.push('Overflow ' + name)
  await page.screenshot({ path: resolve(output, name + '.png') })
}
async function test(name, fn) {
  try { await fn() } catch (e) {
    errors.push(name + ' ' + String(e))
    await page.screenshot({ path: resolve(output, name + '-issue.png') }).catch(() => {})
  }
}
try {
  await page.setViewportSize({ width: 1440, height: 900 })
  await test('atlas', async () => {
    await go()
    await capture('atlas')
    await page.getByRole('searchbox', { name: 'Search algorithms' }).fill('binary search')
    const favorite = page.locator('.atlas-lesson button').first()
    await favorite.click()
    await page.getByRole('button', { name: 'Favorites', exact: true }).click()
    await page.reload()
    await favorite.waitFor()
    assert.equal(await favorite.getAttribute('aria-pressed'), 'true')
    assert.equal(await page.locator('.atlas-lesson').count(), 1)
  })
  await test('sort', async () => {
    await go('bubble-sort')
    assert.equal(await step.inputValue(), '0')
    await button('Next step').click()
    assert.equal(await stage.locator('[data-tone="compare"]').count(), 2)
    await page.keyboard.press('Space')
    assert.equal(await step.inputValue(), '2')
    await capture('swap')
    await lab.focus()
    await page.keyboard.press('ArrowLeft')
    assert.equal(await step.inputValue(), '1')
    await page.keyboard.press('End')
    await button('Replay').waitFor()
    await lab.locator('.lab-code li').nth(4).getByRole('button').click()
    assert.equal(await step.inputValue(), '2')
    await lab.getByLabel('Playback speed').selectOption('4')
    await button('Play').click()
    await page.waitForFunction(() => document.querySelector('.trace-lab [type=range]').value !== '2')
    await button('Pause').click()
    await button('3D view').click()
    await lab.locator('[data-renderer=flat]').waitFor()
    await button('3D view').click()
    await lab.locator('[data-renderer=webgl]').waitFor()
    await button('Edit input').click()
    const input = lab.getByLabel('Custom comma-separated numbers')
    await input.fill('1, x, 2')
    await button('Run').click()
    await lab.locator('output.text-led').waitFor()
    await input.fill('3,2,1')
    await button('Run').click()
    assert.equal(await step.inputValue(), '0')
    assert.equal(await stage.locator('[data-surface=bar]').count(), 3)
  })
  for (const [width, height, id, moves] of [
    [1280,800,'binary-search',1], [1280,800,'bfs',3], [1440,900,'dijkstra',6],
    [1440,900,'digit-dp',6], [768,1024,'lcs',3], [390,844,'bubble-sort',1],
    [390,844,'binary-search',2], [320,568,'bfs',2], [320,568,'',0], [1280,800,'race',0],
  ]) {
    await test((id || 'atlas') + width, async () => {
      await page.setViewportSize({ width, height })
      await go(id)
      if (moves) {
        await lab.focus()
        for (let n = 0; n < moves; n++) await page.keyboard.press('ArrowRight')
        assert.equal(await step.inputValue(), String(moves))
      }
      if (id === 'race') await page.locator('.trace-stage[data-renderer=webgl]').nth(1).waitFor()
      await capture((id || 'atlas') + '-' + width)
      if (id === 'digit-dp') assert.equal(await stage.locator('path[marker-end]').count(), 5)
    })
  }
  await test('modes', async () => {
    await page.evaluate(() => localStorage.setItem('tracewise-theme-v3', JSON.stringify({
      version: 4, state: { theme: 'light', palette: 'cleanroom' },
    })))
    await go('bubble-sort')
    await button('Next step').click()
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
    assert.equal(await page.locator('html').getAttribute('data-palette'), 'cleanroom')
    await capture('light')
    await button('Play').click()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await button('Play').waitFor()
    await lab.locator('[data-renderer=flat]').waitFor()
    await capture('reduced')
    assert.equal(await lab.locator('canvas').count(), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.addInitScript(() => { Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }) })
    await go('linear-search', 'flat')
    await button('Next step').click()
    assert.equal(await step.inputValue(), '1')
    await capture('fallback')
  })
} finally {
  await writeFile(resolve(output, 'results.json'), JSON.stringify({ checks, errors }, null, 2))
  await browser.close()
  await server.close()
}
console.log(errors.length ? errors : 'Browser checks passed')
if (errors.length) process.exitCode = 1
