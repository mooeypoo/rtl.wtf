import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const explained = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/explained' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
  }),
})

export const collections = { explained }
