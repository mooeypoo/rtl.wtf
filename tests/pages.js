import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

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

/**
 * Old pages that haven't been moved yet. Links to them are allowed for now.
 * M2 empties this list, and a page that exists has to leave it.
 */
export const notMovedYet = [
  '/intro/',
  '/explained/',
  '/explained/bidiintro.html',
  '/explained/tools/multistringisolation.html',
  '/inthewild/',
  '/wild/mangled-subject-gmail/',
  '/wild/mixed-content-terminal/',
  '/wild/children-1-to-41/',
  '/talks/',
  '/talks/2018-08-23-bidi-wat.html',
  '/talks/2017-10-30-strangeloop.html',
  '/talks/2016-11-02-linux-conf-au.html',
  '/talks/2015-11-02-wikimedia.html',
  '/contact/',
  '/tags.html',
  '/config/',
]

/** Scrolls through the page so every demo starts, then goes back to the top. */
export const wake = async (page) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
      scrollTo(0, y)
      await new Promise(done => setTimeout(done, 30))
    }
  })
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'))
  await page.evaluate(() => scrollTo(0, 0))
}
