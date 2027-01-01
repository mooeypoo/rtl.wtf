// npm run registry: checks every concept, then writes build/.
// npm run registry -- --publish: also adds new IDs to ids.txt, which makes them permanent.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'
import { z } from 'zod'
import { modules } from './namespaces.ts'
import { concept, type Concept } from './schema.ts'

type Entry = Concept & { body: string, learn_url: string }

/** Reads and checks a folder of concepts. Returns everything that's wrong, not just the first thing. */
export const load = (folder: string, published: string[], redirects: string) => {
  const problems: string[] = []
  const entries: Entry[] = []
  for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.md')).sort()) {
    const path = file.replaceAll('\\', '/')
    const [, head, body] = readFileSync(`${folder}/${file}`, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? []
    if (head === undefined) { problems.push(`${path}: no fields between --- lines at the top`); continue }
    let fields: unknown
    try { fields = parse(head) } catch (e) { problems.push(`${path}: ${(e as Error).message}`); continue }
    const result = concept.safeParse(fields)
    if (!result.success) { problems.push(...result.error.issues.map(i => `${path}: ${i.path.join('.')}: ${i.message}`)); continue }
    const expected = path.replace(/\.md$/, '').replace('/', '.')
    if (result.data.id !== expected) problems.push(`${path}: the ID is ${result.data.id}, but this file's place says ${expected}`)
    if (!body!.trim()) problems.push(`${path}: no explanation below the fields`)
    entries.push({ ...result.data, body: body!.trim(), learn_url: `https://rtl.wtf/c/${result.data.id}/` })
  }
  const ids = new Set(entries.map(e => e.id))
  for (const e of entries) {
    for (const other of [...e.related, ...(e.replaced_by ? [e.replaced_by] : [])]) {
      if (other === e.id || !ids.has(other)) problems.push(`${e.id}: points to ${other}, which isn't another concept`)
    }
    if (e.status === 'deprecated' && !redirects.includes(`from = "/c/${e.id}/"\nto = "/c/${e.replaced_by}/"`)) problems.push(`${e.id}: deprecated, so netlify.toml needs a redirect from its page`)
  }
  for (const id of published) if (!ids.has(id)) problems.push(`${id}: published before, and gone now. IDs are permanent: bring it back, and mark it deprecated`)
  return { entries, problems, unpublished: [...ids].filter(id => !published.includes(id)) }
}

if (import.meta.main) {
  const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))
  const published = readFileSync(here('ids.txt'), 'utf8').split('\n').filter(Boolean)
  const { entries, problems, unpublished } = load(here('concepts'), published, readFileSync(here('../../netlify.toml'), 'utf8'))
  if (problems.length) {
    console.error(problems.join('\n'))
    process.exit(1)
  }
  if (process.argv.includes('--publish')) writeFileSync(here('ids.txt'), [...published, ...unpublished].sort().map(id => `${id}\n`).join(''))
  else if (unpublished.length) console.log(`Not permanent yet: ${unpublished.join(', ')}`)

  mkdirSync(here('build'), { recursive: true })
  const write = (name: string, data: unknown) => writeFileSync(here(`build/${name}`), `${JSON.stringify(data, null, 2)}\n`)
  const registry = (concepts: Entry[]) => ({
    version: JSON.parse(readFileSync(here('package.json'), 'utf8')).version,
    license: 'CC-BY-4.0',
    credit: 'Moriel Schottlender, https://rtl.wtf',
    concepts,
  })
  write('registry.json', registry(entries))
  for (const [name, spaces] of Object.entries(modules)) write(`registry.${name}.json`, registry(entries.filter(e => (spaces as string[]).includes(e.id.split('.')[0]!))))
  write('concept.schema.json', z.toJSONSchema(concept, { io: 'input' }))
  console.log(`${entries.length} concepts, ${entries.filter(e => e.status === 'draft').length} of them drafts`)
}
