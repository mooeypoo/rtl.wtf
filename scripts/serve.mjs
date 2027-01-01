// Serves dist/rtl and dist/ltr the way Netlify would, with the flip linking between them.
import { createReadStream } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const ports = { rtl: 4401, ltr: 4402 }
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' }
const isFile = path => stat(path).then(s => s.isFile(), () => false)

for (const [dir, port] of Object.entries(ports)) {
  const root = fileURLToPath(new URL(`../dist/${dir}`, import.meta.url))
  createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))
    const tries = path.endsWith('/') ? [`${path}index.html`] : [path, `${path}.html`, `${path}/index.html`]
    let file
    for (const t of tries) if (!file && await isFile(join(root, t))) file = join(root, t)
    const status = file ? 200 : 404
    file ??= join(root, '404.html')
    res.writeHead(status, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
    if (extname(file) !== '.html') return createReadStream(file).pipe(res)
    const html = await readFile(file, 'utf8')
    res.end(html.replace(/(<a [^>]*href=")https:\/\/(rtl|ltr)\.wtf/g, (_, a, d) => `${a}http://localhost:${ports[d]}`))
  }).listen(port, () => console.log(`${dir}.wtf  http://localhost:${port}`))
}
