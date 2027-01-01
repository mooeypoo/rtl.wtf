import { namespaces, type Namespace } from '@rtl-works/registry/namespaces'
import { getCollection } from 'astro:content'

/** A retired concept keeps its ID and redirects, so it has no page of its own. */
export const concepts = async () => (await getCollection('concepts')).filter(c => c.data.status !== 'deprecated')

/** What to read first in each group. The rest follow by ID. */
const basics = ['bidi.html-dir-lang', 'bidi.isolate-user-content', 'bidi.dir-auto-on-inputs', 'bidi.neutral-characters', 'layout.logical-properties', 'layout.text-align-start', 'layout.mirror-icons', 'layout.do-not-mirror', 'ai.chat-mixed-direction']
const place = (id: string) => basics.includes(id) ? basics.indexOf(id) : basics.length

/** In the order of the namespace list. Empty groups are left out. */
export const conceptGroups = async () => {
  const all = (await concepts()).sort((a, b) => place(a.id) - place(b.id) || a.id.localeCompare(b.id))
  return (Object.keys(namespaces) as Namespace[])
    .map(name => ({ name, title: namespaces[name], concepts: all.filter(c => c.id.startsWith(`${name}.`)) }))
    .filter(group => group.concepts.length)
}
