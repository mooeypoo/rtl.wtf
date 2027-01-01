import { getCollection } from 'astro:content'
import { conceptGroups } from '../concepts'
import { addressOf, talks, wildPosts } from '../posts'
import { description } from '../site'

// A plain list of what's here, for AI assistants. Addresses are rtl.wtf on both sites.
export async function GET() {
  const line = (title: string, path: string, about: string) => `- [${title}](https://rtl.wtf${path}): ${about}`
  const posts = (list: Awaited<ReturnType<typeof talks | typeof wildPosts>>) => list.map(p => line(p.data.title, addressOf(p), p.data.summary))
  const articles = (await getCollection('explained')).map(a => line(a.data.title, `/explained/${a.id}.html`, a.data.description))
  const concepts = (await conceptGroups()).flatMap(group => group.concepts).map(c => line(c.data.title, `/c/${c.id}/`, c.data.summary))
  return new Response(`# RTL:WTF

> ${description} About right-to-left languages on the web: how mixed-direction text works, and what goes wrong. By Moriel Schottlender.

rtl.wtf shows every page right-to-left on purpose. https://ltr.wtf has the same pages, left-to-right. Text is licensed CC BY-SA 4.0, and code snippets MIT.

## What goes wrong, and how to fix it

Each page has the assumption behind the problem, who it affects, examples, fixes, and a one-line rule for coding agents. The text of these is licensed CC BY 4.0.

${concepts.join('\n')}

## Articles and demos

${articles.join('\n')}
${line('Demo: BiDi isolation', '/explained/tools/multistringisolation.html', 'Combine strings of different directions, with and without <bdi>.')}
${line('RTL Resources', '/explained/', 'Everything above, and good places to read more.')}

## Real-life examples

${posts(await wildPosts()).join('\n')}

## Talks

- [Wait, ?tahW: The Twisted Road to Right-to-Left Language Support](https://moriel.tech/talks/wait-tahw): Every version of the talk, with videos.
${posts(await talks()).join('\n')}
`)
}
