import { z } from 'zod'
import { namespaces } from './namespaces.ts'

// Used by the site, by check.ts, and turned into a JSON Schema for everyone else.
// Where it comes from, and how it differs from the sketch: docs/decisions/ADR-006.

const names = Object.keys(namespaces).join('|')
const id = z.string().regex(new RegExp(`^(${names})\\.[a-z0-9]+(-[a-z0-9]+)*$`), 'Not <known namespace>.<lowercase-words>')
const text = z.string().trim().min(1)
const link = z.strictObject({ title: text, url: z.url({ protocol: /^https$/ }) })

export const concept = z.strictObject({
  id,
  title: text,
  /** draft: Moriel hasn't approved the wording yet. */
  status: z.enum(['draft', 'stable', 'deprecated']),
  replaced_by: id.optional(),
  tags: z.array(text).default([]),
  platforms: z.array(z.enum(['web', 'ios', 'android', 'desktop', 'email', 'terminal', 'print', 'any'])).min(1),

  /** The belief that breaks. A full sentence that makes sense with nothing around it. */
  assumption: text,
  /** For lists: what it looks like to the person who runs into it, in a few words and a picture. */
  card: z.strictObject({ problem: text.max(45), lang: z.enum(['en', 'he']), broken: text, fixed: text }),
  affects: z.array(z.strictObject({ who: text, impact: text })).min(1),

  /** Quotable on its own: assistants and llms.txt get this without the rest. */
  summary: text.max(280),
  questions: z.array(text).default([]),

  /** Shown live on the page. html may use real markup, because the markup is the point. */
  samples: z.array(z.strictObject({
    caption: text,
    /** Leave it out when neither way is wrong. */
    works: z.boolean().optional(),
    dir: z.enum(['rtl', 'ltr']),
    lang: z.enum(['en', 'he', 'ar', 'fa', 'ur']),
    html: text,
  })).default([]),
  /** Real-life pictures, from sites/rtl-wtf/public/. */
  photos: z.array(z.strictObject({ src: z.string().startsWith('/concepts/'), alt: text, caption: text, credit: text })).default([]),
  /** A demo component that the site already has. */
  explorable: text.optional(),

  detection: z.strictObject({
    /** static: reading the code is enough. runtime: needs the running page. human: needs a person. */
    level: z.enum(['static', 'partial', 'runtime', 'human']),
    human_questions: z.array(text).default([]),
  }),
  fixes: z.array(z.strictObject({ context: text, before: text.optional(), after: text, note: text.optional() })).default([]),
  /** One instruction for a coding agent. */
  agent_rule: text.optional(),
  lint: z.array(z.strictObject({ tool: text, rule: text, url: z.url(), note: text.optional() })).default([]),

  standards: z.array(link).default([]),
  sources: z.array(link).default([]),
  related: z.array(id).default([]),

  reviewed: z.strictObject({ date: z.iso.date(), by: text }).optional(),
}).superRefine((c, ctx) => {
  const need = (ok: unknown, path: string, message: string) => ok || ctx.addIssue({ code: 'custom', path: [path], message })
  need(c.status !== 'stable' || c.reviewed, 'reviewed', 'A stable concept needs who reviewed it, and when')
  need(c.status !== 'deprecated' || c.replaced_by, 'replaced_by', 'A deprecated concept needs the ID that replaces it')
  need(c.status === 'deprecated' || !c.replaced_by, 'replaced_by', 'Only deprecated concepts are replaced')
})
export type Concept = z.infer<typeof concept>
