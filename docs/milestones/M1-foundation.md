# M1: Foundation

**Status:** built, passing its checks, and on preview in [pull request 39](https://github.com/mooeypoo/rtl.wtf/pull/39). Waiting for Moriel's look. Started 2026-12-31.

**Goal:** a real but nearly empty rtl.wtf and ltr.wtf, home page included, that the old pages can move into.

**Out of scope:** the other old pages (M2), new demos (M4, M5), rtl.works (M6).

## Merges into `redesign`, not `main`

`main` publishes to the live sites. Until M2 is done, most menu links lead to pages that haven't moved. So M1 and M2 merge into the `redesign` branch, and merging `redesign` into `main` is the launch. After that, `redesign` goes away.

## Acceptance criteria

- [x] One source builds both sites, with the same build commands Netlify uses today
- [x] The flip bar is on every page and opens the same page, at the same section
- [x] Nothing differs between the sites except what we chose, and a test enforces it
- [x] Home page as approved in round 3, with its four demos working
- [x] One old page moved at its exact address (`/explained/rtlhistory.html`), with its old section links working
- [x] 404 page, icons, share images, canonical links, one sitemap
- [x] No axe violations, everything works by keyboard, no physical CSS
- [ ] Listened to with a screen reader
- [x] Checked in Safari's engine. That runs on GitHub, because this computer lacks the system packages for it
- [x] Deploy previews: [rtl.wtf](https://deploy-preview-39--rtlwtf.netlify.app) and [ltr.wtf](https://deploy-preview-39--ltrwtf.netlify.app), flipping between each other
- [ ] Seen by Moriel

## How it works

- **Direction** is set by `SITE_DIR` at build time. `sites/rtl-wtf/src/site.ts` lists the few things that may depend on it.
- **Old section links:** VuePress and Astro name headings differently, so `markdown.mjs` keeps the VuePress rule.
- **Security policy:** pages can only load from our own site. Inline `style="…"` is blocked too, so use a class. Code highlighting needs Prism instead of Astro's default, if M2 wants it.

## Learned from the first preview

- Netlify shortens `.html` in links between pages, as it does on the live sites today. The canonical address keeps `.html`.
- Netlify's feedback toolbar covered the flip bar on previews, so we hide it there.
- Mixed-case talk addresses can't be checked until the talks move, in M2.

## Different from the mockup

| What | Why |
|---|---|
| rtl.works is "coming soon" text, not a link | There's no site there yet |
| The "mirror or not" and AI chat demos have no "more" link | Their full versions come in M5 |
| On phones, the header is one slim bar and the menu | Moriel: the old one took too much room. Who made it is in the footer, and what each site is for is at the end of every page |
| The menu starts with "What is BiDi?" ("BiDi" on phones), and the home page links to it | Moriel: the article was hard to find |
| The footer also links to Contact, the source code and the text license | Contact is in today's menu, but not in the approved one |
| The 404's "!ho hU" is isolated | rtl.wtf moved its exclamation mark to the wrong end |
| The history page lost two leftover `[wikilookup …]` codes | Planned fix, done early because the page moved |

## Outcome

To be written after the preview.
