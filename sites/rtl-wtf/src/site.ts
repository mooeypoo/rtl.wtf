/**
 * Which way this build faces.
 *
 * Only these may depend on it: the title, the domain, the wordmark, the flip bar and the
 * opening of the home page. tests/parity.spec.js fails on any other difference.
 */
export const dir = __SITE_DIR__
export const isRtl = dir === 'rtl'
export const mark = isRtl ? 'RTL' : 'LTR'
export const siteName = `${mark}:WTF` as const
export const twinUrl = __TWIN_URL__
/** Both builds name rtl.wtf as the original. See docs/decisions/ADR-002. */
export const canonicalOrigin = 'https://rtl.wtf'
export const description = 'Feel why right-to-left breaks, and understand it.'
