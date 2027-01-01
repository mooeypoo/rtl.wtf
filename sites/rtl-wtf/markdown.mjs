import { readFileSync } from 'node:fs'

const sizes = JSON.parse(readFileSync(new URL('./src/image-sizes.json', import.meta.url), 'utf8'))
const sizeOf = (path) => {
  if (!sizes[path]) throw new Error(`No size for ${path}. Is it in public/? Then run: npm run stills`)
  return sizes[path]
}
const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/**
 * The old site's rule for naming headings (VuePress 1). Astro's rule gives different names
 * for some, and links into the middle of old articles would stop working.
 */
export const oldSlug = text => text
  .normalize('NFKD')
  .replace(/[\u0300-\u036F]/g, '')
  // eslint-disable-next-line no-control-regex
  .replace(/[\u0000-\u001f]/g, '')
  .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’–—<>,.?/]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .replace(/^(\d)/, '_$1')
  .toLowerCase()

export const oldHeadingIds = () => {
  const used = new Map()
  return {
    name: 'old-heading-ids',
    element: {
      filter: ['h2', 'h3', 'h4'],
      visit(node, ctx) {
        if (node.properties?.id) return
        const slug = oldSlug(ctx.textContent(node))
        const count = (used.get(slug) ?? 0) + 1
        used.set(slug, count)
        ctx.setProperty(node, 'id', count > 1 ? `${slug}-${count}` : slug)
      },
    },
  }
}

/** ::: tip ... ::: */
export const tipBoxes = {
  name: 'tip-boxes',
  containerDirective(node, ctx) {
    if (node.name !== 'tip') throw new Error(`Unknown box ":::${node.name}". Only ":::tip" exists.`)
    ctx.setProperty(node, 'data', { hName: 'div', hProperties: { class: 'tip' } })
  },
}

/**
 * Two blocks that stay still until someone presses play. media.ts does the playing.
 *   ::gif[What it shows]{file=name}              the GIF is public/gifs/name.gif
 *   ::video[Title]{id=... start=60 image=/...}   on YouTube, which only loads after the press
 */
export const mediaBlocks = {
  name: 'media-blocks',
  leafDirective(node, ctx) {
    const label = escape(ctx.textContent(node))
    const { file, id, start, image } = node.attributes ?? {}
    if (node.name === 'gif') {
      const gif = `/gifs/${file}.gif`, { width, height, light } = sizeOf(gif)
      ctx.replaceNode(node, { type: 'html', value: `<figure class="gif"><img src="${light}" data-gif="${gif}" alt="${label}" width="${width}" height="${height}" loading="lazy"><button type="button" aria-pressed="false" hidden>Play the GIF</button></figure>` })
    } else if (node.name === 'video') {
      const { width, height, light } = sizeOf(image)
      const watch = `https://www.youtube.com/watch?v=${id}${start ? `&amp;t=${start}s` : ''}`
      ctx.replaceNode(node, { type: 'html', value: `<figure class="video" data-video="${id}" data-start="${start ?? 0}" data-title="${label}"><img src="${light ?? image}" alt="" width="${width}" height="${height}" loading="lazy"><figcaption><button type="button" hidden>Play the video</button> <span>Playing it here loads YouTube. You can also <a href="${watch}">watch it on YouTube</a>.</span></figcaption></figure>` })
    } else throw new Error(`Unknown block "::${node.name}". Only "::gif" and "::video" exist.`)
  },
}

/** Pictures from public/ get their size, so the text doesn't jump when they load. */
export const imageSizes = {
  name: 'image-sizes',
  element: {
    filter: ['img'],
    visit(node, ctx) {
      const src = node.properties?.src
      if (typeof src !== 'string' || !src.startsWith('/')) return
      const { width, height, light } = sizeOf(src)
      if (light) ctx.setProperty(node, 'src', light)
      ctx.setProperty(node, 'width', width)
      ctx.setProperty(node, 'height', height)
      ctx.setProperty(node, 'loading', 'lazy')
    },
  },
}
