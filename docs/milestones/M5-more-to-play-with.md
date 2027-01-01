# M5: More to play with

**Status:** stopped on 2027-01-01, with Icons and AI chat live. Moriel: keep the other steps as something to consider in the future. Steps 3 to 5 have no date, and nobody is working on them.

**Goal:** every demo on the home page has its full version in the playground, and people can send in things they found in the wild.

**Out of scope:** emoji ([later](../later.md)), Arabic and Farsi examples until [someone can review them](../open-questions.md), anything that calls an AI.

## Order of work

| | Step | Where | Waits for |
|---|---|---|---|
| 1 | ☑ **Icons.** Flip the icons of a pretend app, one by one or all at once | `/play/icons/` | |
| 2 | ☑ **AI chat.** A pretend chat that writes its answer letter by letter. People choose its `dir`: none, `auto` on the whole answer, `auto` on each paragraph, or from the known language | `/play/chat/` | |
| 3 | **"Ask an AI for CSS".** Two stylesheets for the same card, one with left and right and one without. Flip the card and compare | On the problem page about coding agents, and not a tab | |
| 4 | **In the wild, with submissions.** One format for every example, and a way to send one in | `/inthewild/` | Question 11 |
| 5 | **Invisible characters** | Not decided | The [brainstorm about control characters](../later.md#explaining-control-characters-no-date) |

The brief has all five. The order is ours: first what the home page already promises, and last what needs a decision.

## Room for the tabs

Four tabs filled the row on a phone. Now phones get two rows of three, so six fit without hiding any behind a sideways scroll. AI chat is the sixth. After that the row is full, and a new topic has to replace one or live somewhere else.

## Icons

A pretend app on a right-to-left page, with 13 icons and lines instead of text, so nobody has to read Hebrew. It looks the same on both sites.

- "None", "All" and "Recommended" set all of them. The first two are the two usual mistakes.
- Tapping an icon flips it, and the note says what that does and what we'd do.
- Three icons depend on something, and the note never calls either choice wrong: help, calendar and search.
- Undo and redo trade places as well as flip, so they're in a toolbar where that shows.

| Flip | Leave | It depends |
|---|---|---|
| Back, next, undo, redo, article, quote | Play, history (a clock), done, text size | Help (flips for Arabic, not for Hebrew), calendar, search |

All of it comes from Moriel's talk and the two problem pages, [mirror-icons](../../packages/registry/concepts/layout/mirror-icons.md) and [do-not-mirror](../../packages/registry/concepts/layout/do-not-mirror.md). If one changes, change the other.

The note that it breaks on both sites isn't here, because it's about mixed text.

## AI chat

People pick one of four answers or write their own, and choose which `dir` it gets.

| The answer gets | A Hebrew answer that starts with "React" |
|---|---|
| No `dir` | Follows the page: fine on rtl.wtf, wrong on ltr.wtf |
| `dir="auto"` on the whole answer | Left to right, on both sites |
| `dir="auto"` on each paragraph | That paragraph is wrong, and the next one can be right |
| `dir` from the known language | Right to left, on both sites |

- It starts with `auto` and the "React" answer, because that one is wrong on both sites.
- The note says which letter the browser went by, and which way the text went. It only says an answer is wrong when it's one of ours, because we don't know what language someone typed in.
- The buttons and notes name the real attributes, because this tab is for people who write the HTML (Moriel, 2027-01-01).
- `dir="ltr"` on `<code>` is a separate choice. Without it, the first dot of `./index.html` moves to its other end.
- The answer writes itself after three dots. With `auto` and a Hebrew answer, the dots are on the left and the text jumps to the right. Checked in all three browser engines, on both sites. With less motion turned on, the answer appears all at once.
- It's pretend, and the page says so. The rules about [what people type](M4-explorables.md#what-people-type) apply, and the same test checks them.

**New Hebrew for Moriel to check:** `מה זה React?` (what is React?). The install answer now says `./index.html` and not `index.html`.

## Acceptance criteria

- [ ] The home page's icon and chat demos link to their full versions
- [ ] Nothing calls an AI, and a pretend answer says that it's pretend
- [ ] Each tab links to its problem pages, and back
- [ ] Everything works by keyboard and on a phone, and axe finds no violations
- [ ] With less motion turned on, nothing slides, turns or types itself
- [ ] Choices come along on a flip
- [ ] Moriel has checked any new Hebrew
