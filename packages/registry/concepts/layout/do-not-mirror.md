---
id: layout.do-not-mirror
title: Leave clocks, logos and play buttons alone
status: draft
tags: [icons, images, media]
platforms: [web, ios, android, desktop]
assumption: Supporting right-to-left means flipping everything, like a mirror.
card:
  problem: 'The logo is in mirror writing'
  lang: en
  broken: '<p dir="rtl"><span class="brand turned">Acme</span></p>'
  fixed: '<p dir="rtl"><span class="brand">Acme</span></p>'
affects:
  - who: People using an interface in a right-to-left language
    impact: Clocks run backwards, and logos and numbers turn into mirror writing.
  - who: Companies whose logo got flipped
    impact: It isn't their logo anymore.
summary: Don't mirror things that look the same in every language. That includes logos, clocks, checkmarks, photos, play buttons, and anything with letters or numbers in it.
questions:
  - Should the play button be mirrored in Arabic?
  - Can I flip the whole page with scaleX(-1)?
explorable: mirror-or-not
detection:
  level: human
  human_questions:
    - Do any of your icons have letters or numbers inside?
    - Did anyone look at the flipped page, icon by icon?
fixes:
  - context: css
    before: |-
      [dir="rtl"] img,
      [dir="rtl"] svg { transform: scaleX(-1); }
    after: '[dir="rtl"] .icon-directional { transform: scaleX(-1); }'
agent_rule: Never mirror logos, photos, clocks, checkmarks, media playback controls, or icons that contain text or numbers.
sources:
  - { title: "Firefox: RTL guidelines", url: "https://source.firefox.dev/docs/code-quality/coding-style/rtl_guidelines.html" }
  - { title: "Material Design: bidirectionality", url: "https://m2.material.io/design/usability/bidirectionality.html" }
related: [layout.mirror-icons, layout.direction-of-time]
---

People who read from right to left don't live in a mirror. Their clocks run clockwise like everybody else's, and their play button points to the right.

Play and fast-forward come from tape players, where they showed the way the tape moved. They aren't about reading, so they stay. Firefox's guidelines say the same for checkmarks, product logos, and icons with text or numbers in them.

Question marks are a fun one. Arabic has its own, which faces the other way. Hebrew uses the same one as English. So a "help" icon can flip for one right-to-left language and not for another, and direction alone won't tell you.

Some go either way depending on how they're drawn. A "history" icon that's a clock stays, and one that's an undo arrow flips.

When you aren't sure, ask someone who reads the language.
