# M0: Plan

**Status:** done, 2026-12-31.

**Goal:** agree on what we're building, on what, and how it should look, before anything is built.

**Out of scope:** site code, deploys, DNS, packages, and the moriel.tech and blog repos.

## Decisions

| | Decision | Status |
|---|---|---|
| 1 | Design: [round 3](../design/m0-directions/README.md), a mix of A and B | **Approved** 2026-12-31 |
| 2 | Stack and repo: Astro 7 with Vue, one workspace in this repo. [ADR-001](../decisions/ADR-001-stack-and-repo.md) | **Approved** 2026-12-31 |
| 3 | URLs: nothing moves, and rtl.wtf is canonical for both. [ADR-002](../decisions/ADR-002-urls-and-canonical.md) | **Approved** 2026-12-31 |
| 4 | Quick fixes: done during the migration. [ADR-003](../decisions/ADR-003-quick-fixes-in-migration.md) | **Approved** 2026-12-31 |
| 5 | Type: moriel.tech's fonts, plus Noto for Hebrew, Arabic and Farsi. [ADR-004](../decisions/ADR-004-typography.md) | **Approved** 2026-12-31 |
| 6 | Licenses: GPLv3 for code, MIT for files people copy. [ADR-005](../decisions/ADR-005-licenses.md) | **Approved** 2026-12-31 |

The [roadmap](../roadmap.md) and the "before M1" [questions](../open-questions.md) go with these.

## Acceptance criteria

- [x] The repo and both reference documents read
- [x] `/docs` structure in place
- [x] Stack and repo decision written, and its riskiest claims tested
- [x] Roadmap with reviewable milestones
- [x] Three design directions in a clickable mockup
- [x] Every live URL inventoried
- [x] Every decision confirmed by Moriel

## What we checked

| Question | Result |
|---|---|
| Can the old site still be built? | Not as it stands. `npm ci` refuses because the lockfile doesn't match `package.json`. After a fresh install it fails on Node 22, and builds only with the `--openssl-legacy-provider` workaround |
| Can Astro keep the exact old URLs? | Yes. A throwaway test built `/explained/bidiintro.html`, `/talks/….html` and `/wild/…/` unchanged, for both directions |
| Can one source make both sites? | Yes. Same pages in both builds, with the right `dir`, canonical and link to the twin. The build stops if no direction is set |
| Is the sitemap bug live? | Yes. ltr.wtf's sitemap lists rtl.wtf addresses |
| What's at rtl.works? | The host's "Site Not Found" page |
| Are the brand colors safe? | Yes for text. One control-border pair is lower than the brief says, and still passes. See [brand.md](../brand.md) |
| Mockup accessibility | Round 3: no axe violations, and everything works by keyboard. Not tested with a screen reader yet; that belongs to M1 |

## Found along the way

- **The licenses didn't match.** Settled: GPL version 3, [ADR-005](../decisions/ADR-005-licenses.md).
- **A `mooeypoo/rtl.works` repo already exists** (2016, jQuery and PHP, GPL-3.0). We don't plan to reuse its code.
- **Third parties are loaded today:** Google Fonts, the Twitter embed, and YouTube players. The privacy rule means the first two go, and videos load only when someone presses play.
- **The GIFs in the bidi intro never stop.** WCAG requires a way to pause them, so they'll start still, with a play button. None are removed.
- **20 dependency pull requests are open** on the old stack. They become irrelevant at M2. Closing them is Moriel's call.
- **PR #4 ("experience" section, 2021) and issues #1 and #7** are worth folding in: the first into the home page, the others into M4.

## Outcome

All six decisions are approved. The design took three rounds: the first offered three directions, and the chosen one mixes two of them. Nothing was built or deployed in M0, apart from license changes and factual fixes in the old content.
