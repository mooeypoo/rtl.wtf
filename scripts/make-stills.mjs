// After adding a picture or GIF to sites/rtl-wtf/public: npm run stills
// Makes a still for every GIF, a light copy of every large picture, and writes down their sizes.
import { readdirSync, statSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const site = fileURLToPath(new URL('../sites/rtl-wtf/', import.meta.url))
const sizes = {}
for (const folder of ['', 'gifs', 'inthewild', 'talks']) {
  for (const name of readdirSync(`${site}public/${folder}`).filter(n => /^(?!share|apple).*\.(gif|png|jpg)$/.test(n))) {
    const path = `${folder && `/${folder}`}/${name}`, file = `${site}public${path}`
    const { width, height, pageHeight } = await sharp(file).metadata()
    sizes[path] = { width, height: pageHeight ?? height }
    if (name.endsWith('.gif') || (folder && statSync(file).size > 100_000)) {
      const light = path.replace(/\.\w+$/, '.webp')
      await sharp(file).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${site}public${light}`)
      sizes[path].light = light
    }
  }
}
writeFileSync(`${site}src/image-sizes.json`, `${JSON.stringify(sizes, null, 2)}\n`)
