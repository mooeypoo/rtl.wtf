# Content inventory

Every address that works today, checked on both live domains on 2026-12-31. All 18 sitemap pages answer on rtl.wtf and ltr.wtf.

**Every page keeps its address, except the talks,** which moved to moriel.tech in January 2027. New files live in `sites/rtl-wtf/`. "Moved" means the new page's text, links, pictures and text boxes were compared with the old one. The sources listed here are in the git history.

| Address | Today's source, under `src/` | Plan | Moved |
|---|---|---|---|
| `/` | `index.md` | Keep, redesigned | ☑ |
| `/intro/` | `intro/README.md` | Keep. Source the statistics. Mentions the old "blue link at the bottom", which changes | ☑ |
| `/explained/` | `explained/README.md` | Keep, refreshed as Resources | ☑ |
| `/explained/bidiintro.html` | `explained/bidiintro.md` | Keep, with all 8 GIFs paused until played and all text boxes labelled | ☑ |
| `/explained/rtlhistory.html` | Now `sites/rtl-wtf/src/content/explained/rtlhistory.md` | Keep | ☑ |
| `/explained/tools/multistringisolation.html` | `explained/tools/multistringisolation.md` and two components | Redirects to `/play/isolation/`, which has the demo and the explanation | ☑ |
| `/inthewild/` | `inthewild/README.md` | Keep | ☑ |
| `/wild/mangled-subject-gmail/` | `_inthewild/2016-03-11-…` | Keep | ☑ |
| `/wild/mixed-content-terminal/` | `_inthewild/2016-11-19-…` | Keep | ☑ |
| `/wild/children-1-to-41/` | `_inthewild/2018-09-22-…` | Keep. Our copy of the photo replaces the Twitter embed, with credit and a link | ☑ |
| `/talks/` | `talks/README.md` | Redirects to moriel.tech/talks | ☑ |
| `/talks/2018-08-23-bidi-wat.html` | `talks/2018-08-23-BiDi-WAT.md` | Redirects to moriel.tech/talks/wait-tahw | ☑ |
| `/talks/2017-10-30-strangeloop.html` | `talks/2017-10-30-Strangeloop.md` | Redirects to moriel.tech/talks/wait-tahw | ☑ |
| `/talks/2016-11-02-linux-conf-au.html` | `talks/2016-11-02-linux-conf-au.md` | Redirects to moriel.tech/talks/wait-tahw, which has its summary. The GIF and script are in `/explained/animated-bmp.html`, and the bidi intro has text boxes like its three | ☑ |
| `/talks/2015-11-02-wikimedia.html` | `talks/2015-11-02-Wikimedia.md` | Redirects to moriel.tech/talks/wait-tahw | ☑ |
| `/contact/` | `contact/README.md` | Keep, slimmer. Questions 1 and 2 | ☑ |
| `/tags.html` | `tags.md` | Keep | ☑ |
| `/config/` | `config/README.md` | VuePress sample page ("foo", "bar"). Redirects to `/` | ☑ |
| 404 page | `.vuepress/theme/layouts/NotFound.vue` | Keep the cat and the tips | ☑ |

Also answering: the same pages without `.html`, and mixed-case talk addresses, which redirect to lowercase. Both come from Netlify and are checked again on the first deploy preview.

## Redirects to keep

| From | To |
|---|---|
| `/explained/intro-bidirectional-algorithm/` | `/explained/bidiintro.html` |
| `/explained/rtl-support-history/` | `/explained/rtlhistory.html` |
| `/booboos/children-1-to-41-years-old/` | `/wild/children-1-to-41/` |
| `/booboos/problem-user-generated-content-plaintext/` | `/wild/mixed-content-terminal/` |
| `/booboos/gmail-on-mobile-jumbled-hebrew-with-numbers-and-inbox-tag/` | `/wild/mangled-subject-gmail/` |
| `/tac/booboos/` | `/inthewild/` |
| `/request-a-talk/` | `/contact/` |

## Mistakes in the text

**Fixed on 2026-12-31.** They go live with the first launch.

| Page | Was | Now | Why |
|---|---|---|---|
| Terminal post | Picture descriptions said Hebrew, then Arabic | Azerbaijani in Arabic script | The screenshots show an `azb` Wikipedia address, which is South Azerbaijani. The intro was right |
| Bidi intro | "encapsulated those numbers in an RTL text" | "in an LTR text" | The sentence is English, and the point is that its spaces stay left-to-right |
| Bidi intro | Brackets and spaces called "implicit level types" | Neutral types. Brackets also get mirrored | That's what the [Unicode standard](http://www.unicode.org/reports/tr9/#Mirroring) says. Old links to the renamed section still work |
| Terminal post | "ome text editors", and a broken link to the 2016 talk | "Some", and a working link | Typos |
| linux.conf.au | The script copied `pbm.gif` | `pmb.gif` | That's the file's name |
| History | Two leftover `[wikilookup …]` codes in the text | Removed | Readers saw them as raw code |
| Strange Loop | 10 October 2017 | September 2017 | The conference ran 28 to 30 September, and the video went up on 2 October. We couldn't confirm the day |
| linux.conf.au | 2 November 2016 | 3 February 2016 | The conference ran 1 to 5 February. An old link to its schedule says Wednesday, and an attendee wrote about the talk that day |

The two talk addresses still contain the old dates. They stay, because other sites link to them.
