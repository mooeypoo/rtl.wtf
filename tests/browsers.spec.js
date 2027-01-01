// What may differ between Chrome, Firefox and Safari: where text lands, and the demos.
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { expect, test } from '@playwright/test'
import { dirs, origins, wake } from './pages.js'

/** Left edge of some characters inside an element, in pixels. */
const leftOf = (locator, text) => locator.evaluate((el, text) => {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const at = walk.currentNode.data.indexOf(text)
    if (at < 0) continue
    const range = document.createRange()
    range.setStart(walk.currentNode, at)
    range.setEnd(walk.currentNode, at + text.length)
    return range.getBoundingClientRect().left
  }
  throw new Error(`No "${text}"`)
}, text)

for (const dir of dirs) {
  test.describe(dir, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(origins[dir])
      await wake(page)
    })

    test('the question mark goes where the page says it does', async ({ page }) => {
      const english = page.locator('.question dd').first(), hebrew = page.locator('.question dd').last()
      expect(await leftOf(english, '?')).toBeLessThan(await leftOf(english, 'Where'))
      expect(await leftOf(hebrew, '?')).toBeGreaterThan(await leftOf(hebrew, 'לאן'))
    })

    test('isolation puts the numbers back where they belong', async ({ page }) => {
      const demo = page.locator('#isolation'), [latin, reviews, message] = await demo.locator('li').all()
      // The plain English line is fine either way.
      const plain = async () => await leftOf(latin, 'Blue') < await leftOf(latin, '3')
      expect(await plain()).toBe(true)
      expect(await leftOf(reviews, '3')).toBeLessThan(await leftOf(reviews, 'קפה'))
      // Hebrew starts on the right, and so should a name that starts with a number.
      expect(await leftOf(message, '123')).toBeLessThan(await leftOf(message, 'דנה'))
      await demo.getByRole('button', { name: 'Yes' }).click()
      expect(await plain()).toBe(true)
      expect(await leftOf(reviews, '3')).toBeGreaterThan(await leftOf(reviews, 'קפה'))
      expect(await leftOf(message, '123')).toBeGreaterThan(await leftOf(message, 'דנה'))
      await expect(demo.locator('li bdi')).toHaveCount(3)
    })

    test('the back arrow turns on the right-to-left site only', async ({ page }) => {
      const demo = page.locator('#mirror-or-not')
      await demo.getByRole('button', { name: 'Flip it' }).click()
      await expect(demo.locator('.answer')).toHaveText(/^Yes\./)
      await expect(demo.locator('svg')).toHaveCSS('transform', dir === 'rtl' ? 'matrix(-1, 0, 0, 1, 0, 0)' : 'matrix(1, 0, 0, 1, 0, 0)')
      await demo.getByRole('button', { name: 'Next one' }).click()
      await demo.getByRole('button', { name: 'Leave it' }).click()
      await expect(demo.getByRole('button', { name: 'Next one' })).toBeFocused()
    })

    test('the text box turns', async ({ page }) => {
      const demo = page.locator('#text-box')
      for (const d of ['rtl', 'auto', 'ltr']) {
        await demo.getByRole('button', { name: d }).click()
        await expect(demo.getByRole('textbox')).toHaveAttribute('dir', d)
      }
    })

    test('the chat answer reads in order once direction is handled', async ({ page }) => {
      const demo = page.locator('#chat'), answer = demo.locator('.ai')
      expect(await leftOf(answer, 'npm')).toBeLessThan(await leftOf(answer, 'index'))
      await demo.getByRole('button', { name: 'With direction handled' }).click()
      await expect(answer).toHaveText('כדי להתקין, הריצו npm install ואז פתחו את index.html. זהו!')
      const [install, file] = [answer.locator('code').first(), answer.locator('code').last()]
      await expect(install).toHaveCSS('direction', 'ltr')
      const [a, b] = [await install.boundingBox(), await file.boundingBox()]
      expect(a.y < b.y - 5 || a.x > b.x).toBe(true)
    })

    test('our own fonts load, Hebrew included', async ({ page }) => {
      const loaded = await page.evaluate(async () => {
        await document.fonts.ready
        return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replaceAll('"', ''))
      })
      expect(loaded).toEqual(expect.arrayContaining(['Anybody', 'Familjen Grotesk', 'JetBrains Mono', 'Noto Sans Hebrew']))
    })
  })
}

test('YouTube loads only after pressing play', async ({ page }) => {
  const outside = []
  await page.route(/youtube/, (route) => {
    outside.push(route.request().url())
    return route.fulfill({ contentType: 'text/html', body: 'video' })
  })
  await page.goto(`${origins.rtl}/talks/2018-08-23-bidi-wat.html`)
  await page.locator('.video').scrollIntoViewIfNeeded()
  expect(outside).toEqual([])
  await page.getByRole('button', { name: 'Play the video' }).click()
  await expect(page.locator('.video iframe')).toHaveAttribute('title', 'Lightning talk: BiDi WAT??')
  await expect.poll(() => outside[0]).toContain('youtube-nocookie.com/embed/17R_P_oRYnM?autoplay=1&start=2159')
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

  await page.goto(`${origins.ltr}/talks/2016-11-02-linux-conf-au.html`)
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

test('the isolation tool wraps and isolates each field', async ({ page }) => {
  await page.goto(`${origins.ltr}/explained/tools/multistringisolation.html`)
  await wake(page)
  const shown = page.locator('[data-result=tags]')
  await expect(shown.locator('bdi')).toHaveCount(1)
  await page.getByRole('checkbox', { name: 'Wrap with <bdi>' }).first().check()
  await expect(shown.locator('bdi')).toHaveCount(2)
  await page.getByRole('textbox').first().fill('שלום')
  await page.getByRole('checkbox', { name: 'Wrap with parentheses' }).first().check()
  await expect(shown).toContainText('(שלום)')
  await expect(page.getByText('<bdi>(field1)</bdi>')).toBeVisible()
})

test('the chat types its answer when motion is fine', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'no-preference' })
  const page = await context.newPage()
  await page.goto(origins.ltr)
  await wake(page)
  await page.locator('#chat').getByRole('button', { name: 'With direction handled' }).click()
  await expect(page.locator('#chat .ai')).not.toContainText('index.html', { timeout: 300 })
  await expect(page.locator('#chat .ai')).toContainText('זהו!')
  await context.close()
})

/** The characters of an element in the order they're drawn, from left to right. */
const drawn = locator => locator.evaluate((el) => {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), chars = [], range = document.createRange()
  while (walk.nextNode()) {
    for (let i = 0; i < walk.currentNode.length; i++) {
      range.setStart(walk.currentNode, i)
      range.setEnd(walk.currentNode, i + 1)
      const box = range.getBoundingClientRect()
      if (box.width) chars.push([box.left, walk.currentNode.data[i]])
    }
  }
  return chars.sort((a, b) => a[0] - b[0]).map(c => c[1]).join('')
})

for (const dir of dirs) {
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
}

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
