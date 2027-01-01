# Design directions

## Round 3: RTL:WTF up front, and an article page (approved 2026-12-31)

Open [index.html](index.html) for the home page and [article.html](article.html) for an article, which uses real text from the bidi intro.

| Moriel's feedback on round 2 | In round 3 |
|---|---|
| Say RTL:WTF bigger, and say what the site is | The wordmark leads the page, followed by "This website is flipped, so you can see the web like right-to-left readers do." |
| The question mark joke needs explaining | It has its own section, with the same problem shown both ways: English on a right-to-left page, Hebrew on a left-to-right one |
| Use the bar | The bar is now the only flip control. The separate button in the opening is gone, because it said the same thing |
| Text in the boxes is too small | Bigger text everywhere. Details below |
| Articles must stay readable | One color band at the top, then a calm page: 21px text, short lines, generous spacing |
| The AI chat is fine | Unchanged |

**ltr.wtf opens differently:** "You're on the readable side. Flip it to see the web like right-to-left readers do." Under it are a flip button and "Or keep reading in LTR, and learn what RTL is like". Moriel approved the line and asked for both.

[fonts.html](fonts.html) shows Hebrew, Arabic and Farsi beside the brand fonts.

### Accessibility checks

Run on both pages, in both directions, at 1280, 375 and 320 pixels wide.

| Check | Result |
|---|---|
| axe-core, WCAG 2.2 A and AA | 0 violations, before and after using the demos |
| Lowest text contrast | 5.90 to 1 (4.5 is required) |
| Smallest text | 17px, for credits and the top strip |
| Keyboard | Everything can be reached, and the bar never covers the focused control |
| Narrow screens, and wider text spacing | No sideways scrolling |
| Screen readers | **Not tested yet.** Planned for M1 |

The Hebrew question in that section is Moriel's wording. The Hebrew, Arabic and Farsi on the fonts page are drafts.

---

## Round 2: A and B together

Open [round-2.html](round-2.html). It covers the rtl.wtf and ltr.wtf home page only.

Moriel's feedback on round 1, 2026-12-31, and what changed:

| Feedback | In round 2 |
|---|---|
| Mix A and B | B's gold page and "Where did that question mark go?", with A's hinge |
| The cat is too pink | Natural colors, in a pink frame. Another picture is still possible, see [topics for later](../../later.md) |
| Less two-tone | Gold, pink and blue fields on plum. In the wordmark, pink means right-to-left and blue means left-to-right, so the colors swap when the site flips |
| A braver button on ltr.wtf | "I'm brave. Show me RTL!" On rtl.wtf it stays "This breaks my brain. Flip it!" |
| A flip that's always there, on every page | Two versions to compare: a floating button and a fixed bar |
| No flip on rtl.works | Recorded. rtl.works isn't in this round |
| A quick "about" | A short section right after the opening |
| More demos than isolation | Four that work: isolation, mirror or not, text box direction, and an AI chat |

The flip link left the top strip, because the floating control does that job on every page. The copy is a draft. Moriel approved the AI chat. The other Hebrew comes from the current site.

**The flip:** Moriel chose the fixed bar, for its friendlier wording. It may be revisited.

Tested in both directions, on desktop and phone: axe finds no violations, nothing overflows, every demo works by keyboard, and flipping keeps the scroll position and focus. No screen reader test yet.

---

## Round 1: three directions

Open [round-1.html](round-1.html). The bar at the top switches direction, switches site, and flips the page.

All three use the Magenta night colors, moriel.tech's fonts, the same content and the same layout bones. They differ in the idea behind the identity. Copy and findings are samples.

| | A. Hinge (recommended) | B. Runaway punctuation | C. Direction runs |
|---|---|---|---|
| **Idea** | The colon is a hinge, and the page swings on it | Punctuation is what bidi breaks first, so it's the art | Color stands for text direction |
| **Wordmark** | `WTF` hangs loose; `WORKS` sits flush. `LTR:WTF` swaps which half is filled | One dot has dropped out of the colon; on `WORKS` both are back | Each half is an arrow pointing the way it reads |
| **rtl.wtf** | The cat on a magenta door that swings to the other side | A gold page where the browser really does move the question mark | The home page opens inside a live demo |
| **rtl.works** | The same hinge, closed, holding the tool | Gold dots show how sure each finding is | Quiet, with color kept for direction |
| **Strongest at** | Making the flip a physical thing, and telling the two sites apart | The joke. It lands in one second | Teaching. The brand is already the legend |
| **Weakest at** | The idea says "flip", not "text" | On ltr.wtf the question mark is in the right place, so the joke goes missing | Magenta is also the button and link color, so its meaning gets muddy. Quietest of the three |

**Recommendation at the time: A, and borrow C's colors inside the demos.** The flip is the product, and A is the only direction built on it. It works the same on both domains, and loose versus flush explains wtf versus works without words. The explorables need a color code for direction anyway, and inside a demo it can't be confused with a link.

Whichever is chosen, M1 redraws the wordmark properly as SVG, including the small icon that replaces today's Freepik one.

**Credits:** cat photo by [Guyon Morée](https://commons.wikimedia.org/wiki/File:Angry_tiger.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), cropped, and recolored in round 1. Ticket photo shared by Amir Aharoni, cropped from the copy on the current site. The Spock GIF is the one the bidi intro already uses. Fonts under the SIL Open Font License, included here.
