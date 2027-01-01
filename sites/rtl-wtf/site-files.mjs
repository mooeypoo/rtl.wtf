import { readdir, writeFile } from 'node:fs/promises'

/**
 * robots.txt, and the one sitemap. See docs/decisions/ADR-002.
 * ltr.wtf has no sitemap of its own, so its old address leads to the one on rtl.wtf.
 */
export const siteFiles = dir => ({
  name: 'site-files',
  hooks: {
    'astro:build:done': async ({ dir: out }) => {
      const write = (name, text) => writeFile(new URL(name, out), text)
      await write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: https://rtl.wtf/sitemap.xml\n')
      if (dir === 'ltr') return write('_redirects', '/sitemap.xml https://rtl.wtf/sitemap.xml 301\n')

      // From the files themselves, so every address is exactly what gets served.
      const files = await readdir(out, { recursive: true })
      const urls = files
        .filter(file => file.endsWith('.html') && file !== '404.html')
        .map(file => file.replaceAll('\\', '/').replace(/(^|\/)index\.html$/, '$1'))
        .sort()
        .map(path => `  <url><loc>https://rtl.wtf/${path}</loc></url>`)
      await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
    },
  },
})
