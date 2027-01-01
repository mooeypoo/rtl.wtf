// What may differ between Chrome, Firefox and Safari: where text lands, and the demos.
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

    test('isolation puts the words back in order', async ({ page }) => {
      const demo = page.locator('#isolation'), line = demo.locator('.line')
      // First letters, in reading order. Without isolation the two Hebrew words trade places on ltr.wtf.
      const order = async () => {
        const at = []
        for (const word of ['Test', 'String', 'עברית', 'אנגלית']) at.push(await leftOf(line, word))
        return dir === 'rtl' ? at.map(x => -x) : at
      }
      const sorted = list => [...list].sort((a, b) => a - b)
      const before = await order()
      expect(before).not.toEqual(sorted(before))
      await demo.getByRole('button', { name: 'Yes' }).click()
      const after = await order()
      expect(after).toEqual(sorted(after))
      await expect(line.locator('bdi')).toHaveCount(4)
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

test('GIFs stay still until played, and stop again', async ({ page }) => {
  await page.goto(`${origins.ltr}/explained/bidiintro.html`)
  const gif = page.locator('.gif').first(), button = gif.getByRole('button', { name: 'Play the GIF' })
  await expect(gif.locator('img')).toHaveAttribute('src', /\.webp$/)
  await button.click()
  await expect(gif.locator('img')).toHaveAttribute('src', /\.gif$/)
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await button.click()
  await expect(gif.locator('img')).toHaveAttribute('src', /\.webp$/)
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
