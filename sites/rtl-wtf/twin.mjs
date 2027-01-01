// The names of the two sites inside Netlify. Previews need them to link to each other.
const NETLIFY_NAMES = { rtl: 'rtlwtf', ltr: 'ltrwtf' }

/** Where the flip goes: the same site, facing the other way. */
export function resolveTwin(dir, env) {
  const other = dir === 'rtl' ? 'ltr' : 'rtl'
  if (env.TWIN_URL) return env.TWIN_URL
  // Previews of pull requests and branches: the same address, on the other Netlify site.
  if (env.CONTEXT && env.CONTEXT !== 'production' && env.DEPLOY_PRIME_URL) {
    return env.DEPLOY_PRIME_URL.replace(`--${NETLIFY_NAMES[dir]}.`, `--${NETLIFY_NAMES[other]}.`)
  }
  return `https://${other}.wtf`
}
