// Where text lands on the screen. That's what this site is about, and browsers can differ, so this runs in all three engines.
// If one of these fails, a page is telling people something that isn't true.
import { expect, test } from '@playwright/test'
import { dirs, drawn, origins, wake } from './pages.js'

const open = async (page, dir, path) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(origins[dir] + path)
  await wake(page)
  await page.evaluate(() => document.fonts.ready)
  return name => page.getByRole('button', { name, exact: true }).click()
}

for (const dir of dirs) {
  test(`${dir}: the demos on the home page`, async ({ page }) => {
    await open(page, dir, '/')
    expect(await drawn(page.locator('.question dd').first())).toMatch(/^\?Where/)
    expect(await drawn(page.locator('.question dd').last())).toMatch(/\?$/)
    const isolation = page.locator('#isolation'), [latin, reviews, message] = await isolation.locator('li').all()
    expect(await drawn(latin)).toMatch(/Blue.*3/)
    expect(await drawn(reviews)).toMatch(/3.*הפק/)
    expect(await drawn(message)).toMatch(/123.*הנד/)
    await isolation.getByRole('button', { name: 'Yes' }).click()
    await expect.poll(() => drawn(reviews)).toMatch(/הפק.*3/)
    expect(await drawn(message)).toMatch(/הנד.*123/)
    const chat = page.locator('#chat')
    await chat.getByRole('button', { name: 'With direction handled' }).click()
    await expect(chat.locator('.ai')).toHaveCSS('direction', 'rtl')
  })

  test(`${dir}: the samples on concept pages do what they say`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const samples = async (id) => {
      await page.goto(`${origins[dir]}/c/${id}/`)
      await page.evaluate(() => document.fonts.ready)
      return n => page.locator('.sample > div').nth(n)
    }
    let at = await samples('bidi.isolate-user-content')
    expect(await drawn(at(0).locator('p').last())).toMatch(/^3 - .* reviews$/)
    expect(await drawn(at(1).locator('p').last())).toMatch(/- 3 reviews$/)
    expect(await drawn(at(2))).toMatch(/^User 123 /)
    expect(await drawn(at(3))).toMatch(/ 123 sent you a message$/)

    at = await samples('bidi.neutral-characters')
    expect(await drawn(at(0))).toMatch(/!$/)
    expect(await drawn(at(1))).toMatch(/^!/)
    expect(await drawn(at(2))).toBe('2 = 3 - 5')
    expect(await drawn(at(3))).toBe('5 - 3 = 2')
    expect(await drawn(at(4).locator('p').first())).toMatch(/^23:00 - 06:00 /)
    expect(await drawn(at(4).locator('p').last())).toMatch(/^06:00-23:00 /)

    at = await samples('bidi.code-stays-ltr')
    expect(await drawn(at(0).locator('p').first())).toMatch(/^0199 010 555 1\+/)
    expect(await drawn(at(0).locator('p').last())).toMatch(/^help--/)
    expect(await drawn(at(1).locator('p').first())).toMatch(/^\+1 555 010 0199/)
    expect(await drawn(at(1).locator('p').last())).toMatch(/^--help/)

    // Why the advice is to set the direction when the language is known.
    at = await samples('ai.chat-mixed-direction')
    expect(await drawn(at(0))).toMatch(/^React /)
    expect(await drawn(at(1))).toMatch(/ React$/)

    at = await samples('layout.transforms-and-positioning')
    const inside = n => at(n).locator('.switch').evaluate((el) => {
      const track = el.getBoundingClientRect(), knob = el.firstElementChild.getBoundingClientRect()
      return knob.left >= track.left - 1 && knob.right <= track.right + 1
    })
    expect(await inside(0)).toBe(false)
    expect(await inside(1)).toBe(true)
  })

  test(`${dir}: isolation puts every piece back`, async ({ page }) => {
    const press = await open(page, dir, '/play/isolation/')
    const says = async (name) => {
      const result = page.locator('.results section').filter({ has: page.locator(`[data-result=${name}]`) })
      return `${(await result.locator('.numbers b').allInnerTexts()).join(' ')} ${await result.locator('.verdict strong').innerText()}`
    }
    for (const [name, result] of Object.entries(glued[dir])) {
      await press(name)
      await expect.poll(() => says('glued'), name).toBe(result)
      expect(await says('tagged'), name).toBe('1 2 3 Not mangled.')
    }
  })

  test(`${dir}: the sign-up form and the page after it`, async ({ page }) => {
    const press = await open(page, dir, '/play/sign-up/')
    const all = selector => async () => Promise.all((await page.locator(selector).all()).map(drawn))
    const fine = ['Dana C.', 'dana@example.com', '+1 (555) 010-0199', 'https://example.com/dana/']
    // Brackets are drawn mirrored, so they look like (555).
    const broken = ['.Dana C', 'dana@example.com', '010-0199 )555( 1+', '/https://example.com/dana']
    for (const [way, results] of [['none', dir === 'rtl' ? broken : fine], ['ltr', fine], ['rtl', broken], ['Recommended', fine]]) {
      await press(way)
      await expect.poll(all('.boxes input'), way).toEqual(results)
    }
    await press('Sign up')
    await press('Fix the form')
    for (const name of [hebrew, 'Bo Li']) {
      await press(name)
      await page.getByRole('checkbox', { name: 'Fix the page too' }).uncheck()
      await expect.poll(all('[data-place]'), name).toEqual(wrong[dir][name])
      await page.getByRole('checkbox', { name: 'Fix the page too' }).check()
      await expect.poll(all('[data-place]'), name).toEqual(right[name])
    }
  })

  test(`${dir}: which dir the chat's answer gets`, async ({ page }) => {
    const press = await open(page, dir, '/play/chat/')
    const went = () => page.locator('[data-answer] p').evaluateAll(all => all.map(p => getComputedStyle(p).direction).join(' '))
    for (const [example, none, whole, each, known] of [
      ['Two paragraphs', `${dir} ${dir}`, 'ltr ltr', 'ltr rtl', 'rtl rtl'],
      ['In English', dir, 'rtl', 'rtl', 'ltr'],
    ]) {
      await press(example)
      for (const [way, result] of [['no dir', none], ['dir="auto" on the whole answer', whole], ['dir="auto" on each paragraph', each], ['dir from the known language', known]]) {
        await press(way)
        await expect.poll(went, `${example}, ${way}`).toBe(result)
      }
    }
  })
}

