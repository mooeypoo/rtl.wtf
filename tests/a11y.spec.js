// Every page, once: on rtl.wtf, at the width of a phone. parity.spec.js checks that ltr.wtf is the same page.
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { origins, pages, wake } from './pages.js'

const problems = async (page) => {
  // From the top, so nothing that sticks to the screen covers the text that gets measured.
  await page.evaluate(() => scrollTo(0, 0))
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  return violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)
}

for (const { path } of pages) {
  test(`${path} works and is accessible`, async ({ page }) => {
    const errors = [], outside = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => m.type() === 'error' && errors.push(m.text()))
    page.on('request', r => !r.url().startsWith(origins.rtl) && !r.url().startsWith('data:') && outside.push(r.url()))
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto(origins.rtl + path)
    await wake(page)
    expect(await problems(page)).toEqual([])

    const buttons = await page.locator('main button').all()
    for (const button of buttons) if (await button.isVisible()) await button.click()
    if (buttons.length) expect(await problems(page), 'after pressing every button').toEqual([])

    expect(await page.evaluate(() => [...document.querySelectorAll('body *')].filter((el) => {
      const box = el.getBoundingClientRect()
      return !el.closest('.unseen, .skip, svg, .door') && box.width && (box.left < -1 || box.right > document.documentElement.clientWidth + 1)
    }).map(el => el.outerHTML.slice(0, 120))), 'sticks out of the screen').toEqual([])
    expect(await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el =>
      [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(el).fontSize) < 16.9 && el.checkVisibility()).map(el => el.outerHTML.slice(0, 120))), 'text under 17px').toEqual([])
    expect(errors).toEqual([])
    expect(outside, 'requests to other sites').toEqual([])
  })
}

test('the home page works by keyboard, and focus is always visible', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 })
  await page.goto(origins.rtl)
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
