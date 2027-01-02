# Counting visits

rtl.wtf and ltr.wtf can count visits with [Plausible](https://plausible.io), without cookies. **It's off until Moriel turns it on.** What we want to learn is in [Brand journeys](https://github.com/mooeypoo/moriel.tech/blob/main/docs/brand-journeys.md), and how to turn it on is in [Setting up Plausible](plausible-setup.md).

## The switch

With `COUNT_VISITS` set to `on` in Netlify, the live site counts visits. Without it nothing is counted, Plausible's code isn't downloaded, and the page's security policy doesn't allow sending anything to it. Previews and local copies never count. A change needs a new deploy, and the Privacy page follows it by itself.

Both sites need the same value. They share one property, `rtl.wtf`, because a flip moves people from one to the other. To see one of them, filter by Hostname. Plausible still counts somebody who flips as two visitors, one on each site.

## What's sent

One message for each page that opens, messages about how long it stayed open and how far down it was scrolled, and these events. Each event can only have the listed values.

| Event | Means | Details |
|---|---|---|
| `Direction Changed` | Flipped the page | `to`: rtl, ltr |
| `Example Used` | Used a demo for the first time on this page. Clicking into an empty box isn't using it | `example`: mixed-text, isolation-tool, sign-up, signs, icons, chat-tool, isolation, mirror-or-not, text-box, chat, article |
| `Explanation Viewed` | Opened one of the pages that explain | `kind`: problem (`/c/…`), article (`/explained/…`) |
| `Brand Link Visible` | A link to moriel.tech at the end of the page was on screen for a full second | `place`: next, footer |
| `Brand Link Clicked` | Followed a link to moriel.tech or the blog | `to`: home, about, talks, speaking, contact, projects, blog, other. `place`: strip, next, footer, text |

The link in the strip on top is always visible, so only its clicks are counted.

## What's never sent

- **What people type or choose in a demo.** A flip puts typed text after the `#` in the address, so the address that's sent is made from the page's own path, never from the browser's.
- Anything after `?`, and the exact page that a visitor came from. Sites that aren't in the list in `events.ts` show as "Direct".
- Visits to the Privacy page and the 404.

## Where it is

`sites/rtl-wtf/src/counting/`: `events.ts` has every event and allowed value, `client.ts` notices them, `seen.ts` has the "one full second" rule, and `start.ts` decides if any of it loads. The demos don't know about it. A demo that isn't on a playground page is recognized by the `id` of its `.demo` section or by `data-demo`; a new playground page needs a line in `PLAYGROUND`.

To add an event, also describe it here and on the Privacy page, and add a goal in Plausible.

## Checks

`tests/privacy.spec.js` opens a build with counting on, without the internet. It checks that only listed things are sent, that typed text never is, also after a flip, and that no page tries to use a cookie. It can't see Netlify: do [the live check](https://github.com/mooeypoo/moriel.tech/blob/main/docs/brand-journeys.md#check-the-live-sites) after a release.