// Each example, glued together. In tags, they're all fine.
const glued = {
  ltr: { 'Photos': '2 1 2 3 Mangled.', 'New user': '1 2 3 Not mangled.', 'In stock': '1 2 3 Not mangled.', 'Names': '1 2 3 Mangled.' },
  rtl: { 'Photos': '1 2 3 2 Mangled.', 'New user': '1 3 2 Mangled.', 'In stock': '2 1 3 Mangled.', 'Names': '1 2 3 Not mangled.' },
}
const hebrew = 'דנה כהן Dana Cohen'
// Username, welcome, list of members, from left to right. Hebrew letters come out backwards.
const right = { [hebrew]: ['92_הנד@', 'Welcome, ןהכ הנד!', 'ןהכ הנד - 3 posts'], 'Bo Li': ['@Bo_92', 'Welcome, Bo Li!', 'Bo Li - 3 posts'] }
const wrong = {
  ltr: { [hebrew]: ['@92_הנד', 'Welcome, ןהכ הנד!', '3 - ןהכ הנד posts'], 'Bo Li': right['Bo Li'] },
  rtl: { [hebrew]: ['92_הנד@', '!ןהכ הנד ,Welcome', 'posts 3 - ןהכ הנד'], 'Bo Li': ['Bo_92@', '!Welcome, Bo Li', 'Bo Li - 3 posts'] },
}

