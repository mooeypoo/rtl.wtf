import { concept } from '@rtl-works/registry/schema'
import { defineCollection, reference } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const page = z.object({
  title: z.string(),
  description: z.string(),
})

const post = z.object({
  title: z.string(),
  summary: z.string(),
  image: z.string(),
  /** Shown as written. Also sorts the lists, so it has to be a date JavaScript can read. */
  date: z.string().refine(text => !Number.isNaN(Date.parse(text)), 'Not a date'),
  tags: z.array(z.string()).default([]),
  /** The problems that this is an example of, by ID. */
  concepts: z.array(reference('concepts')).default([]),
})

const from = (folder: string) => `./src/content/${folder}`

export const collections = {
  // bidi/html-dir-lang.md is bidi.html-dir-lang, at /c/bidi.html-dir-lang/
  concepts: defineCollection({
    loader: glob({ pattern: '*/*.md', base: '../../packages/registry/concepts', generateId: ({ entry }) => entry.replace(/\.md$/, '').replace('/', '.') }),
    schema: concept,
  }),
  explained: defineCollection({ loader: glob({ pattern: '*.md', base: from('explained') }), schema: page }),
  pages: defineCollection({ loader: glob({ pattern: '*.md', base: from('pages') }), schema: page }),
  // Addresses don't have the date that the file names start with.
  wild: defineCollection({
    loader: glob({ pattern: '*.md', base: from('wild'), generateId: ({ entry }) => entry.replace(/^\d{4}-\d{2}-\d{2}-|\.md$/g, '') }),
    schema: post,
  }),
  // Talk addresses do, and they're lowercase.
  talks: defineCollection({
    loader: glob({ pattern: '*.md', base: from('talks'), generateId: ({ entry }) => entry.replace(/\.md$/, '').toLowerCase() }),
    schema: post,
  }),
}
