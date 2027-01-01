import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { dirs, filesIn, pages, read } from './pages.js'

const paths = pages.map(p => p.path)
const attrs = (html, tag, name) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*?\\s${name}="([^"]*)"`, 'g'))].map(m => m[1].replaceAll('&amp;', '&'))

const toml = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8')
const redirects = [...toml.matchAll(/^from = "([^"]+)"\nto = "([^"]+)"/gm)].map(([, from, to]) => ({ from, to }))

test('every old address in the content inventory is a page or a redirect', () => {
  const inventory = readFileSync(new URL('../docs/content-inventory.md', import.meta.url), 'utf8')
  const old = [...inventory.matchAll(/^\| `(\/[^`]*)` \|.*[☐☑] \|$/gm)].map(m => m[1])
  expect(old.length).toBeGreaterThan(15)
  expect(old.filter(p => !paths.includes(p) && !redirects.some(r => r.from === p || (r.from.endsWith('/*') && p.startsWith(r.from.slice(0, -1)))))).toEqual([])
})

test('every redirect leads to a page, or to the talks on moriel.tech', () => {
  expect(redirects).toHaveLength(12)
  expect(redirects.filter(r => !paths.includes(r.to))).toEqual([
    { from: '/talks/', to: 'https://moriel.tech/talks' },
    { from: '/talks/*', to: 'https://moriel.tech/talks/wait-tahw' },
  ])
})

for (const dir of dirs) {
  const files = filesIn(dir)
  for (const { file, path } of pages) {
    test(`${dir}${path} links`, () => {
      const html = read(dir, file)
      const ids = new Set(attrs(html, '\\w+', 'id'))
      const broken = []
      for (const href of [...attrs(html, 'a', 'href'), ...attrs(html, 'link', 'href'), ...attrs(html, 'img', 'src'), ...attrs(html, 'script', 'src')]) {
        if (/^(https?:|mailto:)/.test(href)) continue
        const url = new URL(href, `http://x${path}`)
        const target = decodeURIComponent(url.pathname)
        if (target === path) {
          if (url.hash && !ids.has(url.hash.slice(1))) broken.push(href)
        } else if (paths.includes(target)) {
          const id = url.hash.slice(1)
          if (id && !read(dir, pages.find(p => p.path === target).file).includes(`id="${id}"`)) broken.push(href)
        } else if (!files.includes(target.slice(1))) broken.push(href)
      }
      expect(broken).toEqual([])
      expect(html).not.toContain('href="#"')
    })

    test(`${dir}${path} tells search engines and shares the right address`, () => {
      const html = read(dir, file)
      const other = dir === 'rtl' ? 'ltr' : 'rtl'
      const lost = path === '/404.html'
      const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1])
      expect(canonical).toEqual(lost ? [] : [`https://rtl.wtf${path}`])
      expect(html.includes('name="robots"')).toBe(lost)
      const meta = name => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1]
      expect(meta('og:url')).toBe(`https://${dir}.wtf${lost ? '/' : path}`)
      expect(files).toContain(new URL(meta('og:image')).pathname.slice(1))
      expect(meta('description')).toBeTruthy()
      expect(attrs(html, 'a', 'href')).toContain(`https://${other}.wtf${lost ? '/' : path}`)
      expect(attrs(html, 'a', 'href')).toContain('https://moriel.tech')
    })
  }
}

test('llms.txt lists pages that exist', () => {
  const listed = [...read('rtl', 'llms.txt').matchAll(/\(https:\/\/rtl\.wtf([^)]+)\)/g)].map(m => m[1])
  expect(listed.length).toBeGreaterThanOrEqual(8)
  expect(listed.filter(p => !paths.includes(p))).toEqual([])
})

test('one sitemap, on rtl.wtf, listing every page', () => {
  const listed = [...read('rtl', 'sitemap.xml').matchAll(/<loc>([^<]+)</g)].map(m => m[1])
  expect(listed.sort()).toEqual(paths.filter(p => p !== '/404.html').map(p => `https://rtl.wtf${p}`).sort())
  for (const dir of dirs) expect(read(dir, 'robots.txt')).toContain('Sitemap: https://rtl.wtf/sitemap.xml')
})
