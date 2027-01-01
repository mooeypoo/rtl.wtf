# M3: The concept registry

**Status:** built and passing its checks. Waiting for Moriel to review the wording. Started 2027-01-01.

**Goal:** 15 things that go wrong, each written once and used everywhere: a page on rtl.wtf, a line in `llms.txt`, and data for the tools to come.

**Out of scope:** new demos (M4, M5), checks that find these problems (M6), samples in Arabic or Farsi.

Work merges into the `m3` branch. Merging `m3` into `main` publishes it.

## Acceptance criteria

- [x] Schema, a check that runs on GitHub, and JSON for other tools
- [x] 15 drafts, with every outside link opened
- [x] A page for each at `/c/<id>/`, and a list at [/c/](../../sites/rtl-wtf/src/pages/c/index.astro)
- [x] `llms.txt` made from the registry
- [x] Each home page demo links to its concept
- [x] No axe violations, everything works by keyboard, both directions
- [x] The mixed-text and movement samples do what their captions say, tested in each browser
- [ ] Moriel has reviewed the wording, and the Hebrew
- [ ] IDs made permanent
- [ ] Listened to with a screen reader

## For Moriel to check first

1. **Is "1 - 14" really broken in Hebrew?** In `bidi.neutral-characters`, the browser draws it as "14 - 1". Someone who reads the whole line from the right may still get "1 to 14", and find the isolated version the strange one. You'd know better than we do. If so, the example should be a score or a calculation instead.
2. **Hebrew samples.** All of them are new: `bidi.html-dir-lang`, `bidi.isolate-user-content`, `bidi.neutral-characters`, `bidi.code-stays-ltr`, `layout.logical-properties`, `layout.text-align-start`, `layout.transforms-and-positioning`.
3. **Claims from general knowledge, without a source we could quote:**
   - `layout.charts-and-timelines`: right-to-left readers are split on which way charts should go.
   - `layout.do-not-mirror`: play icons come from tape players, and Arabic question marks face the other way while Hebrew ones don't.
   - `script.font-coverage`: Hebrew and Arabic can look smaller than English at the same size, and not every Arabic font has the Persian and Urdu letters.
   - `ai.agent-physical-css-default`: a lot of the code agents learn from says left and right. Your [What AI assumes](https://moriel.tech/projects/what-ai-assumes) page doesn't mention direction. If those two runs show it, real numbers would be stronger.
4. **The IDs.** They're permanent after the merge, so now is the time to rename one.

## Learned while writing

Measured in Chromium and Firefox, 2027-01-01:

- After a Hebrew word, "1-14" keeps its order and "1 - 14" turns around. After an Arabic word, both turn around.
- An empty `dir="auto"` box counts as left-to-right, even on a right-to-left page, so its hint sits on the left.

## Outcome

To be written when it's published.
