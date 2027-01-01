# M2: Every old page, moved

**Status:** launched 2027-01-01. Started 2026-12-31.

**Goal:** the complete rtl.wtf and ltr.wtf, ready to launch.

**Out of scope:** the concept registry (M3), new demos (M4, M5), analytics (Plausible, later).

## Acceptance criteria

- [x] Every address in the [content inventory](../content-inventory.md) is a page or a redirect
- [x] Every page's text, outside links, pictures and text boxes compared with the old build
- [x] GIFs play, unless the reader's system asks for less motion. One button stops or plays them all, and the choice is remembered. YouTube loads only after someone presses play
- [x] Every text box has a label
- [x] Resources refreshed, `llms.txt` added, speaker numbers sourced
- [x] No axe violations, everything works by keyboard
- [ ] Moriel has checked the speaker numbers below
- [ ] "Last reviewed" dates, see below
- [ ] Listened to with a screen reader
- [x] Launch: `redesign` merged into `main` by Moriel

## Speaker numbers, for Moriel to check

On [/intro/](../../sites/rtl-wtf/src/content/pages/intro.md). The sources are linked in the text.

| | Was | Now |
|---|---|---|
| Arabic | 19 countries, close to 350 million speakers | The 22 Arab League countries, about 500 million people. That's population, not speakers |
| Farsi | 110 million | Over 100 million. Other sources say up to 127 |
| Urdu | 65 million native, 94 million second-language | 246 million, most of them second-language |
| Pashto | 50 million native | Between 40 and 55 million. Sources disagree |
| Hebrew | About 9 million | Unchanged. We didn't find a solid source |
| Right-to-left Wikipedias | 16 | 20, counted from Wikimedia's own site list |

"Over half a billion people" still holds.

## Questions for Moriel

**17. Can we put "Last reviewed" on the articles?** That's a claim that you've read them again, so we left it off. Once you've read one on the preview, tell us and we'll date it.
**Answer:**

## What changed in the text, apart from typos

- **Contact:** the email addresses and their notes are gone, and it points to moriel.tech's form. Bluesky and Mastodon are new, and Polywork is gone.
- **Intro:** describes the flip bar instead of the old blue link. The icon credit went with the old icon.
- **Two dead links** in the bidi intro now open archived copies.
- **Terminal post:** two examples are about a left-to-right page, so they're now shown left to right on both sites. The same goes for one sentence in the bidi intro that says "forced to be LTR".
- **Children 1 to 41:** our copy of the photo, with a link to the tweet, instead of Twitter's embed.

## Good to know

- After adding a picture or GIF to `sites/rtl-wtf/public/`, run `npm run stills`.
- In articles, `::gif[what it shows]{file=name}` and `::video[title]{id=… image=/talks/….png}` make the blocks with play buttons. GIFs are shown as lighter WebP copies, which that command makes.
- Code in articles has no colored highlighting yet.

## Outcome

Live on rtl.wtf and ltr.wtf since 2027-01-01. Every page loads, and the old addresses we tried redirect. The unchecked items above are still open.
