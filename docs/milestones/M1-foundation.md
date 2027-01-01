# M1: Foundation

**Status:** built and passing its checks. Waiting for a deploy preview and Moriel's look. Started 2026-12-31.

**Goal:** a real but nearly empty rtl.wtf and ltr.wtf, home page included, that the old pages can move into.

**Out of scope:** the other old pages (M2), new demos (M4, M5), rtl.works (M6).

## Don't merge this to `main` before M2

`main` publishes to the live sites. Until M2 is done, most menu links lead to pages that haven't moved. M2 continues on top of this branch, and both go live together.

## Acceptance criteria

- [x] One source builds both sites, with the same build commands Netlify uses today
- [x] The flip bar is on every page and opens the same page, at the same section
- [x] Nothing differs between the sites except what we chose, and a test enforces it
- [x] Home page as approved in round 3, with its four demos working
- [x] One old page moved at its exact address (`/explained/rtlhistory.html`), with its old section links working
- [x] 404 page, icons, share images, canonical links, one sitemap
- [x] No axe violations, everything works by keyboard, no physical CSS
- [ ] Listened to with a screen reader
- [ ] Checked in Safari's engine. It runs on GitHub with the first pull request; this computer lacks the system packages for it
- [ ] Deploy preview links for both sites, seen by Moriel

## How it works

- **Direction** is set by `SITE_DIR` at build time. `sites/rtl-wtf/src/site.ts` lists the few things that may depend on it.
- **Old section links:** VuePress and Astro name headings differently, so `markdown.mjs` keeps the VuePress rule.
- **Not moved yet:** `tests/pages.js` lists the old pages that links may still point to. M2 empties it.
- **Security policy:** pages can only load from our own site. Inline `style="…"` is blocked too, so use a class. Code highlighting needs Prism instead of Astro's default, if M2 wants it.

## Different from the mockup

| What | Why |
|---|---|
| rtl.works is "coming soon" text, not a link | There's no site there yet |
| The "mirror or not" and AI chat demos have no "more" link | Their full versions come in M5 |
| The footer also links to Contact, the source code and the text license | Contact is in today's menu, but not in the approved one |
| The 404's "!ho hU" is isolated | rtl.wtf moved its exclamation mark to the wrong end |
| The history page lost two leftover `[wikilookup …]` codes | Planned fix, done early because the page moved |

## Outcome

To be written after the preview.
