import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect } from '@playwright/test'

export const origins = { rtl: 'http://localhost:4401', ltr: 'http://localhost:4402' }
export const dirs = Object.keys(origins)
export const distOf = dir => fileURLToPath(new URL(`../dist/${dir}/`, import.meta.url))
export const filesIn = dir => readdirSync(distOf(dir), { recursive: true, withFileTypes: true })
  .filter(f => f.isFile())
  .map(f => `${f.parentPath}/${f.name}`.replace(/\/+/g, '/').slice(distOf(dir).length))
  .sort()
export const read = (dir, file) => readFileSync(distOf(dir) + file, 'utf8')

/** Every built page, by its address. New pages are tested without being listed anywhere. */
export const pages = filesIn('rtl')
  .filter(f => f.endsWith('.html'))
  .map(file => ({ file, path: '/' + file.replace(/(^|\/)index\.html$/, '$1') }))

/** Brings each demo into view and waits until it has started, then goes back to the top. */
export const wake = async (page) => {
  const demos = page.locator('astro-island')
  for (let i = 0; i < await demos.count(); i++) {
    await demos.nth(i).evaluate(el => el.firstElementChild.scrollIntoView({ block: 'center' }))
    await expect(demos.nth(i)).not.toHaveAttribute('ssr')
  }
  await page.evaluate(() => scrollTo(0, 0))
}
