# Open questions

Moriel: answer under each one, next to **Answer**. Our suggestion is what we'd do if you agree. We won't act on a question without an answer.

## Before M1

**D. Are the stack and the quick-fix timing OK?** Astro with Vue in this one repo, [ADR-001](decisions/ADR-001-stack-and-repo.md), and the quick fixes done during the migration, [ADR-003](decisions/ADR-003-quick-fixes-in-migration.md).
**Answer (2026-12-31):** Yes to both.

**A. Which design direction: A, B or C?**
**Answer (2026-12-31):** A mix of A and B, with the cat in its own colors and more color overall. Built as [round 2](design/m0-directions/README.md).

**A2. Is round 3 the direction to build?** [See it and what changed](design/m0-directions/README.md)
**Answer (2026-12-31):** Yes.

**A3. Floating flip button, or a fixed bar?**
**Answer (2026-12-31):** The bar, with the longer wording, for now.

**A4. What should ltr.wtf's opening line say?** rtl.wtf's line says the page is flipped, which isn't true there. Suggestion: "You're on the readable side. Flip it to see the web like right-to-left readers do." Everything else stays the same on both.
**Answer (2026-12-31):** Yes, with a flip button and a way to keep reading in LTR. Both are in the mockup.

**B. The brief's fonts, or the ones moriel.tech uses?** They're different. Suggestion: moriel.tech's, [ADR-004](decisions/ADR-004-typography.md).
**Answer (2026-12-31):** moriel.tech's. They had to work for Hebrew, Arabic and Farsi too: tested, [ADR-004](decisions/ADR-004-typography.md).

**C. How is Netlify set up today?** The build command and direction setting aren't in the repo, so they must be in Netlify's own settings. We need to know them, and whether pull requests can get a preview for both rtl.wtf and ltr.wtf.
**Answer (2026-12-31):** rtl.wtf runs `npm run build:rtl` and ltr.wtf runs `npm run build:ltr`, both from this repo. The new setup keeps those commands, and the rest is now in `netlify.toml`.

**C2. What are the two sites called inside Netlify, and are deploy previews on?** Past pull requests show no sign of previews. With the names, the flip on a preview opens the other site's preview.
**Answer (2026-12-31):** `rtlwtf` and `ltrwtf`, now in `sites/rtl-wtf/twin.mjs`. Previews are on for both.

## Before M2

**1. Which social links stay on Contact?** Today: Twitter, Polywork, LinkedIn, GitHub. Polywork goes.
**Answer:** Twitter, LinkedIn, Github, Bluesky, Mastodon. Take those from moriel.tech

**2. Should Contact send everyone to moriel.tech's form, and drop the two email addresses?** Suggestion: yes.
**Answer:** yes

**3. Is rtl.wtf canonical for both builds?** Suggestion: yes, [ADR-002](decisions/ADR-002-urls-and-canonical.md).
**Answer (2026-12-31):** Whatever is best for search. That's rtl.wtf, [ADR-002](decisions/ADR-002-urls-and-canonical.md).

**4. Analytics?** Suggestion: none at launch. The blog already uses Plausible, so that would be the natural choice later.
**Answer:** can use Plausible, later.

**5. Your employer is named in existing content,** in the 2015 talk and the terminal post, among others. The brief says not to mention it, and also to keep all content. Suggestion: leave the old pages as they are, and never name it in new copy.
**Answer:** leave old pages as they are

**6. Can `/config/` go?** It's a VuePress sample page that was published by accident. Suggestion: redirect it to the home page.
**Answer:** redirect to home page

**7. The five mistakes in old posts.**
**Answer (2026-12-31):** Fix them. Done, see the [content inventory](content-inventory.md#mistakes-in-the-text).

## Before M3

**8. License for the registry data?** CC-BY-SA like the site, or CC-BY, which is easier for companies to embed. Suggestion: CC-BY.
**Answer:** CC-BY is fine

**9. Who reviews the Arabic and Farsi samples?** Until someone does, demos ship with Hebrew only.
**Answer:**

**10. Are outside contributions to the registry welcome from the start?** Suggestion: gallery entries yes, concepts later.
**Answer:**

## Before M4

**18. Where does the playground live?** Suggestion: its own page at `/play/`, linked from the home page, "What is BiDi?" and Resources. It stays out of the menu, which is full on phones.
**Answer (2027-01-01):** `/play/` is good. It also takes in the isolation page, and is split into topics.

**19. Can the linux.conf.au page redirect once its parts have moved?**
**Answer (2027-01-01):** Yes, move the summary to moriel.tech. Pull requests [384](https://github.com/mooeypoo/moriel.tech/pull/384) there and [50](https://github.com/mooeypoo/rtl.wtf/pull/50) here.

## Before M5

**11. Gallery submissions: GitHub issues only, or a form too?** Suggestion: issues only. A form needs spam handling and a privacy note.
**Answer:**

## Before M6

**License for the code?**
**Answer (2026-12-31):** GPL, version 3. Done, [ADR-005](decisions/ADR-005-licenses.md).

**12. What license covers files that people copy into their own projects?** That means the skill, the generated rules and configs, and the test strings. Under the GPL, people may not be sure they can use them at work. Suggestion: MIT, like the code snippets on rtl.wtf.
**Answer (2026-12-31):** MIT, with credit. [ADR-005](decisions/ADR-005-licenses.md).

**13. What happens to the old `mooeypoo/rtl.works` repo** (2016, GPL-3.0)? Suggestion: archive it with a link here. moriel.tech's hidden rtl.works page would need its source link updated too.
**Answer:**

## Before M9

**14. GitHub organization and npm scope for `rtl-works`?** The npm package name and the GitHub name both looked free on 2026-12-31. Names can be taken at any time, so you may want to claim them early.
**Answer:**

## Before M10

**15. May the MCP server log which concept IDs are requested?** Never code. Suggestion: yes, as daily counts only.
**Answer:**

## On hold

**16. Where should "Work with me" point on moriel.tech?** Waiting on your outside-activity check. Nothing gets added until then.
**Answer:**
