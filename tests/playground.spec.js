// The playground: the order it shows is the order on the screen, and what people type stays safe.
import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { dirs, origins, wake } from './pages.js'

const open = async (page, dir = 'ltr') => {
  await page.goto(`${origins[dir]}/play/`)
  await wake(page)
  await page.evaluate(() => document.fonts.ready)
  const box = page.getByRole('textbox')
  return {
    box,
    way: name => page.getByRole('button', { name, exact: true }).click(),
    typed: () => page.locator('ol .piece bdi').allInnerTexts(),
    screen: () => page.locator('[data-order=screen] b').allInnerTexts().then(all => all.join(' ')),
    verdict: page.locator('.verdict'),
  }
}

for (const dir of dirs) {
  test(`${dir}: shows the order on the screen`, async ({ page }) => {
    const play = await open(page, dir)
    const cases = [
      // text, box, pieces in typed order, and their numbers from the left of the screen
      ['דנה כהן 4821 joined', 'Left to right', ['דנה כהן', '4821', 'joined'], '2 1 3', 'whichever side'],
      ['קפה תמר - 3 reviews', 'Left to right', ['קפה תמר -', '3', 'reviews'], '2 1 3', 'whichever side'],
      ['מה שלומך?', 'Left to right', ['מה שלומך', '?'], '1 2', 'from the left'],
      ['מה שלומך?', 'Right to left', ['מה שלומך?'], '1', 'nothing can change places'],
      ['מה שלומך?', 'Auto', ['מה שלומך?'], '1', 'nothing can change places'],
      ['Hello!', 'Right to left', ['Hello', '!'], '2 1', 'from the right'],
      ['5 - 3 = 2', 'Right to left', ['5', '-', '3', '=', '2'], '5 4 3 2 1', 'from the right'],
      ['+1 (555) 010-0199', 'Right to left', ['+1', '(', '555', ')', '010-0199'], '5 4 3 2 1', 'from the right'],
      ['User 123 דנה sent 5 files!', 'Right to left', ['User 123', 'דנה', 'sent 5 files', '!'], '4 3 2 1', 'from the right'],
      ['סגור 06:00-23:00', 'Right to left', ['סגור', '06:00-23:00'], '2 1', 'from the right'],
      ['plain', 'Left to right', ['plain'], '1', 'nothing can change places'],
      ['', 'Left to right', [], '', 'nothing can change places'],
    ]
    for (const [text, way, typed, screen, says] of cases) {
      await play.box.fill(text)
      await play.way(way)
      await expect.poll(play.typed, `${text} ${way}`).toEqual(typed)
      expect(await play.screen(), `${text} ${way}`).toBe(screen)
      await expect(play.verdict).toContainText(says)
    }
  })

  test(`${dir}: the pieces sit where their numbers say`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const play = await open(page, dir)
    const left = () => page.locator('[data-order=screen] .piece').evaluateAll(all => all.map(el => el.getBoundingClientRect().left))
    const before = await left()
    expect(before).toEqual([...before].sort((a, b) => a - b))
    // The list of what was typed starts from the side that the page starts from.
    const typed = await page.locator('ol .piece').evaluateAll(all => all.map(el => el.getBoundingClientRect().left))
    expect(typed).toEqual([...typed].sort((a, b) => dir === 'rtl' ? b - a : a - b))
    expect(await play.screen()).toBe('2 1 3')
  })
}

test('ready-made texts go where the cursor is', async ({ page }) => {
  const play = await open(page)
  await play.box.fill('Hi there')
  await play.box.evaluate(el => el.setSelectionRange(2, 2))
  await page.getByRole('button', { name: 'דנה Dana, a name' }).click()
  await expect(play.box).toHaveValue('Hi דנה there')
  await page.getByRole('button', { name: '2027' }).click()
  await expect(play.box).toHaveValue('Hi דנה 2027 there')
  await page.getByRole('button', { name: 'Question' }).click()
  await expect(play.box).toHaveValue('מה שלומך?')
  await expect(page.getByRole('button', { name: 'Question' })).toHaveAttribute('aria-pressed', 'true')
})

test('screen readers hear the result once, after the typing stops', async ({ page }) => {
  const play = await open(page)
  await page.waitForTimeout(1200)
  await page.locator('[aria-live]').evaluate((el) => {
    window.heard = []
    new MutationObserver(() => window.heard.push(el.textContent)).observe(el, { childList: true, characterData: true, subtree: true })
  })
  await play.box.fill('')
  await play.box.pressSequentially('Hi there!', { delay: 30 })
  await play.way('Right to left')
  await page.waitForTimeout(1400)
  expect(await page.evaluate(() => window.heard)).toEqual([expect.stringContaining('In order, if you read from the right.')])
})

