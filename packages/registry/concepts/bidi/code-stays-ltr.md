---
id: bidi.code-stays-ltr
title: Keep code, paths and phone numbers left to right
status: draft
tags: [code, numbers, html, css]
platforms: [web, email]
assumption: On a right-to-left page, everything should go right to left.
card:
  problem: 'A phone number changes its order'
  lang: he
  broken: '<p dir="rtl">טלפון: +1 555 010 0199</p>'
  fixed: '<p dir="rtl">טלפון: <bdi dir="ltr">+1 555 010 0199</bdi></p>'
affects:
  - who: Developers who read documentation in Hebrew, Arabic, Persian or Urdu
    impact: The dashes in a command move to its other end, and someone copies it down wrong.
  - who: Anyone calling a number from a right-to-left page
    impact: The groups of digits change order, so they read out a different number.
summary: Code, file paths, web addresses and phone numbers read left to right in every language. On a right-to-left page they need dir="ltr" and isolation, or their pieces change places.
questions:
  - Why does my phone number show up backwards in Hebrew?
  - How do I show code on a right-to-left page?
samples:
  - caption: A phone number and a command on a Hebrew page
    works: false
    dir: rtl
    lang: he
    html: '<p>טלפון: +1 555 010 0199</p><p>הריצו את <code class="bare">--help</code></p>'
  - caption: The same, with their own direction
    works: true
    dir: rtl
    lang: he
    html: '<p>טלפון: <bdi dir="ltr">+1 555 010 0199</bdi></p><p>הריצו את <code dir="ltr">--help</code></p>'
detection:
  level: partial
  human_questions:
    - Where do you show phone numbers, order numbers or file paths?
fixes:
  - context: css
    after: |-
      code, pre, kbd, samp {
        direction: ltr;
        unicode-bidi: isolate;
      }
  - context: html
    before: '<p>טלפון: +1 555 010 0199</p>'
    after: '<p>טלפון: <bdi dir="ltr">+1 555 010 0199</bdi></p>'
agent_rule: Keep code, file paths, URLs, email addresses and phone numbers left to right with dir="ltr", also on right-to-left pages.
standards:
  - { title: "HTML: the dir attribute", url: "https://html.spec.whatwg.org/multipage/dom.html#the-dir-attribute" }
sources:
  - { title: "Firefox: RTL guidelines", url: "https://source.firefox.dev/docs/code-quality/coding-style/rtl_guidelines.html" }
related: [bidi.neutral-characters, bidi.isolate-user-content, ai.chat-mixed-direction]
---

The letters in a command already go the right way. It's the plus signs, dashes, slashes and spaces that wander off. They have no direction of their own, so at the edges of a command they follow the Hebrew around it, and `--help` loses its dashes to the other end.

A phone number has no letters at all to hold it together. Every group of digits stays intact, and the groups line up from the right.

Comments inside code are the exception. If they're in Hebrew or Arabic, they're still text that somebody has to read.
