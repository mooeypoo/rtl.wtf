import { writeFile } from 'node:fs/promises'

/**
 * robots.txt, and the one sitemap. See docs/decisions/ADR-002.
 * ltr.wtf has no sitemap of its own, so its old address leads to the one on rtl.wtf.
 */
export const siteFiles = dir => ({
  name: 'site-files',
  hooks: {
    'astro:build:done': async ({ dir: out, pages }) => {
      const write = (name, text) => writeFile(new URL(name, out), text)
      await write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: https://rtl.wtf/sitemap.xml\n')
      if (dir === 'ltr') return write('_redirects', '/sitemap.xml https://rtl.wtf/sitemap.xml 301\n')

      const urls = pages
        .map(page => page.pathname)
        .filter(path => !/^404\b/.test(path))
        .map(path => path === '' || path.endsWith('/') || path.endsWith('.html') ? path : `${path}.html`)
        .sort()
        .map(path => `  <url><loc>https://rtl.wtf/${path}</loc></url>`)
      await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
    },
  },
})
