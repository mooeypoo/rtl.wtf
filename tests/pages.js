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

/** The characters of an element or a text box, in the order they're drawn, from left to right. */
export const drawn = locator => locator.evaluate((el) => {
  let line = el
  // A box is drawn as a line of text with the same direction.
  if (el.matches('input')) {
    line = document.createElement('p')
    line.textContent = el.value
    line.style.cssText = `position: absolute; white-space: pre; direction: ${getComputedStyle(el).direction}`
    document.body.append(line)
  }
  const walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT), range = document.createRange(), all = []
  while (walk.nextNode()) for (let i = 0; i < walk.currentNode.length; i++) {
    range.setStart(walk.currentNode, i)
    range.setEnd(walk.currentNode, i + 1)
    // Safari sometimes adds an empty box for a letter at the edge of a piece.
    const box = [...range.getClientRects()].sort((a, b) => b.width - a.width)[0]
    if (box?.width) all.push([box.left, walk.currentNode.data[i]])
  }
  if (line !== el) line.remove()
  return all.sort((a, b) => a[0] - b[0]).map(c => c[1]).join('')
})
