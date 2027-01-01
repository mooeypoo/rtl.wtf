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
 * A block that media.ts brings to life. GIFs play by themselves, unless the reader's system
 * asks for less motion.
 *   ::gif[What it shows]{file=name}   the GIF is public/gifs/name.gif
 */
export const mediaBlocks = {
  name: 'media-blocks',
  leafDirective(node, ctx) {
    const label = escape(ctx.textContent(node))
    const { file } = node.attributes ?? {}
    if (node.name === 'gif') {
      const { width, height, light, moving } = sizeOf(`/gifs/${file}.gif`)
      const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="play" d="M7 4v16l13-8z"/><path class="stop" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>'
      ctx.replaceNode(node, { type: 'html', value: `<figure class="gif"><img src="${light}" data-moving="${moving}" alt="${label}" width="${width}" height="${height}" loading="lazy"><button type="button" hidden>${icon}</button></figure>` })
    } else throw new Error(`Unknown block "::${node.name}". Only "::gif" exists.`)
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
