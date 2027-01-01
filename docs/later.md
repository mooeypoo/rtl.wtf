# Topics for later

Things to talk through with Moriel before the milestone that needs them. Nothing here is decided.

## rtl.works as a whole (before M6)

Brainstorm the site from scratch before designing it. The round 1 mockup and milestones M6 to M8 are only a starting sketch.

### "Just check my URL"

Moriel would rather people enter an address than paste CSS. **It's possible.** The brief had it as a later addition; the question is whether it should lead.

**How:** browsers don't let one site read another site's pages, so a small function on our server would fetch the page and its stylesheets, then run the same checks. No AI, so no AI cost.

| | Fetch the page's files | Open the page in a real browser on a server |
|---|---|---|
| Sees | The HTML and CSS as sent | The finished page, after its scripts run |
| Misses | Anything built by JavaScript, which is a lot of modern sites | Much less |
| Could also | | Flip the page and show before and after |
| Cost and upkeep | Low | Higher: slower, heavier, and probably a paid service |

Neither sees pages behind a login or on someone's own computer, so pasting stays useful as a second way in.

To decide:
- Is the simple version good enough to lead with, if it says plainly when a page is mostly JavaScript?
- Is the flipped before-and-after worth the cost? It may be the most convincing thing the site could show.
- One page at a time, or a whole site?
- Protection against abuse: rate limits, size limits, and refusing private addresses.
- Privacy wording. The address goes to our server, so "nothing leaves your browser" would be true only for pasting.

### Also open
- What someone should walk away with: a list, a file, a prompt for their AI agent?
- How calm is calm, next to a rtl.wtf that got more colorful?

## How people install the skill (before M9)

Moriel likes the idea of something installable, such as a plugin or package, rather than files to copy. To compare then: a Claude Code plugin, an npm package, and plain files for other assistants. Whichever we pick, credit goes in the author and license fields, [ADR-005](decisions/ADR-005-licenses.md).

## Demos for the home page and beyond (before M4)

Round 2 shows the first four. The home page should hold about four, with the rest under Understand.

| Demo | What it shows | Notes |
|---|---|---|
| **Isolation** | Words swap places until each is isolated | In round 2. Grows from today's demo |
| **Mirror or not?** | Back arrows flip; play buttons and clocks don't | In round 2. The easiest to enjoy without knowing any Hebrew |
| **Text box direction** | The final period jumps | In round 2 |
| **AI chat** | Hebrew and code scrambled in an answer | In round 2. The most current |
| **Number ranges** | "1 - 14" can read as "14 - 1" | Pairs with the amusement park ticket |
| **Select this sentence** | Dragging across mixed text splits the selection | Already in the bidi intro. Mouse-only, so it needs a keyboard version |
| **Add a tag to Hebrew text** | Typing HTML inside a right-to-left box | Already in the bidi intro, and very funny |
| **Invisible characters** | Two identical strings that aren't | Links to the Trojan Source story |
| **The animated BMP** | `fig.bmp` is really a GIF | From the 2016 talk. Issue #1 asks for it |
| **"Ask an AI for CSS"** | Typical answer next to one that flips | In the brief |
| **Half-flipped page** | A page where only some parts were mirrored | New idea. Shows what "we added dir=rtl" looks like |

To decide: which four go on the home page, and should they rotate?

## Emoji (no date)

Moriel asked to take a look at emoji. To find out:
- Emoji have no direction of their own, so they move with their neighbors, like punctuation. The playground has one to try.
- Some of them face a direction: a runner, a pointing hand, arrows, a speech bubble. Which should turn around on a right-to-left page, and can they?
- Emoji made of several parts are joined by invisible characters. What happens to them next to Hebrew, or when someone deletes one letter at a time?
- Do they look and land the same in every browser and on phones?
- Where does it go: a playground topic, a problem page, or a part of "Not every icon should flip"?

## Explaining control characters (no date)

A first draft told people to avoid Unicode's direction characters in HTML. Moriel: sometimes we do need them, so let's not tell people not to. The page was removed, to brainstorm first. The draft is in the history of pull request 45.

To work out:
- When are they the right tool? Plain text, such as notifications, page titles and file names, is one case.
- How do we show something invisible?
- Does the security story, Trojan Source, belong on the same page, or does it scare people away from using them?
- It affects the "Invisible characters" demo (M5) and the scanner (M11) too.

## The picture (before M1 ends)

The mockup keeps the cat in its natural colors. If it still doesn't feel right:
1. **Keep this cat, cut out** from its garden, so the page color shows behind it.
2. **Find another photo** with an open license.
3. **Generate or commission an illustration.** It could do what a photo can't, such as an animal drawn to work both ways round.

The brief says to keep the cat and its credit, so replacing it needs Moriel's clear yes.

## The flip (during M1)

- Moriel chose the bar for now. Whether it takes too much room on phones is worth checking once real pages exist.
- Landing on the same section after the jump to the other domain.
- Whether to remember someone's preferred side. That means storing something in their browser, and the two domains can't share it.
