// Draws the icons and the share images from the brand fonts: npm run brand
// The results are committed. Run it again only when the wordmark changes.
import { writeFile } from 'node:fs/promises'
import * as fontkit from 'fontkit'
import sharp from 'sharp'

const pink = '#ff5fa8', gold = '#ffc83d', blue = '#7fd8ff', ink = '#111'
const fonts = new URL('../tokens/fonts/', import.meta.url)
const out = new URL('../../sites/rtl-wtf/public/', import.meta.url)
const bold = fontkit.openSync(new URL('Anybody.woff2', fonts).pathname).getVariation({ wght: 800, wdth: 78 })

/** Text as one SVG path, with its width. */
const text = (string, size) => {
  const scale = size / bold.unitsPerEm
  const run = bold.layout(string)
  let x = 0, d = ''
  run.glyphs.forEach((glyph, i) => {
    d += glyph.path.scale(scale, -scale).translate(x, 0).toSVG()
    x += run.positions[i].xAdvance * scale
  })
  return { d, width: x }
}

/** The big wordmark, with its top start corner at 0,0. */
const wordmark = (name, tail, size) => {
  const a = text(name, size), b = text(tail, size)
  const pad = size * 0.2, high = size * 1.32, base = size * 1.02, hinge = size * 0.22
  const wa = a.width + pad * 2, wb = b.width + pad * 2
  const [first, last] = name === 'RTL' ? [pink, blue] : [blue, pink]
  const svg = `<path fill="${first}" d="M0 0h${wa}v${high}H0z"/><path fill="${ink}" transform="translate(${pad} ${base})" d="${a.d}"/>
    <g transform="translate(${wa + hinge} 0) skewY(5)"><path fill="${last}" d="M0 0h${wb}v${high}H0z"/><path fill="${ink}" transform="translate(${pad} ${base})" d="${b.d}"/></g>
    <path fill="${ink}" d="M${wa} ${-size * 0.08}h${hinge}v${high + size * 0.16}h${-hinge}z"/>
    <circle fill="${gold}" cx="${wa + hinge / 2}" cy="${high * 0.3}" r="${size * 0.06}"/><circle fill="${gold}" cx="${wa + hinge / 2}" cy="${high * 0.68}" r="${size * 0.06}"/>`
  return { svg, width: wa + hinge + wb }
}

for (const name of ['RTL', 'LTR']) {
  const rtl = name === 'RTL', edge = 80
  const mark = wordmark(name, 'WTF', 250)
  // On a right-to-left page the last period lands on the left, so it does here too.
  const lines = ['Feel why right-to-left breaks,', rtl ? '.and understand it' : 'and understand it.'].map(t => text(t, 62))
  const place = width => rtl ? 1200 - edge - width : edge
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><path fill="${gold}" d="M0 0h1200v630H0z"/>
    <g transform="translate(${place(mark.width)} 62)">${mark.svg}</g>
    ${lines.map((l, i) => `<path fill="${ink}" transform="translate(${place(l.width)} ${510 + i * 68})" d="${l.d}"/>`).join('')}</svg>`
  await sharp(Buffer.from(svg)).png({ palette: true }).toFile(new URL(`share-${name.toLowerCase()}.png`, out).pathname)
}

// The icon is the hinge: a pink side, a blue side, and the colon between them.
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="${pink}" d="M0 8h22v48H0z"/><path fill="${blue}" d="M42 8l22 5v48l-22-5z"/><path fill="${ink}" d="M20 0h24v64H20z"/><circle fill="${gold}" cx="32" cy="20" r="7.5"/><circle fill="${gold}" cx="32" cy="44" r="7.5"/></svg>\n`
await writeFile(new URL('favicon.svg', out), icon)
const png = size => sharp(Buffer.from(icon), { density: 400 }).resize(size, size).png().toBuffer()
await sharp({ create: { width: 180, height: 180, channels: 3, background: '#1c0a20' } })
  .composite([{ input: await png(132) }]).png().toFile(new URL('apple-touch-icon.png', out).pathname)

// An .ico file is a 22-byte header in front of a PNG.
const small = await png(32), head = Buffer.alloc(22)
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4)
head[6] = 32; head[7] = 32
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12)
head.writeUInt32LE(small.length, 14); head.writeUInt32LE(22, 18)
await writeFile(new URL('favicon.ico', out), Buffer.concat([head, small]))
