---
id: bidi.neutral-characters
title: Punctuation and numbers follow their neighbors
status: draft
tags: [punctuation, numbers]
platforms: [any]
assumption: Periods, dashes and numbers stay where I typed them.
affects:
  - who: People reading in right-to-left languages
    impact: A period or an exclamation mark opens the sentence instead of closing it.
  - who: Anyone relying on a range, a score or a date in mixed text
    impact: '"1 - 14" can show up as "14 - 1", with nothing to hint that it was turned around.'
summary: Spaces, punctuation and most symbols have no direction of their own. They take it from the text around them, so the same characters can land in a different order. Give ranges and scores their own direction.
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
  - caption: Ages 1 to 14, typed as "1 - 14"
    works: false
    dir: rtl
    lang: he
    html: <p>לגילאי 1 - 14</p>
  - caption: The same range, isolated
    works: true
    dir: rtl
    lang: he
    html: <p>לגילאי <bdi dir="ltr">1 - 14</bdi></p>
detection:
  level: partial
  human_questions:
    - Do you show ranges, scores, dates or calculations inside sentences?
    - Would "1 to 14" in words be clearer?
fixes:
  - context: html
    before: <p>לגילאי 1 - 14</p>
    after: <p>לגילאי <bdi dir="ltr">1 - 14</bdi></p>
agent_rule: Wrap number ranges, scores and formulas inside right-to-left text in <bdi dir="ltr">. Never fix a misplaced period by typing it at the other end of the text.
standards:
  - { title: "Unicode Bidirectional Algorithm: character types", url: "https://www.unicode.org/reports/tr9/#Bidirectional_Character_Types" }
sources:
  - { title: "W3C: Inline markup and bidirectional text", url: "https://www.w3.org/International/articles/inline-bidi-markup/" }
related: [bidi.isolate-user-content, bidi.code-stays-ltr]
---

Letters know which way they go. A period doesn't. Neither does a space, a dash or a bracket. The browser looks at what's on both sides of them, and when that doesn't settle it, at the direction of the whole paragraph. That's why the last period in a sentence goes wrong so often: there's nothing after it.

Numbers are somewhere in between. The digits of one number always read from left to right, but two numbers with spaces between them line up in the direction of the text around them.

So spaces matter. After a Hebrew word, "1-14" stays together as one piece, and "1 - 14" turns around. After an Arabic word, both turn around. If the order matters, isolate it.

There's [a printed ticket for children aged 1 to 41](/wild/children-1-to-41/) to show for it. The whole story is in [the intro to the bidirectional algorithm](/explained/bidiintro.html).
