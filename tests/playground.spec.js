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
    expect(gap).toBeCloseTo(0)
    const starts = await page.evaluate(() => ['.play input', '.orders'].map((s) => {
      const { paddingLeft, borderLeftWidth } = getComputedStyle(document.querySelector(s))
      return parseFloat(paddingLeft) + parseFloat(borderLeftWidth)
    }))
    expect(starts[0], 'the text and the pieces start at the same place').toBe(starts[1])
    await expect(page.locator('.play input')).toHaveCSS('border-bottom-left-radius', '0px')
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

for (const path of ['/play/', '/play/isolation/', '/play/sign-up/', '/play/signs/', '/play/chat/']) test(`${path} typed text is only text: nothing runs, is sent, or is saved`, async ({ page, context }) => {
  await page.goto(origins.ltr + path)
  await wake(page)
  const boxes = await page.getByRole('textbox').all()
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
    for (const box of boxes) {
      await box.fill(bad)
      await box.press('Enter')
      await expect(box).toHaveAttribute('spellcheck', 'false')
      await expect(box).toHaveAttribute('autocomplete', 'off')
      await expect(box).toHaveAttribute('maxlength', '200')
    }
    for (const button of await page.locator('.play button[aria-pressed=false]').all()) await button.focus()
    // The sign-up form shows it in its boxes only.
    if (path !== '/play/sign-up/') await expect(page.locator('.play')).toContainText(bad)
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
  for (const extra of ['?text=hacked', '#hacked', 'isolation/?q=hacked#text=hacked', `#play=${encodeURIComponent('{"text":"hacked"}')}`, `isolation/#play=${encodeURIComponent('{"fields":[{"text":"hacked"}]}')}`]) {
    await page.goto('about:blank')
    await page.goto(`${origins.ltr}/play/${extra}`, { referer: 'https://example.com/' })
    await wake(page)
    expect(await page.locator('main').innerText()).not.toContain('hacked')
    for (const box of await page.getByRole('textbox').all()) await expect(box).not.toHaveValue(/hacked/)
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

const isolation = async (page, dir) => {
  await page.goto(`${origins[dir]}/play/isolation/`)
  await wake(page)
  await page.evaluate(() => document.fonts.ready)
  const result = name => page.locator('.results section').filter({ has: page.locator(`[data-result=${name}]`) })
  return {
    result,
    says: async name => `${(await result(name).locator('.numbers b').allInnerTexts()).join(' ')} ${await result(name).locator('.verdict strong').innerText()}`,
  }
}

// Each example, glued together. In tags, they're all fine.
const glued = {
  ltr: { 'Photos': '2 1 2 3 Mangled.', 'New user': '1 2 3 Not mangled.', 'In stock': '1 2 3 Not mangled.', 'Names': '1 2 3 Mangled.' },
  rtl: { 'Photos': '1 2 3 2 Mangled.', 'New user': '1 3 2 Mangled.', 'In stock': '2 1 3 Mangled.', 'Names': '1 2 3 Not mangled.' },
}
for (const dir of dirs) {
  test(`${dir}: isolation puts every piece back`, async ({ page }) => {
    const { says } = await isolation(page, dir)
    for (const [name, result] of Object.entries(glued[dir])) {
      await page.getByRole('button', { name, exact: true }).click()
      await expect.poll(() => says('glued'), name).toBe(result)
      expect(await says('tagged'), name).toBe('1 2 3 Not mangled.')
    }
    // Without the tags, the second one is as bad as the first.
    await page.getByRole('button', { name: 'Photos', exact: true }).click()
    for (const box of await page.getByRole('checkbox', { name: 'Wrap with <bdi>' }).all()) await box.uncheck()
    await expect.poll(() => says('tagged')).toBe(glued[dir].Photos)
  })
}

test('the isolation tool wraps and isolates each piece', async ({ page }) => {
  const { result } = await isolation(page, 'ltr')
  const shown = result('tagged')
  await page.getByRole('button', { name: 'Names' }).click()
  await expect(shown.locator('.shown bdi')).toHaveCount(3)
  await expect(shown).toContainText('(עברית עם אנגלית (english parenthetical))')
  await page.getByRole('checkbox', { name: 'Wrap with <bdi>' }).first().uncheck()
  await expect(shown.locator('.shown bdi')).toHaveCount(2)
  await page.getByRole('textbox').first().fill('שלום')
  await page.getByRole('checkbox', { name: 'Parentheses' }).first().check()
  await expect(shown.locator('.shown')).toContainText('(שלום)')
  const html = version => page.locator(`[data-source=${version}]`)
  await expect(html('tagged')).toHaveText('<p><span>(שלום)</span> <bdi>(עברית עם אנגלית (english parenthetical))</bdi> <bdi>ויקידאטא Q12345</bdi></p>')
  await expect(html('glued')).toHaveText('<p>(שלום) (עברית עם אנגלית (english parenthetical)) ויקידאטא Q12345</p>')
  // It's the HTML that gives this text, and not the text itself.
  await page.getByRole('textbox').first().fill('a < b & c')
  await expect(html('glued')).toContainText('(a &lt; b &amp; c)')
  await expect(result('glued').locator('.shown')).toContainText('(a < b & c)')
  const written = await html('tagged').innerText()
  expect(await page.evaluate(h => new DOMParser().parseFromString(h, 'text/html').body.textContent, written)).toBe(await shown.locator('.shown').textContent())
})

test('the whole sentence comes before its pieces, and stays in view while they change', async ({ page }) => {
  for (const [width, height] of [[390, 844], [1280, 800]]) {
    await page.setViewportSize({ width, height })
    for (const dir of dirs) {
      await isolation(page, dir)
      const preview = page.locator('.results')
      const bottom = async () => { const b = await preview.boundingBox(); return b.y + b.height }
      await expect(page.locator('[data-result]').first()).toHaveText('דנה 12 photos Blue Door')
      expect(await bottom(), 'seen without scrolling').toBeLessThan((await page.locator('.flip').boundingBox()).y)
      expect(await bottom()).toBeLessThanOrEqual((await page.getByRole('textbox').first().boundingBox()).y)

      // Forward and back with the keyboard: what has focus is never behind the preview or the flip bar.
      await page.getByRole('textbox').first().focus()
      const stops = await page.locator('.pieces input, .pieces ~ * :is(input, button)').count()
      for (const key of ['Tab', 'Shift+Tab']) for (let i = 1; i < stops; i++) {
        await page.keyboard.press(key)
        await expect.poll(() => page.evaluate(() => {
          const { top, bottom } = document.activeElement.getBoundingClientRect(), edge = s => document.querySelector(s).getBoundingClientRect()
          return top >= edge('.results').bottom && bottom <= edge('.flip').top
        }), `${dir} ${width} ${key} ${i}`).toBe(true)
        expect((await preview.boundingBox()).y, 'the preview is in view').toBeGreaterThanOrEqual(0)
      }
    }
  }
  // A very long sentence would cover the pieces, so it scrolls away.
  await page.getByRole('textbox').first().fill('long '.repeat(30))
  await expect(page.locator('.results')).toHaveCSS('position', 'static')
})

test('ready-made texts go to the piece you were in', async ({ page }) => {
  await isolation(page, 'ltr')
  const third = page.getByRole('textbox').nth(2)
  await third.fill('')
  await expect(page.getByText('Add some to piece 3')).toBeVisible()
  await page.getByRole('button', { name: 'שלום hello' }).click()
  await expect(third).toHaveValue('שלום')
  await page.getByRole('button', { name: '2027' }).click()
  await expect(third).toHaveValue('שלום 2027')
})

test('the whole sentence can have one tag and a direction', async ({ page }) => {
  const { says } = await isolation(page, 'ltr')
  const way = name => page.getByRole('button', { name, exact: true }).click()
  const html = version => page.locator(`[data-source=${version}]`)
  await way('New user')
  await way('rtl')
  await expect(html('tagged')).toHaveText('<p dir="rtl"><bdi>דנה כהן 123</bdi> <bdi>joined</bdi> <bdi>10:53</bdi></p>')
  await expect.poll(() => says('glued')).toBe('1 3 2 Mangled.')
  expect(await says('tagged')).toBe('1 2 3 Not mangled.')
  await way('ltr')
  await expect.poll(() => says('glued')).toBe('1 2 3 Not mangled.')
  // One tag around everything takes the direction of the first letter, which is Hebrew.
  await page.getByRole('checkbox', { name: 'Wrap the one string with <bdi>' }).check()
  await expect(html('glued')).toHaveText('<p dir="ltr"><bdi>דנה כהן 123 joined 10:53</bdi></p>')
  await expect.poll(() => says('glued')).toBe('1 3 2 Mangled.')
  // What the page says about auto: it skips what's in a <bdi>.
  await way('auto')
  await expect(page.locator('[data-result=tagged]')).toHaveCSS('direction', 'ltr')
  await expect(page.getByText('With auto, the browser looks')).toBeVisible()
  for (const box of await page.getByRole('checkbox', { name: 'Wrap with <bdi>' }).all()) await box.uncheck()
  await expect(page.locator('[data-result=tagged]')).toHaveCSS('direction', 'rtl')
  await way('Show me')
  await expect.poll(() => says('tagged')).toBe('1 2 3 Not mangled.')
  const [name, joined] = await page.locator('[data-result=tagged] [data-color]').evaluateAll(all => all.map(el => el.getBoundingClientRect().left))
  expect(joined, '"joined" is to the left of the name').toBeLessThan(name)
})

test('a flip takes what was typed along, and only a flip does', async ({ page }) => {
  const sent = []
  page.on('request', r => sent.push(r.url()))
  const bad = '"><img src=x onerror="window.ran=1"> % # שלום 😀'
  await isolation(page, 'ltr')
  await page.getByRole('textbox').first().fill(bad)
  await page.getByRole('checkbox', { name: 'Parentheses' }).nth(1).check()
  await page.getByRole('checkbox', { name: 'Wrap with <bdi>' }).nth(2).uncheck()
  await page.getByRole('checkbox', { name: 'Wrap the one string' }).check()
  await page.getByRole('button', { name: 'auto', exact: true }).click()
  for (const [link, to] of [['.flip', 'rtl'], ['.flip-it a', 'ltr']]) {
    await page.locator(link).click()
    // The address is clean again.
    await expect(page).toHaveURL(`${origins[to]}/play/isolation/`)
    await expect(page.getByRole('textbox').first()).toHaveValue(bad)
    await expect(page.getByRole('textbox').nth(1)).toHaveValue('12 photos')
    await expect(page.getByRole('checkbox', { name: 'Parentheses' }).nth(1)).toBeChecked()
    await expect(page.getByRole('checkbox', { name: 'Wrap with <bdi>' }).nth(2)).not.toBeChecked()
    await expect(page.getByRole('checkbox', { name: 'Wrap the one string' })).toBeChecked()
    await expect(page.getByRole('button', { name: 'auto', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('[data-result=glued]')).toContainText(bad)
  }
  // The same in Mixed text, by keyboard.
  const play = await open(page)
  await play.box.fill(bad)
  await play.way('rtl')
  await page.locator('.flip').focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(`${origins.rtl}/play/`)
  await expect(play.box).toHaveValue(bad)
  await expect(play.box).toHaveAttribute('dir', 'rtl')
  // A right click doesn't put it in the link, so it's not in a copied one.
  await page.locator('.flip').click({ button: 'right' })
  expect(await page.locator('.flip').getAttribute('href')).not.toContain('play=')
  expect(await page.evaluate(() => window.ran)).toBeUndefined()
  expect(sent.filter(url => /onerror|%D7|play=/.test(url.split('#')[0]))).toEqual([])
})

test('every topic has the same tabs, and the flip stays on the topic', async ({ page }) => {
  await page.goto(`${origins.ltr}/play/`)
  const tabs = page.getByRole('navigation', { name: 'Playground' })
  const names = await tabs.getByRole('link').allInnerTexts()
  for (const name of names) {
    await tabs.getByRole('link', { name }).click()
    await expect(tabs.locator('[aria-current=page]')).toHaveText(name)
    expect(await tabs.getByRole('link').allInnerTexts()).toEqual(names)
    await expect(page).toHaveURL(/\/play\//)
  }
  const last = new URL(page.url()).pathname
  await page.locator('.flip').click()
  await expect(page).toHaveURL(origins.rtl + last)
})

const signUp = async (page, dir) => {
  await page.goto(`${origins[dir]}/play/sign-up/`)
  await wake(page)
  await page.evaluate(() => document.fonts.ready)
  return {
    press: name => page.getByRole('button', { name, exact: true }).click(),
  }
}
const hebrew = 'דנה כהן Dana Cohen'
/** The characters from left to right, where the browser drew them. A box is drawn as a line of text with the same direction. */
const drawn = locator => locator.evaluate((el) => {
  let line = el
  if (el.matches('input')) {
    line = document.createElement('p')
    line.textContent = el.value
    line.style.cssText = `position: absolute; white-space: pre; direction: ${getComputedStyle(el).direction}`
    document.body.append(line)
  }
  const nodes = document.createTreeWalker(line, NodeFilter.SHOW_TEXT), range = document.createRange(), all = []
  while (nodes.nextNode()) [...nodes.currentNode.data].forEach((c, i) => {
    range.setStart(nodes.currentNode, i)
    range.setEnd(nodes.currentNode, i + 1)
    all.push([[...range.getClientRects()].sort((a, b) => b.width - a.width)[0].left, c])
  })
  if (line !== el) line.remove()
  return all.sort((a, b) => a[0] - b[0]).map(c => c[1]).join('')
})

for (const dir of dirs) {
  test(`${dir}: each box of the form falls apart right to left, and not in the recommended direction`, async ({ page }) => {
    const { press } = await signUp(page, dir)
    const boxes = async () => Promise.all((await page.locator('.boxes input').all()).map(drawn))
    const fine = ['Dana C.', 'dana@example.com', '+1 (555) 010-0199', 'https://example.com/dana/']
    // Brackets are drawn mirrored, so they look like (555).
    const broken = ['.Dana C', 'dana@example.com', '010-0199 )555( 1+', '/https://example.com/dana']
    for (const [way, results] of [['none', dir === 'rtl' ? broken : fine], ['ltr', fine], ['rtl', broken], ['Recommended', fine]]) {
      await press(way)
      await expect.poll(boxes, way).toEqual(results)
    }
    expect(await page.locator('.boxes input').evaluateAll(all => all.map(el => el.dir))).toEqual(['auto', 'ltr', 'ltr', 'ltr'])
    await expect(page.locator('.boxes .source').nth(1)).toHaveText('<input dir="ltr">')
    await press(hebrew)
    await expect(page.getByRole('textbox', { name: 'Name', exact: true })).toHaveCSS('direction', 'rtl')
    // An email address only breaks while someone types it.
    await press('rtl')
    const email = page.getByRole('textbox', { name: 'Email' })
    for (const [typed, seen] of [['dana@', '@dana'], ['dana@example.', '.dana@example']]) {
      await email.fill(typed)
      expect(await drawn(email)).toBe(seen)
    }
    await expect(page.locator('.play')).not.toContainText('angled')
  })
}

test('what the page says about phone boxes is true', async ({ page }) => {
  await page.setContent('<html dir="rtl"><input type="tel"><input type="email"><input type="url">')
  expect(await page.locator('input').evaluateAll(all => all.map(el => getComputedStyle(el).direction))).toEqual(['ltr', 'rtl', 'rtl'])
})

test('the form types itself slowly, and stops when someone else types', async ({ page }) => {
  await page.clock.install({ time: 0 })
  const { press } = await signUp(page, 'rtl')
  // From here, time only passes when the test says so.
  await page.clock.pauseAt(60000)
  const box = name => page.getByRole('textbox', { name, exact: true })
  const typed = () => page.locator('.boxes input').evaluateAll(all => all.map(el => el.value))
  const whole = await typed()
  const until = async (text) => {
    for (let i = 0; i < 300 && await box('Email').inputValue() !== text; i++) await page.clock.runFor(100)
    await expect(box('Email')).toHaveValue(text)
  }
  await press('Type it for me')
  await until('dana@')
  await expect(box('Email')).toHaveClass(/typing/)
  await expect(box('Website')).toHaveValue('')
  // There's time to see where the @ went.
  await page.clock.runFor(600)
  await expect(box('Email')).toHaveValue('dana@')
  await page.clock.runFor(60000)
  expect(await typed()).toEqual(whole)
  await expect(page.locator('.typing')).toHaveCount(0)

  await press('Type it for me')
  await until('da')
  await press('Skip to the end')
  expect(await typed()).toEqual(whole)

  // Typing in a box stops it, and keeps what's there. The other boxes get their text back.
  await press('Type it for me')
  await until('dan')
  await box('Email').press('End')
  await box('Email').press('x')
  await page.clock.runFor(5000)
  expect(await typed()).toEqual([whole[0], 'danx', whole[2], whole[3]])
})

test('the strict form refuses real names, and the open one takes them', async ({ page }) => {
  const { press } = await signUp(page, 'ltr')
  await expect(page.locator('.says')).toHaveCount(0)
  await press('Sign up')
  const invalid = 'Please enter a valid name.'
  for (const [name, says] of [
    ['Dana C.', invalid], [hebrew, invalid], ['José Núñez', invalid], ['Kate O\'Brien', invalid],
    ['Dewi one name', 'Please enter your first and last name.'],
    ['Bo Li', 'Your name is too short. Use at least 6 characters.'],
  ]) {
    await press(name)
    await expect(page.locator('.says'), name).toHaveText(says)
  }
  await press('דָּנָה Dana, with vowels')
  await expect(page.getByText('You see 3 characters. A computer counts 6.')).toBeVisible()
  await press('Dana Cohen')
  await expect(page.locator('.counts')).toHaveCount(0)
  await press('Sign up')
  await expect(page.getByRole('heading', { name: 'You\'re in!' })).toBeInViewport()
  await expect(page.getByRole('textbox', { name: 'Username' })).toHaveValue('@Dana_92')
  await press('Back to the form')
  await expect(page.getByRole('button', { name: 'Sign up', exact: true })).toBeFocused()
  await press('José Núñez')
  await press('Sign up')
  await press('Fix the form')
  await expect(page.locator('.inside')).toBeFocused()
  await expect(page.getByRole('textbox', { name: 'Your name' })).toHaveValue('José Núñez')
  await press('Back to the form')
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill(' ')
  await page.keyboard.press('Enter')
  await expect(page.getByText('What should we call you?')).toBeVisible()
  await expect(page.locator('input[type=password]')).toHaveCount(0)
})

// Username, welcome, list of members, from left to right. Hebrew letters come out backwards.
const right = { [hebrew]: ['92_הנד@', 'Welcome, ןהכ הנד!', 'ןהכ הנד - 3 posts'], 'Bo Li': ['@Bo_92', 'Welcome, Bo Li!', 'Bo Li - 3 posts'] }
const wrong = {
  ltr: { [hebrew]: ['@92_הנד', 'Welcome, ןהכ הנד!', '3 - ןהכ הנד posts'], 'Bo Li': right['Bo Li'] },
  rtl: { [hebrew]: ['92_הנד@', '!ןהכ הנד ,Welcome', 'posts 3 - ןהכ הנד'], 'Bo Li': ['Bo_92@', '!Welcome, Bo Li', 'Bo Li - 3 posts'] },
}
for (const dir of dirs) {
  test(`${dir}: a name breaks on the page, and the fix puts it back`, async ({ page }) => {
    const { press } = await signUp(page, dir)
    const places = async () => Promise.all((await page.locator('[data-place]').all()).map(drawn))
    await press('Sign up')
    await press('Fix the form')
    const fix = page.getByRole('checkbox', { name: 'Fix the page too' })
    for (const name of [hebrew, 'Bo Li']) {
      await press(name)
      await fix.uncheck()
      await expect.poll(places, name).toEqual(wrong[dir][name])
      await fix.check()
      await expect.poll(places, name).toEqual(right[name])
    }
    await expect(page.locator('.source')).toHaveText(['<input dir="auto" value="@Bo_92" readonly>', '<p dir="ltr">Welcome, <bdi>Bo Li</bdi>!</p>', '<p dir="ltr"><bdi>Bo Li</bdi> - 3 posts</p>'])
  })
}

test('after signing up, a name is still only text, and a flip takes everything along', async ({ page }) => {
  const { press } = await signUp(page, 'ltr')
  await press('Recommended')
  await page.getByRole('textbox', { name: 'Phone number' }).fill('123')
  await press('Sign up')
  await press('Fix the form')
  const bad = '"><img/src=x/onerror="window.ran=1"> שלום'
  await page.getByRole('textbox', { name: 'Your name' }).fill(bad)
  await page.getByRole('checkbox').check()
  await page.locator('.flip').click()
  await expect(page).toHaveURL(`${origins.rtl}/play/sign-up/`)
  await expect(page.getByRole('textbox', { name: 'Your name' })).toHaveValue(bad)
  await expect(page.getByRole('checkbox')).toBeChecked()
  await expect(page.locator('[data-place=welcome]')).toHaveText(`Welcome, ${bad}!`)
  await expect(page.locator('.source').nth(0)).toContainText('&quot;>&lt;img/src=x/onerror=&quot;window.ran=1&quot;>_92')
  expect(await page.locator('.play :is(img, script)').count()).toBe(0)
  expect(await page.evaluate(() => window.ran)).toBeUndefined()
  await press('Back to the form')
  await expect(page.getByRole('textbox', { name: 'Phone number' })).toHaveValue('123')
  await expect(page.getByRole('button', { name: 'Recommended' })).toHaveAttribute('aria-pressed', 'true')
})

test('the direction buttons stay in view, and never cover what has focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await signUp(page, 'rtl')
  await page.getByRole('textbox', { name: 'Name', exact: true }).focus()
  const stops = await page.locator('.card :is(input, button)').count()
  for (const key of ['Tab', 'Shift+Tab']) for (let i = 2; i < stops; i++) {
    await page.keyboard.press(key)
    await expect.poll(() => page.evaluate(() => {
      const { top, bottom } = document.activeElement.getBoundingClientRect(), edge = s => document.querySelector(s).getBoundingClientRect()
      return top >= edge('.switch').bottom && bottom <= edge('.flip').top && edge('.switch').top >= 0
    }), `${key} ${i}`).toBe(true)
  }
})

const signs = async (page, dir) => {
  await page.goto(`${origins[dir]}/play/signs/`)
  await wake(page)
  await page.evaluate(() => document.fonts.ready)
  return {
    press: name => page.getByRole('button', { name, exact: true }).click(),
    readings: () => page.locator('[data-reading]').evaluateAll(all => all.map(el => `${el.dataset.reading}: ${el.querySelector('.says').textContent}${el.querySelector('.meant') ? ' (typed)' : ''}`)),
    spaces: page.getByRole('checkbox', { name: 'With spaces around it' }),
  }
}

for (const dir of dirs) {
  test(`${dir}: the dash decides which way the hours go`, async ({ page }) => {
    const { press, readings, spaces } = await signs(page, dir)
    const sign = page.locator('[data-sign]')
    const night = 'Closed from 23:00 to 06:00', day = 'Closed from 06:00 to 23:00'
    const together = [`right: ${day}`, `left: ${night} (typed)`], turned = [`right: ${night} (typed)`, `left: ${day}`]
    // Nothing gives it away before people answer.
    await expect(page.locator('[data-reading]')).toHaveCount(0)
    await press('I can\'t tell')
    await expect(page.getByRole('button', { name: 'I can\'t tell' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('Nobody can.')).toBeVisible()
    for (const [button, space, drawing, result] of [
      ['- Short dash', false, '23:00-06:00 רוגס', together],
      ['- Short dash', true, '06:00 - 23:00 רוגס', turned],
      ['– Long dash', false, '06:00–23:00 רוגס', turned],
      ['– Long dash', true, '06:00 – 23:00 רוגס', turned],
    ]) {
      await press(button)
      await spaces.setChecked(space)
      await expect.poll(readings, `${button} ${space}`).toEqual(result)
      expect(await drawn(sign)).toBe(drawing)
      await expect(page.getByRole('button', { name: button })).toHaveAttribute('aria-pressed', 'true')
    }
    await press('The word "to"')
    await expect.poll(readings).toEqual([`only: ${night}`])
    expect(await drawn(sign)).toBe('06:00 דע 23:00 רוגס')
    await expect(spaces).toBeDisabled()
    await press('English')
    expect(await drawn(sign)).toBe('Closed 23:00 to 06:00')
    await press('- Short dash')
    await expect.poll(readings).toEqual([`only: ${night}`])
    await press('A toy')
    await press('Hebrew')
    await spaces.uncheck()
    await expect.poll(readings).toEqual(['right: From 36 to 6 months', 'left: From 6 to 36 months (typed)'])
  })
}

test('the bar shows the hours, and only when they are hours', async ({ page }) => {
  const { press } = await signs(page, 'rtl')
  await press('At night')
  const closed = () => page.locator('[data-reading=left] .day i').evaluateAll(all => all.flatMap((el, hour) => el.classList.contains('closed') ? hour : []))
  expect(await closed()).toEqual([0, 1, 2, 3, 4, 5, 23])
  await expect(page.locator('[data-reading=left] .length')).toHaveText('7 hours a day')
  const from = page.getByRole('textbox', { name: 'From' })
  await from.fill('5:00')
  await expect.poll(closed).toEqual([5])
  await expect(page.locator('[data-reading=left] .length')).toHaveText('1 hour a day')
  for (const odd of ['', '25:00', '06:00', '5:30', 'שלום']) {
    await from.fill(odd)
    await expect(page.locator('.day'), odd).toHaveCount(0)
  }
})

test('on a phone, the sign stays in view and the controls don\'t jump', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const { press } = await signs(page, 'ltr')
  await press('All day')
  for (const name of ['– Long dash', 'The word "to"', 'A toy', '- Short dash', 'English', 'Hebrew']) {
    const button = page.getByRole('button', { name, exact: true })
    await button.scrollIntoViewIfNeeded()
    const before = (await button.boundingBox()).y
    await button.click()
    await page.waitForTimeout(150)
    expect(Math.abs((await button.boundingBox()).y - before), name).toBeLessThan(2)
    await expect(page.locator('[data-sign]')).toBeInViewport({ ratio: 1 })
  }
  const stops = await page.locator('.controls :is(input, button):enabled').count()
  for (const key of ['Shift+Tab', 'Tab']) for (let i = 1; i < stops - 3; i++) {
    await page.keyboard.press(key)
    await expect.poll(() => page.evaluate(() => {
      const { top, bottom } = document.activeElement.getBoundingClientRect(), edge = s => document.querySelector(s).getBoundingClientRect()
      return top >= edge('.board').bottom && bottom <= edge('.flip').top
    }), `${key} ${i}`).toBe(true)
  }
  // The tabs take two rows at most.
  expect(new Set(await page.locator('.tabs a').evaluateAll(all => all.map(el => el.getBoundingClientRect().top))).size).toBeLessThan(3)
})

test('a flip takes the sign along', async ({ page }) => {
  const { press, readings } = await signs(page, 'ltr')
  await press('– Long dash')
  await page.getByRole('textbox', { name: 'From' }).fill('20:00')
  const before = await readings()
  await page.locator('.flip').click()
  await expect(page).toHaveURL(`${origins.rtl}/play/signs/`)
  await expect(page.getByRole('textbox', { name: 'From' })).toHaveValue('20:00')
  await expect(page.getByRole('button', { name: '– Long dash' })).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(readings).toEqual(before)
})

test('the home page, Resources and llms.txt link to every tab', async ({ page, request }) => {
  await page.goto(`${origins.ltr}/play/`)
  const tabs = await page.locator('nav.tabs a').evaluateAll(all => all.map(a => a.getAttribute('href')))
  expect(tabs.length).toBeGreaterThan(3)
  for (const [path, where] of [['/', '#playground'], ['/explained/', 'article']]) {
    await page.goto(origins.ltr + path)
    for (const tab of tabs) await expect(page.locator(`${where} a[href="${tab}"]`), `${path} to ${tab}`).toHaveCount(1)
  }
  const list = await (await request.get(`${origins.ltr}/llms.txt`)).text()
  for (const tab of tabs) expect(list).toContain(`(https://rtl.wtf${tab})`)
  await page.goto(`${origins.ltr}/explained/bidiintro.html`)
  await expect(page.locator('article a[href="/play/"]').first()).toBeVisible()
})

const iconsPage = async (page, dir) => {
  await page.goto(`${origins[dir]}/play/icons/`)
  await wake(page)
  const turned = () => page.locator('.app button').evaluateAll(all => all.filter(el => new DOMMatrix(getComputedStyle(el.querySelector('svg')).transform).a === -1).map(el => el.dataset.icon).sort())
  return { press: name => page.getByRole('button', { name, exact: true }).click(), turned, says: page.locator('.says') }
}

for (const dir of dirs) {
  test(`${dir}: icons flip one by one, all at once, or as recommended`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const { press, turned, says } = await iconsPage(page, dir)
    expect(await turned()).toEqual([])
    await expect(says).toContainText('Back: not flipped')
    await press('Back')
    expect(await turned()).toEqual(['back'])
    await expect(page.getByRole('button', { name: 'Back' })).toHaveAttribute('aria-pressed', 'true')
    await expect(says).toContainText('Back: flipped')
    await press('Back')
    expect(await turned()).toEqual([])
    await press('All')
    expect(await turned()).toHaveLength(await page.locator('.app button').count())
    await press('Recommended')
    expect(await turned()).toEqual(['article', 'back', 'next', 'quote', 'redo', 'undo'])
    await expect(says).toContainText('Six icons flip, and seven stay. Three of those')
    await press('Play')
    await expect(says).toContainText('Leave it. Now it looks like rewind.')
    await expect(page.getByRole('button', { name: 'Recommended' })).toHaveAttribute('aria-pressed', 'false')
    // The app is right-to-left on both sites, so undo and redo trade places.
    const left = async name => (await page.getByRole('button', { name, exact: true }).boundingBox()).x
    expect(await left('Undo')).toBeGreaterThan(await left('Redo'))
    expect(await left('Back')).toBeGreaterThan(await left('Help'))
  })
}

test('on a phone, the note about an icon stays in view, and the app doesn\'t jump', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await iconsPage(page, 'rtl')
  const note = page.locator('.note')
  for (const name of ['Back', 'Undo', 'Article', 'Help', 'Calendar', 'Next', 'Play']) {
    const button = page.getByRole('button', { name, exact: true })
    await button.scrollIntoViewIfNeeded()
    for (let i = 0; i < 2; i++) {
      const before = (await button.boundingBox()).y
      await button.click()
      await expect(note).toContainText(`${name}: `)
      expect(Math.abs((await button.boundingBox()).y - before), name).toBeLessThan(2)
      await expect(note).toBeInViewport({ ratio: 1 })
    }
  }
})

test('a flip takes the icons along', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { press, turned } = await iconsPage(page, 'ltr')
  await press('Recommended')
  await press('Search')
  const before = await turned()
  await page.locator('.flip').click()
  await expect(page).toHaveURL(`${origins.rtl}/play/icons/`)
  await expect.poll(turned).toEqual(before)
  await expect(page.locator('.says')).toContainText('Search: flipped')
})

const chat = async (page, dir, still = true) => {
  await page.emulateMedia({ reducedMotion: still ? 'reduce' : 'no-preference' })
  await page.goto(`${origins[dir]}/play/chat/`)
  await wake(page)
  return {
    press: name => page.getByRole('button', { name, exact: true }).click(),
    went: () => page.locator('[data-answer] p').evaluateAll(all => all.map(p => getComputedStyle(p).direction).join(' ')),
    says: page.locator('.says'),
    answer: page.locator('[data-answer]'),
  }
}

for (const dir of dirs) {
  test(`${dir}: each way to decide on a direction`, async ({ page }) => {
    const { press, went, says } = await chat(page, dir)
    for (const [example, none, once, each, known] of [
      ['English word first', dir, 'ltr', 'ltr', 'rtl'],
      ['With code', dir, 'rtl', 'rtl', 'rtl'],
      ['Two paragraphs', `${dir} ${dir}`, 'ltr ltr', 'ltr rtl', 'rtl rtl'],
      ['In English', dir, 'rtl', 'rtl', 'ltr'],
    ]) {
      await press(example)
      const right = known.split(' ')[0]
      for (const [way, result] of [['no dir', none], ['dir="auto" on the whole answer', once], ['dir="auto" on each paragraph', each], ['dir from the known language', known]]) {
        await press(way)
        await expect.poll(went, `${example}, ${way}`).toBe(result)
        await expect(says.getByText('But this answer is in'), `${example}, ${way}`).toHaveCount(result.split(' ').some(d => d !== right) ? 1 : 0)
        await expect(says).toContainText(result.split(' ')[0])
      }
    }
    await expect(says).toContainText('the app knows it\'s in English')
    await press('Hebrew: lang="he" dir="rtl"')
    await expect.poll(went).toBe('rtl')
    await expect(page.locator('[data-source]')).toContainText('<div lang="he" dir="rtl">')
  })

  test(`${dir}: code keeps its dot`, async ({ page }) => {
    const { press, says, answer } = await chat(page, dir)
    await press('With code')
    const path = answer.locator('code').last()
    expect(await drawn(path)).toBe('index.html/.')
    await expect(says).toContainText('Its first dot is on the wrong side.')
    await page.getByRole('checkbox', { name: 'dir="ltr" on every <code>' }).check()
    await expect(says).not.toContainText('dot')
    expect(await drawn(path)).toBe('./index.html')
  })

  test(`${dir}: a guess makes the answer jump, and a known language doesn't`, async ({ page }) => {
    const { press, went, answer } = await chat(page, dir, false)
    await press('With code')
    for (const [way, first] of [['dir="auto" on the whole answer', 'ltr'], ['dir="auto" on each paragraph', 'ltr'], ['dir from the known language', 'rtl']]) {
      await press(way)
      await expect(answer.locator('.dots')).toBeVisible()
      expect(await went(), way).toBe(first)
      await expect(answer, way).toContainText('כדי')
      expect(await went(), way).toBe('rtl')
    }
    await expect(answer).toHaveText('כדי להתקין, הריצו npm install ואז פתחו את ./index.html. זהו!')
  })
}

test('an answer of your own, and a flip takes it along', async ({ page }) => {
  const { press, went, says, answer } = await chat(page, 'ltr')
  const box = page.getByRole('textbox')
  await box.fill('123\n\n`npm` שלום\nhello')
  await press('dir="auto" on each paragraph')
  await expect.poll(went).toBe('ltr ltr ltr')
  await expect(says).toContainText('Paragraph 1 has no letters')
  await expect(says).toContainText('Paragraph 2 starts with the letter n')
  // auto skips code that has a direction of its own.
  await page.getByRole('checkbox', { name: 'dir="ltr" on every <code>' }).check()
  await expect.poll(went).toBe('ltr rtl ltr')
  await expect(says).toContainText('Paragraph 2 starts with the letter ש')
  await expect(says).not.toContainText('But this answer')
  await page.locator('.flip').click()
  await expect(page).toHaveURL(`${origins.rtl}/play/chat/`)
  await expect(box).toHaveValue('123\n\n`npm` שלום\nhello')
  await expect(answer.locator('p')).toHaveCount(3)
  await expect(page.getByRole('checkbox', { name: 'dir="ltr" on every <code>' })).toBeChecked()
  await expect(page.getByRole('button', { name: 'dir="auto" on each paragraph' })).toHaveAttribute('aria-pressed', 'true')
})

test('on a phone, the answer stays in view and doesn\'t change its height while it\'s written', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const { press, answer } = await chat(page, 'rtl', false)
  await press('Two paragraphs')
  const height = async () => (await page.locator('.chat').boundingBox()).height
  await expect(answer.locator('.dots')).toBeVisible()
  const before = await height()
  for (const name of ['dir="auto" on each paragraph', 'dir from the known language', 'no dir']) {
    await press(name)
    await expect(page.locator('.chat')).toBeInViewport({ ratio: 1 })
  }
  await expect(answer).toContainText('זהו!', { timeout: 10000 })
  expect(Math.abs(await height() - before)).toBeLessThan(2)
})

for (const dir of dirs) {
  test(`${dir}: the names of the chat's controls read in order`, async ({ page }) => {
    const { press } = await chat(page, dir)
    await press('dir from the known language')
    const names = page.locator('.controls .row button, .check span')
    expect(await names.count()).toBe(7)
    for (const name of await names.all()) expect(await drawn(name)).toBe(await name.textContent())
  })
}
