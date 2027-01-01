// Builds both sites side by side, into dist/rtl and dist/ltr. For local checks and CI;
// Netlify builds one at a time, straight into dist/.
import { spawn } from 'node:child_process'
import { rm } from 'node:fs/promises'

await rm(new URL('../dist', import.meta.url), { recursive: true, force: true })

// One after the other: both write to the same Astro cache.
for (const dir of ['rtl', 'ltr']) {
  const env = { ...process.env, OUT_DIR: `../../dist/${dir}` }
  const code = await new Promise(done => spawn('npm', ['run', `build:${dir}`], { env, stdio: 'inherit' }).on('close', done))
  if (code) process.exit(code)
}
