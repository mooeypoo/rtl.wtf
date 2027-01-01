// The playground: the order it shows is the order on the screen, and what people type stays safe.
import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { dirs, origins, wake } from './pages.js'

const open = async (page, dir = 'ltr') => {
  await page.goto(`${origins[dir]}/play/`)
  await wake(page)
  await page.evaluate(() => document.fonts.ready)
  const box = page.getByRole('textbox')
  const numbers = where => page.locator(where).evaluateAll(all => all.map(el => [el.getBoundingClientRect().left, el.textContent]).sort((a, b) => a[0] - b[0]).map(b => b[1]).join(' '))
  return {
    box,
    way: name => page.getByRole('button', { name, exact: true }).click(),
    typed: () => page.locator('ol .piece bdi').allInnerTexts(),
    // By where they really are, from the left. The window has to be wide enough for one line.
    screen: () => numbers('[data-order=screen] b'),
    typedNumbers: () => numbers('ol .piece b'),
    verdict: page.locator('.verdict'),
  }
}

for (const dir of dirs) {
  test(`${dir}: shows the order on the screen`, async ({ page }) => {
    const play = await open(page, dir)
    const cases = [
      // text, box, pieces in typed order, and their numbers from the left of the screen
      ['דנה כהן 4821 joined', 'ltr', ['דנה כהן', '4821', 'joined'], '2 1 3', 'Mangled.'],
      ['קפה תמר - 3 reviews', 'ltr', ['קפה תמר -', '3', 'reviews'], '2 1 3', 'Mangled.'],
      ['מה שלומך?', 'ltr', ['מה שלומך', '?'], '1 2', 'Mangled.'],
      ['מה שלומך?', 'rtl', ['מה שלומך?'], '1', 'nothing can change places'],
      ['מה שלומך?', 'auto', ['מה שלומך?'], '1', 'nothing can change places'],
      ['Hello!', 'rtl', ['Hello', '!'], '2 1', 'Mangled.'],
      ['5 - 3 = 2', 'rtl', ['5', '-', '3', '=', '2'], '5 4 3 2 1', 'Mangled.'],
      ['+1 (555) 010-0199', 'rtl', ['+1', '(', '555', ')', '010-0199'], '5 4 3 2 1', 'Mangled.'],
      ['User 123 דנה sent 5 files!', 'rtl', ['User 123', 'דנה', 'sent 5 files', '!'], '4 3 2 1', 'Mangled.'],
      ['סגור 06:00-23:00', 'rtl', ['סגור', '06:00-23:00'], '2 1', 'Not mangled.'],
      ['אני אוהבת pizza מאוד', 'rtl', ['אני אוהבת', 'pizza', 'מאוד'], '3 2 1', 'Not mangled.'],
      ['אני אוהבת pizza מאוד', 'ltr', ['אני אוהבת', 'pizza', 'מאוד'], '1 2 3', 'Mangled.'],
      ['Hi דנה and welcome', 'ltr', ['Hi', 'דנה', 'and welcome'], '1 2 3', 'Not mangled.'],
      ['Hi דנה, 5 files', 'ltr', ['Hi', 'דנה,', '5', 'files'], '1 3 2 4', 'Mangled.'],
      ['plain', 'ltr', ['plain'], '1', 'nothing can change places'],
      ['', 'ltr', [], '', 'nothing can change places'],
    ]
    for (const [text, way, typed, screen, says] of cases) {
      await play.box.fill(text)
      await play.way(way)
      await expect.poll(play.typed, `${text} ${way}`).toEqual(typed)
      expect(await play.screen(), `${text} ${way}`).toBe(screen)
      await expect(play.verdict).toContainText(says)
      if (typed.length > 1) expect(await play.typedNumbers() === await play.screen(), 'the sentence says what the rows show').toBe(says === 'Not mangled.')
    }
  })

  test(`${dir}: both rows are on the same side as the text in the box`, async ({ page }) => {
    const play = await open(page, dir)
    const sides = () => page.evaluate(() => {
      const box = document.querySelector('.orders').getBoundingClientRect()
      return ['[data-order=screen] .piece', 'ol .piece'].map((s) => {
        const all = [...document.querySelectorAll(s)].map(el => el.getBoundingClientRect())
        return Math.min(...all.map(r => r.left)) - box.left < box.right - Math.max(...all.map(r => r.right)) ? 'left' : 'right'
      })
    })
    expect(await sides()).toEqual(['left', 'left'])
    expect(await play.typedNumbers()).toBe('1 2 3')
    await play.way('rtl')
    await expect.poll(sides).toEqual(['right', 'right'])
    expect(await play.typedNumbers()).toBe('1 2 3')
    await play.way('auto')
    await expect.poll(sides, 'the text starts with Hebrew').toEqual(['right', 'right'])
    await play.box.fill('joined 4821 דנה')
    await expect.poll(sides, 'the text starts with English').toEqual(['left', 'left'])
    await play.way('ltr')
    await play.box.fill('מה שלומך?')
    await expect.poll(sides, 'Hebrew in a left-to-right box').toEqual(['left', 'left'])
    expect(await play.typedNumbers()).toBe('2 1')
  })

  test(`${dir}: what's on the screen looks like the box`, async ({ page }) => {
    await open(page, dir)
    const [box, piece] = await page.evaluate(() => ['.play input', '[data-order=screen] bdo'].map((s) => {
      const { fontSize, fontFamily, fontWeight } = getComputedStyle(document.querySelector(s))
      return { fontSize, fontFamily, fontWeight }
    }))
    expect(piece).toEqual(box)
    const gap = await page.evaluate(() => document.querySelector('.orders').getBoundingClientRect().top - document.querySelector('.play input').getBoundingClientRect().bottom)
    expect(gap).toBe(0)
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
  await play.way('rtl')
  await page.waitForTimeout(1400)
  expect(await page.evaluate(() => window.heard)).toEqual([expect.stringMatching(/^Mangled\..*from the left: 2, 1\.$/)])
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
    await play.way('rtl')
    await play.way('ltr')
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
    await play.way('rtl')
    await page.waitForTimeout(400)
    expect(await page.evaluate(() => window.slid) > 0, reducedMotion).toBe(moves)
    await context.close()
  }
})
