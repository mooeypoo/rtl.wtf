---
id: layout.do-not-mirror
title: Not every icon should flip
status: draft
tags: [icons, images, media]
platforms: [web, ios, android, desktop]
assumption: Supporting right-to-left means flipping everything, like a mirror.
card:
  problem: 'Icons flipped that should have stayed'
  lang: en
  broken: '<p dir="rtl" class="icons"><svg class="turned" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 6L20 5"/></svg><svg class="turned" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg></p>'
  fixed: '<p dir="rtl" class="icons"><svg class="" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 6L20 5"/></svg><svg class="" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg></p>'
affects:
  - who: People using an interface in a right-to-left language
    impact: Checkmarks, clocks and play buttons face the wrong way, so familiar icons look odd and take longer to recognize.
summary: Don't flip every icon. Some point along the page and should flip. Some show a thing that looks the same everywhere and shouldn't. And some depend on how they're drawn, or on what you decide. Go through them one by one.
questions:
  - Should the play button be mirrored in Arabic?
  - Which icons should stay the same in right-to-left?
  - Can I flip the whole page with scaleX(-1)?
samples:
  - caption: Seven icons on a left-to-right page, and on a right-to-left one
    dir: ltr
    lang: en
    html: |-
      <table class="which"><thead><tr><th scope="col">What to do</th><th scope="col">LTR</th><th scope="col">RTL</th></tr></thead><tbody>
      <tr><th scope="row">Browser window <span>Flip it</span></th><td><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 10h18M6 7.5h.01M9 7.5h.01"/></svg></td><td><svg class="turned" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 10h18M6 7.5h.01M9 7.5h.01"/></svg></td></tr>
      <tr><th scope="row">Article <span>Flip it</span></th><td><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18H5zM15 7.5h1.5M15 11h1.5M8 14.5h8.5M8 17.8h5"/><path class="solid" d="M8 7h4v4H8z"/></svg></td><td><svg class="turned" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18H5zM15 7.5h1.5M15 11h1.5M8 14.5h8.5M8 17.8h5"/><path class="solid" d="M8 7h4v4H8z"/></svg></td></tr>
      <tr><th scope="row">Quotation marks <span>Flip it</span></th><td><svg viewBox="0 0 24 24" aria-hidden="true"><path class="solid" d="M10 6c-4 1-6 4-6 8v4h6v-6H7c0-2 1-3 3-4zM20 6c-4 1-6 4-6 8v4h6v-6h-3c0-2 1-3 3-4z"/></svg></td><td><svg class="turned" viewBox="0 0 24 24" aria-hidden="true"><path class="solid" d="M10 6c-4 1-6 4-6 8v4h6v-6H7c0-2 1-3 3-4zM20 6c-4 1-6 4-6 8v4h6v-6h-3c0-2 1-3 3-4z"/></svg></td></tr>
      <tr><th scope="row">Undo <span>Flip it</span></th><td><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l-5 5 5 5M4 10h10a5 5 0 0 1 0 10h-3"/></svg></td><td><svg class="turned" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l-5 5 5 5M4 10h10a5 5 0 0 1 0 10h-3"/></svg></td></tr>
      <tr><th scope="row">History, as a clock <span>Leave it. It's a clock</span></th><td><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.3 8.5a8.5 8.5 0 1 1-.8 4M4 3.5v5h5M12 8v4.5l3 2"/></svg></td><td><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.3 8.5a8.5 8.5 0 1 1-.8 4M4 3.5v5h5M12 8v4.5l3 2"/></svg></td></tr>
      <tr><th scope="row">Checkmark <span>Leave it, unless you're left-handed</span></th><td><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 6L20 5"/></svg></td><td><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 6L20 5"/></svg></td></tr>
      <tr><th scope="row">Calendar <span>Probably leave it</span></th><td><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v16H4zM4 10h16M8 2.5v4M16 2.5v4"/><path class="solid" d="M13 14h4v4h-4z"/></svg></td><td><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v16H4zM4 10h16M8 2.5v4M16 2.5v4"/><path class="solid" d="M13 14h4v4h-4z"/></svg></td></tr>
      </tbody></table>
explorable: mirror-or-not
detection:
  level: human
  human_questions:
    - Do any of your icons have letters or numbers inside?
    - Did anyone go over the icons one by one, and decide?
    - Did someone who reads the language look at the result?
fixes:
  - context: css
    before: |-
      [dir="rtl"] img,
      [dir="rtl"] svg { transform: scaleX(-1); }
    after: '[dir="rtl"] .icon-directional { transform: scaleX(-1); }'
agent_rule: Don't mirror icons by default. Mirror only those that point along the reading direction. Never mirror clocks, checkmarks, media controls, logos, or icons with text or numbers. List the unclear ones and ask.
sources:
  - { title: "Firefox: RTL guidelines", url: "https://source.firefox.dev/docs/code-quality/coding-style/rtl_guidelines.html" }
  - { title: "Material Design: bidirectionality", url: "https://m2.material.io/design/usability/bidirectionality.html" }
related: [layout.mirror-icons, layout.direction-of-time]
---

People who read from right to left don't live in a mirror. Their clocks run clockwise like everybody else's, and their play button points to the right.

So be careful with "flip all the icons". There are three kinds:

- **These flip,** because they point along the page or show one: back and next, undo and redo, a browser window with its buttons in the corner, an article with a picture on one side, quotation marks.
- **These stay,** because they look the same everywhere: clocks, checkmarks, play and fast-forward, and anything with letters or numbers in it.
- **These depend.** A "history" icon that's a clock stays, and one that's an undo arrow flips. A question mark flips for Arabic, which has its own, and not for Hebrew, which uses the same one as English. A calendar probably stays, and a magnifying glass is a matter of choice. Even published guidelines don't agree on that one.

For the last kind there may be no right answer. Pick one on purpose, and use it everywhere. When you aren't sure, ask someone who reads the language.
