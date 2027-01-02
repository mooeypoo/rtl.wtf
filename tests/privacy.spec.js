// No cookies anywhere, and with statistics on, only what docs/analytics.md lists is sent. Typed text never is.
import { createServer } from 'node:http'
import { expect, test } from '@playwright/test'
import { approvedSource, isAllowed } from '../sites/rtl-wtf/src/counting/events.ts'
import { readCounted } from './counted.js'
import { origins, pages, read, wake } from './pages.js'

/** A word that must never reach Plausible, wherever somebody puts it. */
const SECRET = 'canary-7f3a'
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', ico: 'image/x-icon' }

/** Opens the counted build under its real addresses, without the internet. Collects what would go to Plausible. */
const live = async (page, { blocked = false } = {}) => {
  const sent = [], raw = [], outside = []
  // Plausible ignores automated browsers, unless this is set.
  await page.addInitScript(() => { window.__plausible = true })
  await page.context().route(/^https:/, async (route) => {
    const request = route.request(), url = new URL(request.url())
    if (url.hostname === 'plausible.io') {
      raw.push(JSON.stringify(await request.allHeaders()) + request.postData())
      sent.push(request.postDataJSON())
      return blocked ? route.abort() : route.fulfill({ status: 202, body: 'ok' })
    }
    if (!/^(rtl|ltr)\.wtf$/.test(url.hostname)) {
      outside.push(url.href)
      return route.fulfill({ contentType: 'text/html', body: 'elsewhere' })
    }
    const file = decodeURIComponent(url.pathname).slice(1).replace(/(^|\/)$/, '$1index.html')
    try { return await route.fulfill({ contentType: types[file.split('.').pop()] ?? 'application/octet-stream', body: readCounted(url.hostname.slice(0, 3), file) }) } catch { return route.fulfill({ status: 404, body: '' }) }
  })
  const of = name => sent.filter(s => s.n === name)
  return { sent, raw, outside, of, props: name => of(name).map(s => s.p) }
}

test('statistics are off in an ordinary build, and never on for the privacy page or the 404', () => {
  for (const { file, path } of pages) {
    for (const dir of ['rtl', 'ltr']) {
      const off = read(dir, file), on = readCounted(dir, file).toString()
      expect(off).not.toContain('name="count-visits"')
      expect(off).not.toMatch(/content-security-policy[^>]*plausible/)
      expect(on.includes('name="count-visits"'), path).toBe(!['/privacy/', '/404.html'].includes(path))
      expect(on).toMatch(/content-security-policy[^>]*connect-src 'self' https:\/\/plausible\.io/)
    }
  }
  expect(read('rtl', 'privacy/index.html')).toContain('I don\'t count visits right now.')
  expect(readCounted('rtl', 'privacy/index.html').toString()).toContain('to count visits to both sites together')
})

test('only listed events, details and sources are allowed', () => {
  expect(isAllowed('Example Used', { example: 'isolation' })).toBe(true)
  for (const [name, details] of [[SECRET, {}], ['toString', {}], ['Example Used', {}], ['Example Used', { example: SECRET }], ['Example Used', { example: 'chat', text: SECRET }]]) expect(isAllowed(name, details)).toBe(false)
  expect(approvedSource(`https://moriel.tech/talks?x=${SECRET}`)).toBe('https://moriel.tech/')
  for (const odd of ['', `https://${SECRET}.example/`, 'https://moriel.tech.evil.example/', 'https://ltr.wtf/']) expect(approvedSource(odd)).toBeNull()
})

