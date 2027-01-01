// Everything that may be counted, and how it's cleaned. Nothing else can leave the page. See docs/analytics.md.

/** Plausible's name for both sites together: flipping the page moves people between them. */
export const PROPERTY = 'rtl.wtf'
export const HOSTS = ['rtl.wtf', 'ltr.wtf']

/** The demos, by where they are: a playground page, or the name of a demo on another page. */
export const PLAYGROUND: Record<string, string> = {
  '/play/': 'mixed-text',
  '/play/isolation/': 'isolation-tool',
  '/play/sign-up/': 'sign-up',
  '/play/signs/': 'signs',
  '/play/icons/': 'icons',
  '/play/chat/': 'chat-tool',
}
const DEMOS = ['isolation', 'mirror-or-not', 'text-box', 'chat']

/** Every event, and the only values that each detail may have. */
export const EVENTS: Record<string, Record<string, readonly string[]>> = {
  'Direction Changed': { to: ['rtl', 'ltr'] },
  'Example Used': { example: [...Object.values(PLAYGROUND), ...DEMOS, 'article'] },
  'Explanation Viewed': { kind: ['problem', 'article'] },
  'Brand Link Visible': { place: ['next', 'footer'] },
  'Brand Link Clicked': { to: ['home', 'about', 'talks', 'speaking', 'contact', 'projects', 'blog', 'other'], place: ['strip', 'next', 'footer', 'text'] },
}
export type Details = Record<string, string>

/** True only for an event in the list, with exactly its details and only their listed values. */
export const isAllowed = (name: string, details: Details = {}) => {
  if (!Object.hasOwn(EVENTS, name)) return false
  const allowed = EVENTS[name], keys = Object.keys(details)
  return keys.length === Object.keys(allowed).length && keys.every(k => Object.hasOwn(allowed, k) && allowed[k].includes(details[k]))
}

// The sites that are worth telling apart. Like the list in moriel.tech's repo, analytics/events.ts.
const SOURCES = [
  'moriel.tech', 'blog.moriel.tech', 'dddnd.app', 'github.com', 'youtube.com', 'linkedin.com', 'bsky.app', 'notacult.social',
  'mastodon.social', 'x.com', 't.co', 'facebook.com', 'instagram.com', 'reddit.com', 'news.ycombinator.com', 'lobste.rs', 'dev.to',
  'google.com', 'bing.com', 'duckduckgo.com', 'ecosia.org', 'kagi.com', 'chatgpt.com', 'claude.ai', 'perplexity.ai',
]
/** Where a visit came from: one of the well-known sites above, without the exact page. Anything else isn't reported. */
export const approvedSource = (referrer: string) => {
  let host: string
  try { host = new URL(referrer).hostname.replace(/^(www|m|l|lm|out|old)\./, '') } catch { return null }
  if (/^google\.(com?\.)?[a-z]{2}$/.test(host)) host = 'google.com'
  return SOURCES.includes(host) ? `https://${host}/` : null
}

export const explanationKind = (path: string) => /^\/c\/./.test(path) ? 'problem' : /^\/explained\/./.test(path) ? 'article' : undefined

/** What a click on a link means, or nothing. */
export const meaningOf = (link: URL, from: string, place: string): [string, Details] | undefined => {
  if (HOSTS.includes(link.hostname)) return link.hostname === from ? undefined : ['Direction Changed', { to: link.hostname.slice(0, 3) }]
  if (link.hostname === 'blog.moriel.tech') return ['Brand Link Clicked', { to: 'blog', place }]
  if (link.hostname !== 'moriel.tech') return
  const top = link.pathname.split('/')[1] || 'home'
  return ['Brand Link Clicked', { to: EVENTS['Brand Link Clicked'].to.includes(top) ? top : 'other', place }]
}
