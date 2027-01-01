---
id: script.font-coverage
title: Check that your font really has the letters
status: draft
tags: [fonts, css]
platforms: [web, ios, android, desktop, print]
assumption: If the text shows up, the font is working.
card:
  problem: 'The font has no Hebrew in it'
  lang: en
  broken: '<p class="headline" lang="en" dir="ltr">Summer sale</p><p class="headline no-hebrew" lang="he" dir="rtl">מבצע קיץ</p>'
  fixed: '<p class="headline" lang="en" dir="ltr">Summer sale</p><p class="headline" lang="he" dir="rtl">מבצע קיץ</p>'
affects:
  - who: People reading in Persian or Urdu
    impact: Some letters come from another font, in the middle of a word, because the font was only made with Arabic in mind.
  - who: People reading in Hebrew or Arabic
    impact: The whole site is in its own font, except for their language, which gets whatever the computer had.
summary: When a font doesn't have a letter, the browser quietly borrows it from another one. Choose fonts for every script you show, and check Persian and Urdu as well as Arabic.
questions:
  - Why does my Hebrew text look different from the rest of the site?
  - Why do a few letters in Persian look wrong?
  - Is it OK to use letter-spacing with Arabic?
samples:
  - caption: The design's font has no Hebrew letters. The browser quietly uses another font for them, and the same headline looks like it's from a different site
    works: false
    dir: ltr
    lang: en
    html: '<p class="headline" lang="en" dir="ltr">Summer sale</p><p class="headline no-hebrew" lang="he" dir="rtl">מבצע קיץ</p>'
  - caption: A Hebrew font that someone picked to go with the English one
    works: true
    dir: ltr
    lang: en
    html: '<p class="headline" lang="en" dir="ltr">Summer sale</p><p class="headline" lang="he" dir="rtl">מבצע קיץ</p>'
detection:
  level: partial
  human_questions:
    - Did someone who reads the language look at it, in bold and in small sizes too?
    - Is the text large enough? Hebrew and Arabic can look smaller than English at the same size.
fixes:
  - context: css
    before: 'body { font-family: "My Brand Font", sans-serif; }'
    after: 'body { font-family: "My Brand Font", "Noto Sans Hebrew", "Noto Sans Arabic", sans-serif; }'
    note: The browser goes down the list letter by letter, so each script gets a font you picked.
  - context: css
    after: ':lang(ar), :lang(fa), :lang(ur) { letter-spacing: normal; }'
    note: Arabic letters connect to each other. Spacing them out pulls the words apart.
agent_rule: Name a font for every script the product shows, and don't apply letter-spacing to Arabic, Persian or Urdu text.
sources:
  - { title: "W3C: Arabic and Persian layout requirements", url: "https://www.w3.org/TR/alreq/" }
  - { title: "W3C: Hebrew layout requirements", url: "https://www.w3.org/International/hlreq/" }
  - { title: "MDN: letter-spacing", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/letter-spacing" }
related: [bidi.html-dir-lang, layout.text-align-start]
---

Browsers would rather show you something than nothing. When your font is missing a letter, they look for another font that has it, and they don't tell anyone. To someone who can't read the text, it looks finished.

"Supports Arabic" isn't the whole answer either. Persian and Urdu use the Arabic script with extra letters, and not every Arabic font has them. Then a single letter in a word comes from somewhere else, and the join next to it breaks.

Watch the styling too. Arabic letters connect, so letter-spacing cracks words open. Hebrew and Arabic don't have capital letters, so `text-transform: uppercase` does nothing, and a design that uses capitals for its headings needs another way to make them stand out.