test('from the home page to a demo, across a flip, to an explanation and to moriel.tech', async ({ page }) => {
  const { sent, raw, of, props } = await live(page)
  await page.goto(`https://ltr.wtf/?email=${SECRET}#${SECRET}`, { referer: `https://www.linkedin.com/in/${SECRET}` })
  await expect.poll(() => of('pageview').length).toBe(1)
  expect(of('pageview')[0]).toMatchObject({ u: 'https://ltr.wtf/', d: 'rtl.wtf', r: 'https://linkedin.com/' })
  await page.getByRole('link', { name: 'Flip it!' }).click()
  await expect.poll(() => props('Direction Changed')).toEqual([{ to: 'rtl' }])

  await page.goto('https://rtl.wtf/play/')
  await wake(page)
  const box = page.locator('.stage').getByRole('textbox').first()
  await box.click()
  expect(props('Example Used')).toEqual([])
  await box.fill(SECRET)
  await box.press('a')
  await expect.poll(() => props('Example Used')).toEqual([{ example: 'mixed-text' }])
  // The text goes along after the #, and has to stay out of the address that's counted.
  await page.locator('.flip').click()
  await expect(page.locator('.stage').getByRole('textbox').first()).toHaveValue(new RegExp(SECRET))
  await expect.poll(() => of('pageview').at(-1).u).toBe('https://ltr.wtf/play/')
  expect(props('Direction Changed')).toEqual([{ to: 'rtl' }, { to: 'ltr' }])

  await page.goto('https://rtl.wtf/c/ai.chat-mixed-direction/')
  await expect.poll(() => props('Explanation Viewed')).toEqual([{ kind: 'problem' }])
  await wake(page)
  await page.locator('[data-demo] button').last().click()
  await expect.poll(() => props('Example Used').at(-1)).toEqual({ example: 'chat' })
  expect(props('Brand Link Visible')).toEqual([])
  await page.locator('.next .under a').last().scrollIntoViewIfNeeded()
  await expect.poll(() => props('Brand Link Visible')).toContainEqual({ place: 'next' })
  await page.locator('.next .under a').last().click()
  await expect.poll(() => props('Brand Link Clicked')).toEqual([{ to: 'about', place: 'next' }])

  await page.goto('https://rtl.wtf/explained/bidiintro.html')
  await page.locator('.prose textarea').first().fill(SECRET)
  await expect.poll(() => props('Example Used').at(-1)).toEqual({ example: 'article' })
  await page.goto('https://rtl.wtf/privacy/')
  await page.waitForTimeout(500)
  expect(sent.filter(s => s.u.includes('privacy'))).toEqual([])
  expect(raw.join('\n')).not.toContain(SECRET)
  expect(raw.join('\n')).not.toMatch(/"cookie"/i)
  expect(sent.every(s => s.d === 'rtl.wtf' && !/[?#]/.test(s.u))).toBe(true)
})

test('the site works the same when Plausible is blocked', async ({ page }) => {
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await live(page, { blocked: true })
  await page.goto('https://rtl.wtf/play/icons/')
  await wake(page)
  await page.locator('.stage [data-icon]').first().click()
  await page.locator('.flip').click()
  await expect(page).toHaveURL(/^https:\/\/ltr\.wtf\/play\/icons\//)
  expect(errors).toEqual([])
})

/** Notices every attempt to use a cookie, even one that failed or was deleted right away. */
const watchCookies = async (page) => {
  const attempts = []
  await page.exposeFunction('reportCookie', how => void attempts.push(how))
  await page.addInitScript(() => {
    const real = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie')
    Object.defineProperty(document, 'cookie', {
      get() { window.reportCookie('read'); return real.get.call(document) },
      set(value) { window.reportCookie('write'); real.set.call(document, value) },
    })
    for (const name of ['get', 'getAll', 'set', 'delete']) if (window.cookieStore) window.cookieStore[name] = () => { window.reportCookie(`cookieStore.${name}`); return Promise.resolve(null) }
  })
  page.on('response', async r => (await r.headersArray().catch(() => [])).forEach(h => h.name.toLowerCase() === 'set-cookie' && attempts.push('set-cookie')))
  return async () => [...attempts, ...(await page.context().cookies()).map(c => `kept: ${c.name}`)]
}

for (const dir of ['rtl', 'ltr']) {
  test(`no page of ${dir}.wtf tries to use a cookie`, async ({ page }) => {
    test.slow()
    await live(page)
    const found = await watchCookies(page)
    for (const { path } of pages) await page.goto(`https://${dir}.wtf${path}`)
    await page.waitForTimeout(500)
    expect(await found()).toEqual([])
  })
}

// Without this, a check that notices nothing would look like a site that does nothing.
test('the cookie check notices cookies', async ({ page }) => {
  const server = createServer((_, res) => res.writeHead(200, { 'content-type': 'text/html', 'set-cookie': 'a=1' }).end('<script>document.cookie="b=1";document.cookie="b=;max-age=0";cookieStore.set("c","1")</script>'))
  await new Promise(done => server.listen(0, done))
  const found = await watchCookies(page)
  await page.goto(`http://localhost:${server.address().port}/`)
  await expect.poll(async () => (await found()).sort()).toEqual(['cookieStore.set', 'kept: a', 'set-cookie', 'write', 'write'])
  server.close()
})
