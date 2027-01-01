# M3: The concept registry

**Status:** built and passing its checks. Waiting for Moriel to review the wording. Started 2027-01-01.

**Goal:** about 15 things that go wrong, each written once and used everywhere: a page on rtl.wtf, a line in `llms.txt`, and data for the tools to come.

**Out of scope:** new demos (M4, M5), checks that find these problems (M6), samples in Arabic or Farsi.

Work merges into the `m3` branch. Merging `m3` into `main` publishes it.

## Acceptance criteria

- [x] Schema, a check that runs on GitHub, and JSON for other tools
- [x] 14 drafts, with every outside link opened
- [x] A page for each at `/c/<id>/`, and a list at [/c/](../../sites/rtl-wtf/src/pages/c/index.astro)
- [x] `llms.txt` made from the registry
- [x] Each home page demo links to its concept
- [x] No axe violations, everything works by keyboard, both directions
- [x] The mixed-text and movement samples do what their captions say, tested in each browser
- [ ] Moriel has reviewed the wording, and the Hebrew
- [ ] IDs made permanent
- [ ] Listened to with a screen reader

## For Moriel to check first

1. **Hebrew samples.** All of them are new: `bidi.html-dir-lang`, `bidi.isolate-user-content`, `bidi.neutral-characters`, `bidi.code-stays-ltr`, `layout.logical-properties`, `layout.text-align-start`, `layout.transforms-and-positioning`, `layout.direction-of-time`.
2. **Claims from general knowledge, without a source we could quote:**
   - `layout.do-not-mirror`: Arabic question marks face the other way while Hebrew ones don't.
   - `script.font-coverage`: Hebrew and Arabic can look smaller than English at the same size, and not every Arabic font has the Persian and Urdu letters.
   - `ai.agent-physical-css-default`: a lot of the code agents learn from says left and right. Your [What AI assumes](https://moriel.tech/projects/what-ai-assumes) page doesn't mention direction. If those two runs show it, real numbers would be stronger.
3. **The IDs.** They're permanent after the merge, so now is the time to rename one.

## From Moriel's slides, 2027-01-01

Moriel shared the slides of an older talk, and they changed three things:

- **Ranges.** The first draft called "14 - 1" broken. In Hebrew that's how a range is supposed to run; the trouble is that people see both orders. The page now says so, and the fix is a word instead of a dash.
- **Calendars and charts.** The slides show real ones going each way, in Hebrew and Arabic. `layout.charts-and-timelines` became `layout.direction-of-time`. Our samples are drawn from scratch, because most of the pictures belong to other people.
- **Photos.** The snack sign, the toy boxes and the mug are Moriel's own, and they're used with their OK. The parking signs aren't, so they're not here.
- **Icons.** Undo, redo, article and quotation mark icons flip. Clocks don't.

## Easier to find, 2027-01-01

Moriel found the list too hard to get to. Now it's in the main menu, has its own section on the home page with links to them, and is at the end of every page. Each concept links to "What is BiDi?". "Understand" in the menu is now called "Resources", which is what that page is.

## How readers move around, 2027-01-01

Moriel's read: people want to know what BiDi is, what can go wrong and how to fix it, and to see real examples.

| | Now | Why |
|---|---|---|
| Menu | What is BiDi? · What goes wrong · In the wild · About | One item for each thing people come for |
| Resources, history, talks, contact | In the footer | Useful to some, and mostly links to other pages |
| The list of problems | Cards that show each one broken, with a button to fix it | People recognize a problem when they see it. The titles used to be solutions |
| What goes wrong, and In the wild | Two pages, linked both ways | Only some problems have a story, so one page would bury the stories. Each story now names its problem, and each problem lists its stories |
| A problem's own page | See it, fix it, then why | The fix used to be far down |
| "a Moriel project" | "A @MorielTech project", in the footer, with more in About and the intro | Moriel's wording |

**The talks.** Moriel agreed to move them to moriel.tech. A pull request there adds the 2015 one and drops its two links to the talk pages here. Once it's live, the talk pages here redirect there. The linux.conf.au page also has text boxes and an animated picture, which need a place first (M4).

## Moriel's corrections, 2027-01-01

- **Known language first.** The drafts recommended `dir="auto"` too freely. If the language is known, set `lang` and `dir`. `dir="auto"` and `<bdi>` are for when it isn't, and both guess wrong when Hebrew text starts with an English word.
- **Control characters:** the page is gone for now. It told people to avoid something they sometimes need. See [topics for later](../later.md).
- **Icons:** the page now says that some flip, some don't, and some are a choice.
- **Icons, with examples:** eight icons drawn both ways, with what to do about each. Undo and redo get their own explanation, because each one flips into the other. The choices come from Moriel's slide "to flip or not to flip?".
- **Home page demo:** usernames and reviews replace the numbered words.
- **Fonts:** the example shows the same headline in two languages, with and without a Hebrew font.

## Learned while writing

- A Hebrew username that ends with a number looks the same with and without `<bdi>`. One that starts with a number doesn't.

Measured in Chromium and Firefox, 2027-01-01.

- After a Hebrew word, "1-14" keeps its order and "1 - 14" turns around. After an Arabic word, both turn around.
- An empty `dir="auto"` box counts as left-to-right, even on a right-to-left page, so its hint sits on the left.

## Outcome

To be written when it's published.
