import { init, track, type PlausibleRequestPayload } from '@plausible-analytics/tracker'
import { approvedSource, explanationKind, isAllowed, meaningOf, PLAYGROUND, PROPERTY, type Details } from './events'
import { whenSeen } from './seen'

export const startCounting = (path: string) => {
  const address = `https://${location.hostname}${path}`
  const done = new Set<string>()

  init({
    domain: PROPERTY,
    autoCapturePageviews: false,
    bindToWindow: false,
    logging: false,
    // The last check: builds the message again from approved parts only. What people type can be after the #
    // in the real address, so that address is never used. Engagement messages skip this step, but they
    // repeat the address of the page view that passed it.
    transformRequest: ({ n, d, v, p }: PlausibleRequestPayload) => {
      const details = p as Details | undefined
      if (n === 'pageview' ? details : !isAllowed(n, details)) return null
      const clean = { n, u: address, d, v, r: approvedSource(document.referrer) } as PlausibleRequestPayload
      if (details) clean.p = details
      // Arriving or scrolling isn't a choice, so it doesn't turn a bounce into a visit.
      if (n.endsWith('Viewed') || n.endsWith('Visible')) clean.i = false
      return clean
    },
  })

  const count = (name: string, props: Details) => { if (isAllowed(name, props)) track(name, { props }) }
  const countOnce = (name: string, props: Details) => {
    const key = name + Object.values(props)
    if (done.has(key)) return
    done.add(key)
    count(name, props)
  }

  track('pageview', {})
  const kind = explanationKind(path)
  if (kind) count('Explanation Viewed', { kind })

  const brandLinks = 'a[href^="https://moriel.tech"]'
  whenSeen(document.querySelectorAll(`.next ${brandLinks}`), () => countOnce('Brand Link Visible', { place: 'next' }))
  whenSeen(document.querySelectorAll(`footer ${brandLinks}`), () => countOnce('Brand Link Visible', { place: 'footer' }))

  /** The first time somebody uses a demo. Never what they type or choose. */
  const onUse = ({ target, isTrusted }: Event) => {
    if (!isTrusted || !(target instanceof Element) || !target.closest('button, input, textarea')) return
    const demo = target.closest<HTMLElement>('.demo, [data-demo]')
    const example = target.closest('.stage') ? PLAYGROUND[path] : demo ? demo.dataset.demo ?? demo.id : target.matches('.prose textarea') ? 'article' : undefined
    if (example) countOnce('Example Used', { example })
  }
  document.addEventListener('input', onUse)

  const onClick = (event: MouseEvent) => {
    if (event.button > 1 || !(event.target instanceof Element)) return
    // Clicking into a text box isn't using it yet.
    if (event.target.closest('button')) onUse(event)
    const link = event.target.closest('a')
    if (!link) return
    const place = link.closest('.strip') ? 'strip' : link.closest('.next') ? 'next' : link.closest('footer') ? 'footer' : 'text'
    const meaning = meaningOf(new URL(link.href), location.hostname, place)
    if (meaning) count(...meaning)
  }
  document.addEventListener('click', onClick, true)
  document.addEventListener('auxclick', onClick, true)
}
