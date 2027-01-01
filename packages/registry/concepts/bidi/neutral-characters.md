---
id: bidi.neutral-characters
title: Punctuation and numbers follow their neighbors
status: draft
tags: [punctuation, numbers]
platforms: [any]
assumption: Periods, dashes and numbers stay where I typed them.
card:
  problem: 'Punctuation lands at the wrong end'
  lang: he
  broken: '<p dir="ltr">איזה יופי!</p>'
  fixed: '<p dir="rtl">איזה יופי!</p>'
affects:
  - who: People reading in right-to-left languages
    impact: A period or an exclamation mark opens the sentence instead of closing it.
  - who: Anyone reading opening hours, ages or prices in Hebrew
    impact: A range can come out in either order, so "closed 06:00-23:00" might mean all day or only at night.
summary: Spaces, punctuation and most symbols have no direction of their own. They take it from the text around them, so the same characters can land in a different order. Write ranges out in words, and isolate calculations.
questions:
  - Why is the period on the wrong side?
  - Why did my number range turn around?
  - Why do numbers with spaces between them change order in Hebrew?
samples:
  - caption: Hebrew on a left-to-right page. The "!" should be at the other end
    works: false
    dir: ltr
    lang: he
    html: <p>שלום לכולם!</p>
  - caption: Hebrew with its own direction
    works: true
    dir: rtl
    lang: he
    html: <p>שלום לכולם!</p>
  - caption: A calculation. In Hebrew, math still goes from left to right
    works: false
    dir: rtl
    lang: he
    html: <p>5 - 3 = 2</p>
  - caption: The same calculation, isolated
    works: true
    dir: rtl
    lang: he
    html: <p><bdi dir="ltr">5 - 3 = 2</bdi></p>
  - caption: 'Closed from 06:00 to 23:00, typed twice: with spaces around the dash, and without. Which one is it?'
    works: false
    dir: rtl
    lang: he
    html: <p>סגור 06:00 - 23:00</p><p>סגור 06:00-23:00</p>
  - caption: '"To" in a word. Now there''s only one way to read it'
    works: true
    dir: rtl
    lang: he
    html: <p>סגור 06:00 עד 23:00</p>
photos:
  - src: /concepts/snack-hours.jpg
    alt: 'A snack bar sign in Hebrew. The night deal says "between the hours 22:00-05:00", and the morning deal says "between the hours 06:00-10:00".'
    caption: Night and morning snacks, with the hours from left to right. Read from the right, like the rest of the sign, the night deal starts at 5 in the morning.
    credit: Moriel Schottlender
  - src: /concepts/toy-ages.jpg
    alt: Two toy boxes next to each other on a shelf. The one on the left says 6-36M, and the one on the right says 36-6 in Hebrew.
    caption: Two toys for the same ages, 6 to 36 months. The left box was printed abroad, and the right one in Israel.
    credit: Moriel Schottlender
detection:
  level: partial
  human_questions:
    - Where do you show hours, ages, prices or other ranges with a dash?
    - If someone read the range backwards, would it still make sense? Those are the ones to fix first.
fixes:
  - context: html
    before: <p>סגור 06:00-23:00</p>
    after: <p>סגור 06:00 עד 23:00</p>
    note: A word can't be read backwards.
  - context: html
    before: <p>5 - 3 = 2</p>
    after: <p><bdi dir="ltr">5 - 3 = 2</bdi></p>
agent_rule: In right-to-left text, write ranges with a word such as "to" instead of a dash, and wrap calculations in <bdi dir="ltr">. Never fix a misplaced period by typing it at the other end of the text.
standards:
  - { title: "Unicode Bidirectional Algorithm: character types", url: "https://www.unicode.org/reports/tr9/#Bidirectional_Character_Types" }
sources:
  - { title: "W3C: Inline markup and bidirectional text", url: "https://www.w3.org/International/articles/inline-bidi-markup/" }
related: [bidi.isolate-user-content, bidi.code-stays-ltr]
---

Letters know which way they go. A period doesn't. Neither does a space, a dash or a bracket. The browser looks at what's on both sides of them, and when that doesn't settle it, at the direction of the whole paragraph. That's why the last period in a sentence goes wrong so often: there's nothing after it.

Numbers are somewhere in between. The digits of one number always read from left to right, but two numbers with spaces between them line up in the direction of the text around them.

Ranges are where this hurts. In Hebrew, a range is supposed to run from right to left, like the rest of the sentence. With spaces around the dash, it does. Without them, the browser keeps it together as one piece, from left to right. So people see both, and can't know which one they're looking at. When both orders make sense, like opening hours or a parking sign, they have to guess. Write "to" instead.

Arabic adds its own twist: after an Arabic word, the range turns around even without spaces.
