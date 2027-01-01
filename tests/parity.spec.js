// The flip: one source, two sites, and nothing different except what we chose.
import { expect, test } from '@playwright/test'
import { resolveTwin } from '../sites/rtl-wtf/twin.mjs'
import { filesIn, origins, pages, read } from './pages.js'

test('both sites have the same files', () => {
  const only = dir => filesIn(dir).filter(f => !filesIn(dir === 'rtl' ? 'ltr' : 'rtl').includes(f))
  expect(only('rtl')).toEqual(['sitemap.xml'])
  expect(only('ltr')).toEqual(['_redirects'])
})

for (const { file, path } of pages) {
  test(`${path} differs only in direction, name and flip`, async ({ page }) => {
    await page.goto(origins.rtl)
    const reduce = html => page.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const dir = doc.documentElement.dir
      doc.documentElement.removeAttribute('dir')
      // The flip bar, the opening of the home page, and the wordmark are meant to differ.
      for (const el of doc.querySelectorAll('.flip, .opening, .wordmark')) el.remove()
      // A flip link in the text points at the other site. Astro makes the id of the demo around it from what's inside.
      for (const el of doc.querySelectorAll('a[data-flip]')) {
        el.setAttribute('href', new URL(el.href).pathname)
        el.closest('astro-island')?.removeAttribute('uid')
      }
      for (const el of doc.querySelectorAll('title, meta[property^="og:"], .strip bdi')) {
        const swap = s => s.replaceAll('LTR:WTF', 'RTL:WTF').replace('https://ltr.wtf', 'https://rtl.wtf').replace('share-ltr', 'share-rtl')
        if (el.content) el.setAttribute('content', swap(el.content))
        else el.textContent = swap(el.textContent)
      }
      return { dir, html: doc.documentElement.outerHTML.replace(/></g, '>\n<') }
    }, html)
    const [rtl, ltr] = [await reduce(read('rtl', file)), await reduce(read('ltr', file))]
    expect(rtl.dir).toBe('rtl')
    expect(ltr.dir).toBe('ltr')
    expect(ltr.html).toBe(rtl.html)
  })
}

test('the flip opens the same page, at the section you were reading', async ({ page }) => {
  await page.goto(`${origins.rtl}/explained/rtlhistory.html`)
  await page.locator('#flip-everything').evaluate(el => el.scrollIntoView())
  await page.locator('.flip').click()
  await expect(page).toHaveURL(`${origins.ltr}/explained/rtlhistory.html#flip-everything`)
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(page.locator('#flip-everything')).toBeInViewport()
  await page.locator('.flip').focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(`${origins.rtl}/explained/rtlhistory.html#flip-everything`)
})

test('at the top of a page, the flip has no section', async ({ page }) => {
  await page.goto(origins.ltr)
  await page.getByRole('link', { name: 'Flip it!' }).click()
  await expect(page).toHaveURL(`${origins.rtl}/`)
  await page.locator('.flip').click()
  await expect(page).toHaveURL(`${origins.ltr}/`)
})

test('a preview flips to the other preview, and the live site to the live site', () => {
  const preview = (CONTEXT, DEPLOY_PRIME_URL) => ({ CONTEXT, DEPLOY_PRIME_URL })
  expect(resolveTwin('rtl', preview('deploy-preview', 'https://deploy-preview-12--rtlwtf.netlify.app'))).toBe('https://deploy-preview-12--ltrwtf.netlify.app')
  expect(resolveTwin('ltr', preview('branch-deploy', 'https://redesign--ltrwtf.netlify.app'))).toBe('https://redesign--rtlwtf.netlify.app')
  expect(resolveTwin('rtl', preview('production', 'https://main--rtlwtf.netlify.app'))).toBe('https://ltr.wtf')
  expect(resolveTwin('ltr', {})).toBe('https://rtl.wtf')
})

test('the flip knows small headings too', async ({ page }) => {
  await page.goto(`${origins.ltr}/explained/bidiintro.html`)
  await page.locator('#punctuation-marks').evaluate(el => el.scrollIntoView())
  await page.locator('.flip').click()
  await expect(page).toHaveURL(`${origins.rtl}/explained/bidiintro.html#punctuation-marks`)
})
