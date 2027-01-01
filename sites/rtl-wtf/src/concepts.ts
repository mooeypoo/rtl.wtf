import { namespaces, type Namespace } from '@rtl-works/registry/namespaces'
import { getCollection } from 'astro:content'

/** A retired concept keeps its ID and redirects, so it has no page of its own. */
export const concepts = async () => (await getCollection('concepts')).filter(c => c.data.status !== 'deprecated')

/** In the order of the namespace list. Empty groups are left out. */
export const conceptGroups = async () => {
  const all = await concepts()
  return (Object.keys(namespaces) as Namespace[])
    .map(name => ({ name, title: namespaces[name], concepts: all.filter(c => c.id.startsWith(`${name}.`)) }))
    .filter(group => group.concepts.length)
}
