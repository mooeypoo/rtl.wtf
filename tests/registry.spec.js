// The rules that keep concepts trustworthy: each one is broken on purpose here, to see it caught.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { stringify } from 'yaml'
import { load } from '../packages/registry/check.ts'

const good = {
  id: 'bidi.one', title: 'One', status: 'draft', platforms: ['web'], assumption: 'It is fine.',
  card: { problem: 'Broken', lang: 'en', broken: '<p>a</p>', fixed: '<p>b</p>' },
  affects: [{ who: 'People', impact: 'It breaks.' }], summary: 'Short.', detection: { level: 'human' },
}
/** Writes concepts to an empty folder and returns what the check says. */
const check = (files, published = [], redirects = '') => {
  const folder = mkdtempSync(join(tmpdir(), 'concepts-'))
  try {
    for (const [path, fields] of Object.entries(files)) {
      mkdirSync(join(folder, path, '..'), { recursive: true })
      writeFileSync(join(folder, path), `---\n${stringify(fields)}---\n\nWhy it happens.\n`)
    }
    return load(folder, published, redirects).problems.join('\n')
  } finally {
    rmSync(folder, { recursive: true })
  }
}
const one = changes => ({ 'bidi/one.md': { ...good, ...changes } })

test('a good concept passes', () => expect(check(one({}), ['bidi.one'])).toBe(''))

for (const [what, files, says, published] of [
  ['no assumption', one({ assumption: undefined }), 'assumption'],
  ['nobody affected', one({ affects: [] }), 'affects'],
  ['a summary that is too long', one({ summary: 'x'.repeat(281) }), 'summary'],
  ['a misspelled field', one({ sumary: 'x' }), 'sumary'],
  ['an unknown namespace', { 'nope/one.md': { ...good, id: 'nope.one' } }, 'known namespace'],
  ['an ID that does not match its file', one({ id: 'bidi.two' }), 'bidi.one'],
  ['a link to nothing', one({ related: ['bidi.gone'] }), 'bidi.gone'],
  ['stable with no reviewer', one({ status: 'stable' }), 'reviewed'],
  ['retired with no replacement', one({ status: 'deprecated' }), 'replaced_by'],
  ['retired with no redirect', { ...one({ status: 'deprecated', replaced_by: 'bidi.two' }), 'bidi/two.md': { ...good, id: 'bidi.two' } }, 'redirect'],
  ['a published ID that disappeared', one({}), 'permanent', ['bidi.one', 'bidi.old']],
]) test(`the registry check catches ${what}`, () => expect(check(files, published)).toContain(says))
