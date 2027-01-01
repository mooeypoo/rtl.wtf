---
id: bidi.html-dir-lang
title: Tell the page its direction and its language
status: draft
tags: [html, setup]
platforms: [web, email]
assumption: If a page is in Hebrew, the browser knows to start from the right.
card:
  problem: 'The whole page starts on the wrong side'
  lang: he
  broken: '<div dir="ltr"><p>ברוכים הבאים!</p><ul><li>קפה</li><li>תה</li></ul></div>'
  fixed: '<div dir="rtl"><p>ברוכים הבאים!</p><ul><li>קפה</li><li>תה</li></ul></div>'
affects:
  - who: People reading in Hebrew, Arabic, Persian or Urdu
    impact: Text, lists, tables and forms start from the wrong side, and periods land at the wrong end.
  - who: People who use a screen reader
    impact: Without the right language, the page may be read out with the wrong voice and pronunciation.
summary: Put dir="rtl" and the right lang on the <html> element. Browsers don't work out the direction from the language, and almost everything else on the page builds on it.
questions:
  - Why is my Hebrew page still aligned to the left?
  - Does lang="ar" make a page right-to-left?
  - Should I set direction in CSS or in HTML?
samples:
  - caption: lang="he", and no direction
    works: false
    dir: ltr
    lang: he
    html: <p>ברוכים הבאים!</p><ul><li>קפה</li><li>תה</li></ul>
  - caption: lang="he" dir="rtl"
    works: true
    dir: rtl
    lang: he
    html: <p>ברוכים הבאים!</p><ul><li>קפה</li><li>תה</li></ul>
detection:
  level: static
  human_questions:
    - When someone switches language, do both lang and dir change?
    - Do your emails set a direction too?
    - Is there text in another language on the page? Does it have its own lang and dir?
fixes:
  - context: html
    before: <html lang="he">
    after: <html lang="he" dir="rtl">
  - context: javascript
    after: |-
      const { direction } = new Intl.Locale(locale).getTextInfo()
      document.documentElement.lang = locale
      document.documentElement.dir = direction
    note: For sites with many languages. Browsers only all have getTextInfo() since 2026, so keep a fallback list for older ones.
agent_rule: Set both lang and dir on the <html> element, and change both when the language changes. Never set the page direction with CSS. Do the same for any element whose language is known and different from the page.
standards:
  - { title: "HTML: the dir attribute", url: "https://html.spec.whatwg.org/multipage/dom.html#the-dir-attribute" }
sources:
  - { title: "W3C: Structural markup and right-to-left text in HTML", url: "https://www.w3.org/International/questions/qa-html-dir" }
  - { title: "W3C: Declaring language in HTML", url: "https://www.w3.org/International/questions/qa-html-language-declarations" }
  - { title: "MDN: Intl.Locale.getTextInfo()", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getTextInfo" }
related: [bidi.dir-auto-on-inputs, layout.logical-properties]
---

`lang` and `dir` answer different questions. `lang` says which language the text is in. `dir` says which side it starts from. Setting one doesn't set the other, so a page marked as Hebrew with no `dir` is still laid out from the left.

Letters inside each word come out right either way, because Unicode takes care of that. That's what makes this easy to miss if you don't read the language: the words look fine, and everything around them is backwards.

The same goes for any part of the page in another language. If you know the language, you know the direction, so set both. Guessing with `dir="auto"` is for text you know nothing about.

Direction belongs in the HTML. It's part of what the text means, so it has to survive when the CSS doesn't load, or when the content ends up in an email or a feed.
