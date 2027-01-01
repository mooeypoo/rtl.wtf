# M4: The playground

**Status:** live since 2027-01-01 with Mixed text, Isolation, Signing up and Signs. Everything is built. Moriel still has Hebrew to check.

**Goal:** one place to play with mixed-direction text, one topic at a time, with ready-made Hebrew for people who can't type any.

**Out of scope:** the icon, chat and invisible-character demos (M5), examples in Arabic or Farsi until [someone can review them](../open-questions.md), saving or sharing what someone typed.

The first three tabs went through an `m4` branch. Since the playground is live, each change is now its own pull request into `main`, and merging it publishes it.

## What changed after Moriel's first look

- The isolation page joins the playground, so there's one place to play and not two.
- The playground has topics. The separate form and shop sign ideas became two of them.
- A new topic: signing up, with names that get refused and usernames that fall apart.
- Ready-made texts to add, next to free typing.
- Rules for handling what people type, [below](#what-people-type).

## The topics

They look like tabs, and each one is a page with its own address. So they can be linked to, the flip lands on the same topic, and they open without JavaScript.

| Topic | Address | What people do | Its problem page |
|---|---|---|---|
| **Mixed text** | `/play/` | Type, and compare the order they typed with the order on the screen | Punctuation and numbers |
| **Isolation** | `/play/isolation/` | Put several pieces in one sentence, and isolate each one | Isolate names and other user text |
| **Signing up** | `/play/sign-up/` | Fill in a name, an email address, a phone number and a website, and choose the direction of the boxes | Let text boxes follow the person typing |
| **Signs** | `/play/signs/` | Read a Hebrew shop sign, say when it's closed, then change the dash and the spaces | Punctuation and numbers |

There was going to be a Text boxes tab. Signing up covers it, so it's dropped (Moriel, 2027-01-01).

**Every demo belongs here** (Moriel, 2027-01-01), so the playground feels like one section. The home page has three that aren't tabs yet. Signing up covers the text box. "Mirror it, or not?" and the AI chat get their own tabs in M5. The home page keeps its small versions, and links to the tabs.

### Mixed text

```text
You typed        1 User 123    2 דנה    3 sent 5 files    4 !
On the screen    4 !    3 sent 5 files    2 דנה    1 User 123
```

The text is split into numbered pieces that change places. One sentence says what happened, such as "The ! moved to the other end".

### Isolation

Everything from [today's page](https://rtl.wtf/explained/tools/multistringisolation.html) moves here: three fields, the parentheses, `<bdi>` for each one, the result with and without tags, and the explanation. The old address redirects. New: the same numbered pieces, so it's clear what moved.

### Signing up

Moriel, 2027-01-01: the biggest problem in a sign-up is an email address or a phone number that isn't kept left to right. So the boxes come first, and the name second.

1. **The boxes.** A name, an email address, a phone number and a website, in plain English. They start with no direction, so on rtl.wtf they break, and a note says so. Buttons set all of them to `ltr` or `rtl`, or each to its recommended one. "Type it for me" fills them in letter by letter, because an email address only breaks while someone types it.
2. **The name.** The form wants English letters, two names and at least 6 characters. It refuses most of the names on the buttons. "Fix the form" lets any name in.
3. **The page.** The site adds its own text to the name, in a username, a welcome and a list of members. "Fix the page too" isolates the name and gives each sentence the direction of its language.

| Box on a right-to-left page | What people see | Recommended |
|---|---|---|
| `Dana C.` | `.Dana C` | `auto` |
| `dana@`, before the rest is typed | `@dana` | `ltr` |
| `+1 (555) 010-0199` | `010-0199 (555) 1+` | `ltr` |
| `https://example.com/dana/` | `/https://example.com/dana` | `ltr` |

`type="tel"` goes left to right on its own. `email` and `url` don't. Checked in all three browser engines, and a test keeps checking. Our boxes are plain text boxes, so they show the problem.

The page also warns about counting characters, and links to Moriel's [video about it](https://www.youtube.com/watch?v=FvicVgN8gUg).

There's no "mangled" or "not mangled" here (Moriel, 2027-01-01). A finished email address looks fine right to left, and is still hard to type.

It's pretend, and says so. It never asks for a password, and nothing is sent.

### Signs

1. A Hebrew sign says `סגור 23:00-06:00`, and people say when the shop is closed.
2. Then they see both ways to read it, with a bar for the day: 7 hours if they start the hours from the left, and 17 if they start from the right.
3. They change what's between the numbers, the spaces, the language and the numbers. There's also a toy for ages 6 to 36 months, where nobody gets it wrong.

| Typed after a Hebrew word | On the screen |
|---|---|
| `23:00-06:00`, short dash | 23:00 on the left |
| `23:00 - 06:00`, short dash with spaces | 23:00 on the right |
| `23:00–06:00`, long dash, with or without spaces | 23:00 on the right |
| `23:00 עד 06:00`, the word "to" | 23:00 on the right, and it can't be read backwards |

It's the same on both sites and in all three browser engines. The tool measures where the numbers are, and doesn't assume it. This is also the answer to [issue 7](https://github.com/mooeypoo/rtl.wtf/issues/7): numbers move in Hebrew text, and not in English text.

### Ready-made texts

Most readers can't type Hebrew. Every text box gets a row of buttons that add a text where the cursor is: a Hebrew name, a Hebrew sentence, a name with a number, an English word, a phone number, a price, an emoji. Each Hebrew one has its English meaning next to it. The box starts with an example, and "Start over" brings it back. The three texts from the linux.conf.au talk are among the examples.

## What people type

**Checked on the live site, 2027-01-01,** in Chromium and Firefox, in the isolation tool and the text box. Code typed into them showed up as plain text and didn't run. Nothing was sent, and nothing was saved. 20,000 letters didn't slow the page or stretch it.

It stays that way, with these rules:

| Rule | Why |
|---|---|
| Typed text is only ever shown as text, never as HTML | So code in it can't run. The pages also block scripts that aren't ours, as a second lock |
| It's never sent or saved. Only a flip puts it in the address, after the `#`, which browsers don't send to any server. The other site reads it and clears it right away | Moriel asked for the text to come along on a flip (2027-01-01), and two sites can't share storage |
| Text in an address only counts if the visitor came from our other site. A right click doesn't add it to the link | Nobody can make a link that shows their words on our site, and it doesn't end up in a copied link |
| No real forms. Pages aren't allowed to submit one anywhere | The sign-up can't send anything, even by mistake |
| Spell-check and autofill are off in these boxes | Some browsers send text away to check its spelling, and autofill would offer people's real details |
| 200 characters for each box | Measuring every letter of a very long text could freeze the page |
| Each result is isolated from the page around it, and hidden characters are counted and named | Pasted text can contain invisible characters that rearrange what's near them |
| Tests type hostile text into every box, and fail if anything runs, is sent or is saved | So a later change can't quietly break this |

**Our packages:** GitHub listed 9 warnings, all in `domutils` and `css-what`. They're used when we build and check the site, they only read our own files, and nothing from them is in the published pages. One has no fix yet, and the other's would mean going back to an older Astro. Checked again on 2027-01-01, after publishing: 8 warnings, from the same two packages, and still none in the published pages.

## Measured before planning

In Chromium and Firefox, 2027-01-01. The browser can tell us where it drew each letter, and both gave the same order for 25 short texts, with Hebrew, Arabic, vowel marks and emoji. So the playground shows what the browser really did, without a library that could disagree with it. Safari's engine gets the same test on GitHub.

## Acceptance criteria

- [ ] All four topics work on both sites, and on a phone
- [ ] The order shown is measured from the page, and tested in all three browser engines
- [ ] Every rule under "What people type" has a test
- [ ] Each topic can be enjoyed without typing anything
- [ ] Everything works by keyboard, and color is never the only clue
- [ ] Changes are announced to screen readers, without reading every keystroke
- [ ] With less motion turned on, pieces change places without moving across the screen
- [ ] The isolation page's text, tool and address all survive
- [ ] Each topic links to its problem page, and back
- [ ] No axe violations
- [ ] Moriel has checked the new Hebrew

## How it's built

- [`play/order.ts`](../../sites/rtl-wtf/src/play/order.ts) asks the browser where it drew each character, and splits the text into pieces. The other topics use it too. Safari sometimes reports an extra, empty box for a letter at the edge of a piece, so only the widest box counts.
- [`play/topics.ts`](../../sites/rtl-wtf/src/play/topics.ts) lists the tabs. A topic's problem page links to it on its own.
- "What's on the screen" sits right under the box, in the same size and on the same side as the text in it (Moriel, 2027-01-01). "The order you typed" is under that. **If the numbers line up, the text is fine. If they don't, it's mangled** (Moriel's rule). For that to be true in Hebrew too, this row starts from the right when most of the letters are Hebrew or Arabic. That's a guess about which language the sentence is in, and a short mixed text can fool it.
- The page ends with Moriel's advice: ask for small pieces, expect mixed languages, and look for the least sucky way.
- **Isolation counts as mangled** when any letter isn't where it would be with every piece in a `<bdi>`. The whole sentence comes first, with a line about where it's from, and then the pieces. It's shown as one string first, then with each piece in its tag, and each one has its HTML under it. It stays at the top of the screen while the pieces change, unless it's very long or the screen is very low. The real sentence is colored by piece, so a piece that gets torn apart shows up in two places.
- **"Not mangled" can still look weird** (Moriel, 2027-01-01). An English sentence that starts from the right has all its pieces in order, and reads backwards. The tool says so, and has a `dir` for the `<p>` of both versions. It can also put one `<bdi>` around the single string, to compare with a `<bdi>` for each piece.
- **Mangled is relative to the direction of the sentence**, so each version is compared with a correct one in the same direction.
- [`play/carry.ts`](../../sites/rtl-wtf/src/play/carry.ts) takes the text along on a flip. Analytics, if we ever add any, must not record the part after the `#`.
- Every tab ends with a note that this breaks on both sites, and that a site doesn't have to be flipped to break (Moriel, 2027-01-01).
- [`tests/browsers.spec.js`](../../tests/browsers.spec.js) checks where text lands, in all three browser engines. [`tests/playground.spec.js`](../../tests/playground.spec.js) checks that typed text stays safe.
- Emoji get their own look later, see [topics for later](../later.md).

**New Hebrew for Moriel to check:** `דנה כהן 4821 joined`, and the buttons שלום (hello), דנה (Dana, a name) and מה שלומך? (how are you?). In Isolation: במלאי (in stock). In Signing up: דָּנָה (Dana, with vowel marks). In Signs: לגילאי 6-36 חודשים (for ages 6-36 months).

## Order of work

1. ☑ The playground page with its tabs, the ready-made texts, the safety rules and **Mixed text**.
2. ☑ **Isolation**, and the redirect from the old page.
3. ☑ **Signing up**.
4. ☑ **Signs**, which covers [issue 7](https://github.com/mooeypoo/rtl.wtf/issues/7).
5. ☑ Links from the home page, "What is BiDi?" and Resources. The playground isn't in the top menu.

Each one is its own pull request, so they can be tried one at a time.

The animated BMP article was part of the first plan. It's done early, in [pull request 50](https://github.com/mooeypoo/rtl.wtf/pull/50), because the last talk page needed it.
