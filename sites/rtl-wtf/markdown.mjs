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
