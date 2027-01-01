---
id: layout.transforms-and-positioning
title: Movement doesn't flip by itself
status: draft
tags: [css, animation, javascript]
platforms: [web]
assumption: If I use logical properties everywhere, my whole page will flip.
card:
  problem: 'The switch jumps out of its track'
  lang: he
  broken: '<p dir="rtl">התראות <span class="switch"><span class="knob-physical"></span></span></p>'
  fixed: '<p dir="rtl">התראות <span class="switch"><span class="knob-logical"></span></span></p>'
affects:
  - who: People using the right-to-left version of a site
    impact: Panels slide in from the wrong side, switches jump out of their tracks, and carousels refuse to move.
summary: CSS transforms, gradients, shadows and background positions always count from the left, in every direction. So does JavaScript scrolling. Flip those yourself.
questions:
  - Why does my drawer slide in from the wrong side in right-to-left?
  - Why is scrollLeft negative?
  - Is there a logical version of translateX?
samples:
  - caption: The knob moves with translateX(100%)
    works: false
    dir: rtl
    lang: he
    html: <p>התראות <span class="switch"><span class="knob-physical"></span></span></p>
  - caption: The same move, flipped for right-to-left
    works: true
    dir: rtl
    lang: he
    html: <p>התראות <span class="switch"><span class="knob-logical"></span></span></p>
detection:
  level: partial
  human_questions:
    - Did anyone try the menus, carousels and sliders in right-to-left, and not only look at a screenshot?
fixes:
  - context: css
    before: '.switch.on .knob { transform: translateX(100%); }'
    after: |-
      :root { --flow: 1; }
      [dir="rtl"] { --flow: -1; }
      .switch.on .knob {
        transform: translateX(calc(100% * var(--flow)));
      }
  - context: javascript
    before: 'list.scrollBy({ left: 300 })'
    after: |-
      const { direction } = getComputedStyle(list)
      const flow = direction === 'rtl' ? -1 : 1
      list.scrollBy({ left: 300 * flow })
    note: In a right-to-left list, scrollLeft is 0 at the start and goes down from there.
agent_rule: Multiply translateX values, and horizontal scroll distances in JavaScript, by -1 when the direction is rtl. Transforms, gradients and background positions have no logical versions.
sources:
  - { title: "MDN: Element.scrollLeft", url: "https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollLeft" }
  - { title: "RTL Styling 101, by Ahmad Shadeed", url: "https://rtlstyling.com/posts/rtl-styling/" }
  - { title: "Firefox: RTL guidelines", url: "https://source.firefox.dev/docs/code-quality/coding-style/rtl_guidelines.html" }
related: [layout.logical-properties, layout.mirror-icons]
---

Logical properties cover margins, padding, borders and positions. They don't cover everything. `translateX(20px)` moves to the right, always, because a transform works on the drawing and doesn't know there's any text in it.

That makes for odd, half-flipped bugs: the drawer sits on the correct side because its position is logical, and then it slides across the whole screen to get there.

One variable takes care of most of it. Set it to 1, set it to -1 under `dir="rtl"`, and multiply.

Check the things that move by using them. A screenshot won't show it.
