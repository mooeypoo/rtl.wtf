import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { dirs, origins, pages, wake } from './pages.js'

const problems = async (page) => {
  // From the top, so nothing that sticks to the screen covers the text that gets measured.
  await page.evaluate(() => scrollTo(0, 0))
  const { violations, incomplete } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  expect(incomplete.filter(i => i.id === 'color-contrast').flatMap(i => i.nodes.map(n => n.html))
    .filter(html => !/<(b|i|span dir="ltr" class="wordmark)/.test(html)), 'contrast axe could not measure').toEqual([])
  return violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)
}

for (const dir of dirs) {
  for (const { path } of pages) {
    for (const width of [1280, 375, 320]) {
      test(`${dir}${path} at ${width}px`, async ({ page }) => {
        const errors = [], outside = []
        page.on('pageerror', e => errors.push(e.message))
        page.on('console', m => m.type() === 'error' && errors.push(m.text()))
        page.on('request', r => !r.url().startsWith(origins[dir]) && !r.url().startsWith('data:') && outside.push(r.url()))
        await page.setViewportSize({ width, height: 800 })
        await page.goto(origins[dir] + path)
        await wake(page)

        expect(await problems(page)).toEqual([])
        for (const button of await page.locator('main button').all()) if (await button.isVisible()) await button.click()
        expect(await problems(page), 'after using the demos').toEqual([])

        // Sideways scrolling, also with the spacing WCAG says readers may set.
        const overflow = () => page.evaluate(() => [...document.querySelectorAll('body *')].filter((el) => {
          const box = el.getBoundingClientRect()
          return !el.closest('.unseen, .skip, svg, .door') && box.width && (box.left < -1 || box.right > document.documentElement.clientWidth + 1)
        }).map(el => el.outerHTML.slice(0, 120)))
        expect(await overflow()).toEqual([])
        await page.evaluate(() => {
          const sheet = new CSSStyleSheet()
          sheet.replaceSync('* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-block-end: 2em !important }')
          document.adoptedStyleSheets = [sheet]
        })
        expect(await overflow(), 'with wide text spacing').toEqual([])

        const small = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el =>
          [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(el).fontSize) < 16.9 && el.checkVisibility()).map(el => el.outerHTML.slice(0, 120)))
        expect(small, 'text under 17px').toEqual([])
        expect(errors).toEqual([])
        expect(outside, 'requests to other sites').toEqual([])
      })
    }

    test(`${dir}${path} by keyboard`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 700 })
      await page.goto(origins[dir] + path)
      await wake(page)
      await page.reload()
      await wake(page)
      const expected = await page.evaluate(() => [...document.querySelectorAll('a[href], button, input, textarea')].filter(el => el.checkVisibility()).length)
      const hidden = [], seen = []
      for (let i = 0; i < expected; i++) {
        await page.keyboard.press('Tab')
        const stop = await page.evaluate(async () => {
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
          const el = document.activeElement, box = el.getBoundingClientRect()
          const bar = document.querySelector('.flip').getBoundingClientRect()
          const style = getComputedStyle(el)
          return { name: el.outerHTML.slice(0, 90), covered: !el.matches('.flip') && (box.bottom > bar.top || box.top < 0), ring: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 3 }
        })
        seen.push(stop.name)
        if (stop.covered || !stop.ring) hidden.push(stop)
      }
      expect(seen[0]).toContain('class="skip"')
      expect(seen.at(-1)).toContain('class="flip"')
      expect(hidden).toEqual([])
    })
  }
}
