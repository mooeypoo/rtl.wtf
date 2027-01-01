// What people type stays safe, and the parts of the site that do something. Chromium only.
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { expect, test } from '@playwright/test'
import { drawn, origins, wake } from './pages.js'

for (const path of ['/play/', '/play/isolation/', '/play/sign-up/', '/play/signs/', '/play/chat/']) test(`${path} typed text is only text: nothing runs, is sent, or is saved`, async ({ page }) => {
  await page.goto(origins.ltr + path)
  await wake(page)
  const sent = []
  page.on('request', r => sent.push(r.url()))
  const bad = '"><img src=x onerror="window.ran=1"><script>window.ran=1</script>'
  for (const box of await page.getByRole('textbox').all()) {
    await box.fill(bad)
    // Spell-check can send text to another company, and autofill would offer people's real details.
    await expect(box).toHaveAttribute('spellcheck', 'false')
    await expect(box).toHaveAttribute('autocomplete', 'off')
  }
  if (path === '/play/sign-up/') for (const name of ['Sign up', 'Fix the form']) await page.getByRole('button', { name, exact: true }).click()
  await expect(page.locator('.play')).toContainText(bad)
  expect(await page.evaluate(() => window.ran)).toBeUndefined()
  expect(await page.locator('.play :is(img, script)').count()).toBe(0)
  expect(sent).toEqual([])
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, ''])
})

test('no demo turns text into HTML, and no page may submit a form', async () => {
  const folder = new URL('../sites/rtl-wtf/src/components/demos/', import.meta.url)
  for (const file of readdirSync(folder)) {
    expect(readFileSync(new URL(file, folder), 'utf8'), file).not.toMatch(/v-html|innerHTML|outerHTML|insertAdjacentHTML|<form/)
  }
  expect(readFileSync(new URL('../dist/rtl/play/index.html', import.meta.url), 'utf8')).toContain('form-action \'none\'')
})

test('a flip takes what was typed along, and a link from elsewhere can\'t', async ({ page }) => {
  const text = '"><img src=x> % # שלום 😀', box = page.getByRole('textbox').first()
  await page.goto(`${origins.ltr}/play/isolation/`)
  await wake(page)
  await box.fill(text)
  await page.locator('.flip').click()
  // The address is clean again.
  await expect(page).toHaveURL(`${origins.rtl}/play/isolation/`)
  await expect(box).toHaveValue(text)
  await page.goto('about:blank')
  await page.goto(`${origins.ltr}/play/#play=${encodeURIComponent('{"text":"hacked"}')}`, { referer: 'https://example.com/' })
  await wake(page)
  await expect(box).not.toHaveValue('hacked')
})

test('icons: recommended flips six', async ({ page }) => {
  await page.goto(`${origins.rtl}/play/icons/`)
  await wake(page)
  await page.getByRole('button', { name: 'Recommended' }).click()
  await expect.poll(() => page.locator('.app button').evaluateAll(all => all.filter(el => new DOMMatrix(getComputedStyle(el.querySelector('svg')).transform).a === -1).map(el => el.dataset.icon).sort()))
    .toEqual(['article', 'back', 'next', 'quote', 'redo', 'undo'])
})

test('our own fonts load, Hebrew included', async ({ page }) => {
  await page.goto(origins.rtl)
  await wake(page)
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replaceAll('"', ''))
  })
  expect(loaded).toEqual(expect.arrayContaining(['Anybody', 'Familjen Grotesk', 'JetBrains Mono', 'Noto Sans Hebrew']))
})

const gifsOn = async (page) => {
  const first = page.locator('.gif').first(), last = page.locator('.gif').last()
  return { first, last, moving: /-moving\.webp$/, still: /(?<!-moving)\.webp$/, src: gif => gif.locator('img') }
}

test('GIFs play by themselves, and one button stops them all, for good', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'no-preference' })
  const page = await context.newPage()
  await page.goto(`${origins.ltr}/explained/bidiintro.html`)
  const { first, last, moving, still, src } = await gifsOn(page)
  await expect(src(last), 'far away, so not loaded').toHaveAttribute('src', still)
  await first.scrollIntoViewIfNeeded()
  await expect(src(first)).toHaveAttribute('src', moving)
  await first.getByRole('button', { name: 'Stop animations' }).click()
  await expect(src(first)).toHaveAttribute('src', still)
  await last.scrollIntoViewIfNeeded()
  await expect(last.getByRole('button', { name: 'Play animations' })).toBeVisible()
  await expect(src(last)).toHaveAttribute('src', still)

  await page.goto(`${origins.ltr}/explained/animated-bmp.html`)
  await page.locator('.gif').scrollIntoViewIfNeeded()
  await expect(page.getByRole('button', { name: 'Play animations' })).toBeVisible()
  await expect(src(page.locator('.gif'))).toHaveAttribute('src', still)
  await context.close()
})

test('every GIF has a still that shows something', async () => {
  const folder = new URL('../sites/rtl-wtf/public/gifs/', import.meta.url)
  for (const name of readdirSync(folder).filter(n => n.endsWith('.gif'))) {
    const { channels } = await sharp(fileURLToPath(new URL(name.replace('.gif', '.webp'), folder))).stats()
    expect(channels[3]?.mean ?? 255, name).toBeGreaterThan(250)
  }
})

test('GIFs stay still when the system asks for less motion, until played', async ({ page }) => {
  await page.goto(`${origins.ltr}/explained/bidiintro.html`)
  const { first, moving, still, src } = await gifsOn(page)
  await first.scrollIntoViewIfNeeded()
  await expect(first.getByRole('button', { name: 'Play animations' })).toBeVisible()
  await expect(src(first)).toHaveAttribute('src', still)
  await first.getByRole('button').click()
  await expect(src(first)).toHaveAttribute('src', moving)
  // Changing the system setting replaces the button's choice.
  const stored = () => page.evaluate(() => localStorage.getItem('animations'))
  expect(await stored()).toBe('play')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(stored).toBe(null)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(src(first)).toHaveAttribute('src', still)
})

test('problem cards break and get fixed, one by one or all together', async ({ page }) => {
  await page.goto(`${origins.ltr}/c/`)
  const phone = page.locator('.card').filter({ hasText: 'A phone number' })
  const shown = () => drawn(phone.locator('.picture > :not([hidden])'))
  expect(await shown()).toMatch(/^0199 010 555 1\+/)
  await phone.getByRole('button', { name: 'Fix it' }).click()
  expect(await shown()).toMatch(/^\+1 555 010 0199/)
  await page.getByRole('button', { name: 'Fix them all' }).click()
  await expect(page.locator('[data-broken]:visible')).toHaveCount(0)
  await page.getByRole('button', { name: 'Break them all' }).click()
  await expect(page.locator('[data-fixed]:visible')).toHaveCount(0)
  await expect(phone.getByRole('button', { name: 'Fix it' })).toBeVisible()
})
