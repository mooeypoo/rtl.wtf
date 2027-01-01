---
id: layout.mirror-icons
title: Flip the icons that point somewhere
status: draft
tags: [icons, css]
platforms: [web, ios, android, desktop]
assumption: An arrow to the left means "back" for everyone.
card:
  problem: '"Back" points forward'
  lang: he
  broken: '<p dir="rtl"><span class="back "><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H4M11 5l-7 7 7 7"/></svg> חזרה</span></p>'
  fixed: '<p dir="rtl"><span class="back turned"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H4M11 5l-7 7 7 7"/></svg> חזרה</span></p>'
affects:
  - who: People using an interface in a right-to-left language
    impact: The back button points forward and "next" points back, so they have to stop and think about every arrow.
summary: Icons that show movement along the page, such as back and next arrows, need to flip in right-to-left. Mark them, and flip only those.
questions:
  - Which icons should be mirrored in right-to-left?
  - How do I flip an arrow icon with CSS?
explorable: mirror-or-not
detection:
  level: partial
  human_questions:
    - Which of your icons mean back, next, or "opens from this side"?
    - Does anything slide in from the side its arrow points to?
fixes:
  - context: css
    after: |-
      [dir="rtl"] .icon-directional {
        transform: scaleX(-1);
      }
    note: Put the class only on icons that point along the page.
  - context: html
    before: '<a href="/next">Next →</a>'
    after: '<a href="/next">Next <svg class="icon-directional" aria-hidden="true">…</svg></a>'
    note: A typed arrow doesn't flip with the page.
agent_rule: Give icons that point along the reading direction (back, next, expand, send) a class that mirrors them under dir="rtl". Don't mirror all icons.
sources:
  - { title: "Firefox: RTL guidelines", url: "https://source.firefox.dev/docs/code-quality/coding-style/rtl_guidelines.html" }
  - { title: "Material Design: bidirectionality", url: "https://m2.material.io/design/usability/bidirectionality.html" }
related: [layout.do-not-mirror, layout.transforms-and-positioning]
---

"Back" isn't left. It's where you came from, and when you read from right to left, you came from the right.

Be careful, though: **not every icon should flip.** For some it's clear, and for others it depends on how the icon is drawn, or on what you decide.

Ask what the icon means, not what it looks like. If it's about moving through the page or through time, it flips: back and next, undo and redo, an arrow on a menu that opens to the side. It also flips if it's a small drawing of a page, such as an article with its picture on one side, because that page would flip too. So do quotation marks. If it's a picture of a thing, [it usually stays](/c/layout.do-not-mirror/).

Typed arrows such as → are characters, and the browser doesn't mirror them the way it does brackets. Use an icon you can flip.
