import { satteri } from '@astrojs/markdown-satteri'
import vue from '@astrojs/vue'
import { defineConfig } from 'astro/config'
import { imageSizes, mediaBlocks, oldHeadingIds, tipBoxes } from './markdown.mjs'
import { siteFiles } from './site-files.mjs'
import { resolveTwin } from './twin.mjs'

const dir = process.env.SITE_DIR
if (dir !== 'rtl' && dir !== 'ltr') {
  throw new Error('Set SITE_DIR to rtl or ltr, or use npm run build:rtl / npm run build:ltr.')
}

export default defineConfig({
  site: `https://${dir}.wtf`,
  // Netlify publishes dist/ for both sites. Local checks need both at once, so they set OUT_DIR.
  outDir: process.env.OUT_DIR ?? '../../dist',
  // Keeps the old addresses: about.astro is /about.html, and about/index.astro is /about/
  build: { format: 'preserve' },
  integrations: [vue(), siteFiles(dir)],
  devToolbar: { enabled: false },
  markdown: {
    // Astro's highlighter writes inline styles, which the security policy below blocks.
    syntaxHighlight: false,
    processor: satteri({
      // No curly quotes: the articles talk about exact characters.
      features: { directive: true, smartPunctuation: false },
      mdastPlugins: [tipBoxes, mediaBlocks],
      hastPlugins: [oldHeadingIds, imageSizes],
    }),
  },
  security: {
    // Pages may only load from, and talk to, our own site: no trackers, no AI calls.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        // Talk videos. Nothing loads from here until someone presses play.
        "frame-src https://www.youtube-nocookie.com",
        "base-uri 'self'",
        "form-action 'self'",
        "object-src 'none'",
      ],
    },
  },
  vite: {
    define: {
      __SITE_DIR__: JSON.stringify(dir),
      __TWIN_URL__: JSON.stringify(resolveTwin(dir, process.env)),
    },
  },
})
