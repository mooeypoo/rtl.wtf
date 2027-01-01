---
id: layout.text-align-start
title: Align text to the start, not to the left
status: draft
tags: [css, text]
platforms: [web, email]
assumption: Left-aligned is what text looks like when nobody did anything to it.
card:
  problem: 'Every line starts somewhere else'
  lang: he
  broken: '<p dir="rtl" class="align-physical">העין צריכה לחפש בכל פעם איפה מתחילה השורה הבאה.</p>'
  fixed: '<p dir="rtl">העין צריכה לחפש בכל פעם איפה מתחילה השורה הבאה.</p>'
affects:
  - who: People reading in right-to-left languages
    impact: Every line starts at a different spot, so their eyes have to hunt for the beginning of the next one.
summary: text-align left forces text to the left in every language. Use start, which follows the direction of the text, or leave it out, because start is the default.
questions:
  - Why is my Arabic text ragged on the right side?
  - What's the difference between text-align start and left?
samples:
  - caption: text-align left
    works: false
    dir: rtl
    lang: he
    html: <p class="align-physical">כל שורה מתחילה במקום אחר, והעין צריכה לחפש בכל פעם מחדש איפה מתחילים לקרוא.</p>
  - caption: text-align start
    works: true
    dir: rtl
    lang: he
    html: <p>כל שורה מתחילה באותו מקום, והעין יודעת בדיוק לאן לחזור כדי להמשיך לקרוא.</p>
detection:
  level: static
fixes:
  - context: css
    before: |-
      .card { text-align: left; }
      .price { text-align: right; }
    after: |-
      .card { text-align: start; }
      .price { text-align: end; }
  - context: tailwind
    before: <p class="text-left">
    after: <p class="text-start">
agent_rule: Use text-align start and end, never left and right. Don't set text-align when start, the default, is what you want.
lint:
  - tool: stylelint-plugin-logical-css
    rule: logical-css/require-logical-keywords
    url: https://github.com/yuschick/stylelint-plugin-logical-css
standards:
  - { title: "CSS Text: text-align", url: "https://www.w3.org/TR/css-text-3/#text-align-property" }
sources:
  - { title: "MDN: text-align", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-align" }
related: [layout.logical-properties, bidi.html-dir-lang]
---

Reading has a rhythm. You get to the end of a line and jump back to where the next one starts, and that spot needs to be in the same place every time. Right-to-left text that's aligned to the left takes it away.

The sneaky part is that `text-align: left` often does nothing at all in English. It gets added to a reset or a card component, looks harmless for years, and then wins over the browser's own, correct behavior on the day someone adds Arabic.

Alignment and direction aren't the same thing. `text-align: right` on Hebrew text moves it to the correct side, and the punctuation is still wrong. [Set the direction](/c/bidi.html-dir-lang/) first.
