# M4: Things to play with, part 1

**Status:** planned, waiting for Moriel's OK. Nothing is built yet. Started 2027-01-01.

**Goal:** readers try the three most common surprises themselves, with their own text, and see why they happen.

**Out of scope:** the icon, chat and invisible-character demos (M5), samples in Arabic or Farsi, saving or sharing what someone typed.

Work merges into the `m4` branch. Merging `m4` into `main` publishes it.

## What we'd build

### 1. The playground: "Type something. See what the browser does with it"

A new page, `/play/`. Two rows show the same text: the order you typed it, and the order on the screen.

```text
Direction:  [ Left to right ]  [ Right to left ]  [ Auto ]

You typed        1 User 123    2 דנה    3 sent 5 files    4 !
On the screen    4 !    3 sent 5 files    2 דנה    1 User 123
```

- The text is split into numbered pieces, each with its own color and number. Each piece stays together, and the pieces change places.
- Examples to start from: a username, a review, a phone number, a price, and the three text boxes from the linux.conf.au talk.
- A button on each piece isolates it, so people can watch the rest fall into place.
- One sentence says what happened, such as "The ! moved to the other end". Screen readers hear it too.

### 2. A form that gets it wrong

On [Let text boxes follow the person typing](https://rtl.wtf/c/bidi.dir-auto-on-inputs/), in place of the single text box there now. A short form with a name, an email, a phone number and a comment, and a switch between "every box follows the page" and "every box gets what it needs". Nothing can be sent.

The phone number is the surprise: in a right-to-left box, `+1 (555) 010-0199` shows up as `010-0199 (555) 1+`.

### 3. "When is it closed?"

On [Punctuation and numbers follow their neighbors](https://rtl.wtf/c/bidi.neutral-characters/). A shop sign in Hebrew with its hours. The reader says when it's closed, then sees that the same sign can mean two things. After that they can change the dash, the spaces or the word and watch the order change. It also works for ages, prices and sums. This covers [issue 7](https://github.com/mooeypoo/rtl.wtf/issues/7).

### 4. The animated BMP, as its own article

`/explained/animated-bmp.html`, which [issue 1](https://github.com/mooeypoo/rtl.wtf/issues/1) asks for: how `pmb.gif` shows up as `fig.bmp`, with the dancing cat and the script from the talk. It tells the story, and doesn't say when to use control characters, because [that's still to be talked through](../later.md).

After this, the text boxes, the picture and the script all have a new home, and the last talk page could redirect to moriel.tech.

## Tested before planning

In Chromium and Firefox, 2027-01-01. The browser can tell us where it drew each letter, and both gave the same order for 17 short texts, with Hebrew, Arabic, vowel marks and emoji. So the playground shows what the browser really did. It doesn't need a library, and it can't disagree with the page. Safari's engine gets the same test on GitHub.

## Acceptance criteria

- [ ] The playground, the form and the sign work on both sites, and on a phone
- [ ] The order shown is measured from the page, and tested in all three browser engines
- [ ] Everything works by keyboard, and color is never the only clue
- [ ] Changes are announced to screen readers, without reading every keystroke
- [ ] With less motion turned on, pieces change places without moving across the screen
- [ ] What people type stays in their browser, and the page says so
- [ ] Each one links to its problem page, and back
- [ ] No axe violations
- [ ] Moriel has checked the new Hebrew

## Order of work

1. The playground. The other two reuse its way of reading the order.
2. The sign, then the form.
3. The animated BMP article.
4. Links from the home page, "What is BiDi?" and Resources.

Each one is its own pull request into `m4`, so they can be tried one at a time.