test('hidden characters are counted and named, and stay in their box', async ({ page }) => {
  const play = await open(page)
  const around = () => page.locator('.verdict, .orders h2, .why').evaluateAll(all => all.map(el => el.getBoundingClientRect().left))
  const before = await around()
  await play.box.fill('\u202Epmb.gif')
  await expect(play.verdict).toContainText('There is a character in here that you can\'t see: right-to-left override.')
  // The piece looks the way the browser draws it.
  const drawn = await page.locator('[data-order=screen] bdo').evaluate((el) => {
    const range = document.createRange(), node = el.firstChild
    return [...node.data].map((c, i) => { range.setStart(node, i); range.setEnd(node, i + 1); return [range.getBoundingClientRect().left, c] }).sort((a, b) => a[0] - b[0]).map(c => c[1]).join('')
  })
  expect(drawn).toBe('fig.bmp')
  expect(await around()).toEqual(before)
  await play.box.fill('a\u200Fb\u2066c')
  await expect(play.verdict).toContainText('There are 2 characters')
})

test('typed text is only text: nothing runs, is sent, or is saved', async ({ page, context }) => {
  const play = await open(page)
  const sent = []
  page.on('request', r => sent.push(r.url()))
  page.on('dialog', d => sent.push(d.message()))
  const before = page.url()
  for (const bad of [
    '"><img src=x onerror="window.ran=1">',
    '<script>window.ran=1</script><svg onload=window.ran=1>',
    '{{constructor.constructor("window.ran=1")()}}',
    'javascript:window.ran=1',
  ]) {
    await play.box.fill(bad)
    await play.way('Right to left')
    await play.way('Left to right')
    await page.keyboard.press('Enter')
    await play.box.press('Enter')
  }
  await page.waitForTimeout(1200)
  expect(await page.evaluate(() => window.ran)).toBeUndefined()
  expect(await page.locator('.play :is(img, script, svg)').count()).toBe(0)
  expect(sent).toEqual([])
  expect(page.url()).toBe(before)
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, ''])
  expect(await context.cookies()).toEqual([])
})

test('a link can\'t fill the box', async ({ page }) => {
  for (const extra of ['?text=hacked', '#hacked', '?q=hacked#text=hacked']) {
    await page.goto(`${origins.ltr}/play/${extra}`)
    await wake(page)
    expect(await page.locator('main').innerText()).not.toContain('hacked')
    await expect(page.getByRole('textbox')).not.toHaveValue(/hacked/)
  }
})

test('the box holds 200 characters, and browsers don\'t check or fill it', async ({ page }) => {
  const play = await open(page)
  await play.box.fill('')
  await play.box.evaluate(el => el.focus())
  await page.keyboard.insertText('אב '.repeat(400))
  expect((await play.box.inputValue()).length).toBeLessThanOrEqual(200)
  await play.box.fill('x'.repeat(198))
  await page.getByRole('button', { name: 'hello', exact: true }).click()
  await expect(play.box).toHaveValue('x'.repeat(198))
  await expect(play.verdict).toContainText('That doesn\'t fit')
  await expect(play.box).toHaveAttribute('spellcheck', 'false')
  await expect(play.box).toHaveAttribute('autocomplete', 'off')
  await expect(page.locator('form')).toHaveCount(0)
})

test('no demo turns text into HTML, and no page may submit a form', async () => {
  const folder = new URL('../sites/rtl-wtf/src/components/demos/', import.meta.url)
  for (const file of readdirSync(folder)) {
    expect(readFileSync(new URL(file, folder), 'utf8'), file).not.toMatch(/v-html|innerHTML|outerHTML|insertAdjacentHTML|<form/)
  }
  expect(readFileSync(new URL('../dist/rtl/play/index.html', import.meta.url), 'utf8')).toContain('form-action \'none\'')
})

test('pieces don\'t slide when the system asks for less motion', async ({ browser }) => {
  for (const [reducedMotion, moves] of [['reduce', false], ['no-preference', true]]) {
    const context = await browser.newContext({ reducedMotion }), page = await context.newPage()
    const play = await open(page)
    await play.box.fill('Hi 5 דנה 6 7')
    await page.evaluate(() => {
      window.slid = 0
      document.addEventListener('transitionrun', e => { if (e.target.matches('[data-order] .piece')) window.slid++ })
    })
    await play.way('Right to left')
    await page.waitForTimeout(400)
    expect(await page.evaluate(() => window.slid) > 0, reducedMotion).toBe(moves)
    await context.close()
  }
})