// The boxes and the signs have a direction of their own, so these are the same on both sites.
test('mixed text: the order shown is the order on the screen', async ({ page }) => {
  const press = await open(page, 'rtl', '/play/')
  for (const [text, way, order, says] of [
    ['דנה כהן 4821 joined', 'ltr', '2 1 3', 'Mangled.'],
    ['מה שלומך?', 'ltr', '1 2', 'Mangled.'],
    ['מה שלומך?', 'auto', '1', 'nothing can change places'],
    ['+1 (555) 010-0199', 'rtl', '5 4 3 2 1', 'Mangled.'],
    ['אני אוהבת pizza מאוד', 'rtl', '3 2 1', 'Not mangled.'],
    ['Hi דנה and welcome', 'ltr', '1 2 3', 'Not mangled.'],
  ]) {
    await page.getByRole('textbox').fill(text)
    await press(way)
    // By where the pieces really are, from the left.
    await expect.poll(() => page.locator('[data-order=screen] b').evaluateAll(all => all.map(el => [el.getBoundingClientRect().left, el.textContent]).sort((a, b) => a[0] - b[0]).map(b => b[1]).join(' ')), `${text} ${way}`).toBe(order)
    await expect(page.locator('.verdict')).toContainText(says)
  }
})

test('signs: the dash decides which way the hours go', async ({ page }) => {
  const press = await open(page, 'ltr', '/play/signs/')
  const sign = page.locator('[data-sign]')
  for (const [button, spaces, drawing] of [
    ['- Short dash', true, '06:00 - 23:00 רוגס'],
    ['– Long dash', false, '06:00–23:00 רוגס'],
    ['- Short dash', false, '23:00-06:00 רוגס'],
  ]) {
    await press(button)
    await page.getByRole('checkbox', { name: 'With spaces around it' }).setChecked(spaces)
    await expect.poll(() => drawn(sign), `${button} ${spaces}`).toBe(drawing)
  }
  await press('The word "to"')
  await expect.poll(() => drawn(sign)).toBe('06:00 דע 23:00 רוגס')
})

test('chat: a guess makes the answer jump, and a known language doesn\'t', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const press = await open(page, 'rtl', '/play/chat/'), answer = page.locator('[data-answer]')
  const went = () => answer.locator('p').evaluate(p => getComputedStyle(p).direction)
  await press('With code')
  for (const [way, first] of [['dir="auto" on the whole answer', 'ltr'], ['dir from the known language', 'rtl']]) {
    await press(way)
    await expect(answer.locator('.dots')).toBeVisible()
    expect(await went(), way).toBe(first)
    await expect(answer, way).toContainText('כדי')
    expect(await went(), way).toBe('rtl')
  }
})

test('chat: code keeps its dot with dir="ltr"', async ({ page }) => {
  const press = await open(page, 'rtl', '/play/chat/'), path = page.locator('[data-answer] code').last()
  await press('With code')
  expect(await drawn(path)).toBe('index.html/.')
  await page.getByRole('checkbox', { name: 'dir="ltr" on every <code>' }).check()
  await expect.poll(() => drawn(path)).toBe('./index.html')
})

test('phone boxes go left to right on their own, and email and address boxes don\'t', async ({ page }) => {
  await page.setContent('<html dir="rtl"><input type="tel"><input type="email"><input type="url">')
  expect(await page.locator('input').evaluateAll(all => all.map(el => getComputedStyle(el).direction))).toEqual(['ltr', 'rtl', 'rtl'])
})

test('one invisible character turns the file name around', async ({ page }) => {
  await page.goto(`${origins.rtl}/explained/animated-bmp.html`)
  expect(await drawn(page.locator('td code').nth(0))).toBe('pmb.gif')
  expect(await drawn(page.locator('td code').nth(1))).toBe('fig.bmp')
})
