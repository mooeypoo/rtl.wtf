// The names of the two sites inside Netlify. Previews need them to link to each other.
const NETLIFY_NAMES = { rtl: 'rtlwtf', ltr: 'ltrwtf' }

/** Where the flip goes: the same site, facing the other way. */
export function resolveTwin(dir, env) {
  const other = dir === 'rtl' ? 'ltr' : 'rtl'
  if (env.TWIN_URL) return env.TWIN_URL
  if (env.CONTEXT === 'deploy-preview' && env.REVIEW_ID) {
    return `https://deploy-preview-${env.REVIEW_ID}--${NETLIFY_NAMES[other]}.netlify.app`
  }
  return `https://${other}.wtf`
}
