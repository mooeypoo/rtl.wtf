# ADR-002: URLs, canonical and sharing

**Status:** accepted by Moriel, 2026-12-31 ("whatever is best for SEO")

## Context

The same pages live on rtl.wtf and ltr.wtf with no canonical link, and ltr.wtf's sitemap lists rtl.wtf addresses. Old addresses have been linked for a decade, including from moriel.tech, in a mix of shapes: `/explained/bidiintro.html`, `/intro/`, `/wild/children-1-to-41/`.

## Decision

1. **No address changes.** Pages keep their exact current URL, `.html` included. Nicer URLs aren't worth a redirect for every inbound link.
2. **rtl.wtf is canonical for both builds.** Every ltr.wtf page carries a canonical link to the same page on rtl.wtf, and rtl.wtf pages point to themselves. This is how we tell search engines that ltr.wtf is a copy, so links to either site count toward rtl.wtf.
3. **Only rtl.wtf publishes a sitemap.** ltr.wtf's `robots.txt` points to it. ltr.wtf stays crawlable and is never marked `noindex`, so search engines can see the canonical link.
4. **Shared links keep the domain they were shared from.** `og:url` is the page's own domain, because some networks send people to that address. Someone who shares the readable version should land readers on the readable version.
5. **New sections get folder-style URLs**, such as `/c/<concept-id>/`.
6. **Talk addresses are lowercase**, as they are live today. Links in the old mixed case, such as `2018-08-23-BiDi-WAT.html`, currently redirect through Netlify. We'll test this on the first deploy preview and add explicit redirects if needed.

## What Google says

- A canonical link is "a strong signal", and its purpose includes combining signals, such as links, into the preferred address. It's still "a hint, not a rule". ([duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [canonicalization](https://developers.google.com/search/docs/crawling-indexing/canonicalization))
- Don't use `robots.txt` to pick a canonical, and keep the sitemap consistent with it.
- Those pages don't discuss a copy on a second domain, or `og:url`. After launch, we check in Search Console which address Google chose. If it isn't rtl.wtf, `og:url` is the first thing to change.
- Google also advises linking to canonical addresses inside a site. We don't on ltr.wtf: its links have to stay on ltr.wtf, or readers would be flipped on every click.

## Options turned down

- **Each domain canonical for itself:** the two would compete as duplicates.
- **ltr.wtf canonical:** better for a first-time reader from search, but it hides the experience the site exists for.

## Consequences

Search results will mostly show rtl.wtf, so people will arrive on a flipped page without warning. The way out to ltr.wtf has to be obvious on **every** page, not only the home page.
