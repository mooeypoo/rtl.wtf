// A second build of both sites, with visitor statistics on, the way Netlify would make it. Never published.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const folder = dir => fileURLToPath(new URL(`../node_modules/.cache/counted/${dir}/`, import.meta.url))
export const readCounted = (dir, file) => readFileSync(folder(dir) + file)

/** Playwright runs this once, before the tests. One after the other: both write to the same Astro cache. */
export default () => {
  for (const dir of ['rtl', 'ltr']) {
    execFileSync('npm', ['run', `build:${dir}`], { env: { ...process.env, COUNT_VISITS: 'on', CONTEXT: 'production', OUT_DIR: folder(dir) }, stdio: 'pipe' })
  }
}
