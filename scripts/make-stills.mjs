// After adding a picture or GIF to sites/rtl-wtf/public: npm run stills
// Makes a still and a lighter moving copy of every GIF, a light copy of every large picture, and writes down their sizes.
import { readdirSync, statSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const site = fileURLToPath(new URL('../sites/rtl-wtf/', import.meta.url))
const sizes = {}

// Some GIFs start empty and slide into view, so the still is the first frame that's filled in.
const firstFullFrame = async (file, frames = 1) => {
  for (let page = 0; page < frames; page++) {
    const { channels } = await sharp(file, { page }).stats()
    // No fourth channel means nothing is see-through.
    if ((channels[3]?.mean ?? 255) > 250) return page
  }
  return 0
}

for (const folder of ['', 'concepts', 'gifs', 'inthewild', 'talks']) {
  for (const name of readdirSync(`${site}public/${folder}`).filter(n => /^(?!share|apple).*\.(gif|png|jpg)$/.test(n))) {
    const path = `${folder && `/${folder}`}/${name}`, file = `${site}public${path}`
    const { width, height, pageHeight, pages } = await sharp(file).metadata()
    sizes[path] = { width, height: pageHeight ?? height }
    if (name.endsWith('.gif') || (folder && statSync(file).size > 100_000)) {
      const light = path.replace(/\.\w+$/, '.webp')
      await sharp(file, { page: await firstFullFrame(file, pages) }).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${site}public${light}`)
      sizes[path].light = light
      if (name.endsWith('.gif')) {
        const moving = path.replace('.gif', '-moving.webp')
        await sharp(file, { animated: true }).webp({ quality: 70 }).toFile(`${site}public${moving}`)
        sizes[path].moving = moving
      }
    }
  }
}
writeFileSync(`${site}src/image-sizes.json`, `${JSON.stringify(sizes, null, 2)}\n`)
