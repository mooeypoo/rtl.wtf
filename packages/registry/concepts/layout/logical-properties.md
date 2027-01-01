---
id: layout.logical-properties
title: Say start and end, not left and right
status: draft
tags: [css, tailwind]
platforms: [web]
assumption: Left is where things begin.
card:
  problem: 'Borders and gaps stay on the left'
  lang: he
  broken: '<p dir="rtl" class="quote-physical">מי אמר שמתחילים משמאל?</p>'
  fixed: '<p dir="rtl" class="quote-logical">מי אמר שמתחילים משמאל?</p>'
affects:
  - who: People using the right-to-left version of a site
    impact: Margins, borders and icons stay on the side where they made sense in English, so text bumps into things and gaps open up where nothing starts.
  - who: The developers maintaining it
    impact: Every left and right needs a second rule that undoes it, and some always get forgotten.
summary: Use CSS logical properties, such as margin-inline-start instead of margin-left. They follow the direction of the page, so one set of styles works both ways.
questions:
  - Do I need a separate stylesheet for right-to-left?
  - What is the logical version of padding-left?
  - Which Tailwind classes work in right-to-left?
samples:
  - caption: border-left, on a right-to-left page
    works: false
    dir: rtl
    lang: he
    html: <p class="quote-physical">מי אמר שמתחילים משמאל?</p>
  - caption: border-inline-start, on the same page
    works: true
    dir: rtl
    lang: he
    html: <p class="quote-logical">מי אמר שמתחילים משמאל?</p>
detection:
  level: static
  human_questions:
    - Is anything on the left or right for a reason that has nothing to do with reading?
fixes:
  - context: css
    before: |-
      .quote {
        margin-left: 1rem;
        border-left: 4px solid;
      }
      .close { position: absolute; right: 0; }
    after: |-
      .quote {
        margin-inline-start: 1rem;
        border-inline-start: 4px solid;
      }
      .close { position: absolute; inset-inline-end: 0; }
  - context: tailwind
    before: <div class="ml-4 pr-2 text-left">
    after: <div class="ms-4 pe-2 text-start">
agent_rule: Use CSS logical properties (margin-inline-start, padding-inline-end, inset-inline-start, border-inline-start) instead of left and right. In Tailwind, use ms-, me-, ps- and pe- instead of ml-, mr-, pl- and pr-.
lint:
  - tool: stylelint-plugin-logical-css
    rule: logical-css/require-logical-properties
    url: https://github.com/yuschick/stylelint-plugin-logical-css
  - tool: eslint-plugin-better-tailwindcss
    rule: enforce-logical-properties
    url: https://github.com/schoero/eslint-plugin-better-tailwindcss
    note: Off unless you turn it on.
standards:
  - { title: "CSS Logical Properties and Values", url: "https://www.w3.org/TR/css-logical-1/" }
sources:
  - { title: "MDN: CSS logical properties and values", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values" }
  - { title: "RTL Styling 101, by Ahmad Shadeed", url: "https://rtlstyling.com/posts/rtl-styling/" }
related: [layout.text-align-start, layout.transforms-and-positioning, ai.agent-physical-css-default]
---

When someone writes `margin-left`, they rarely mean left. They mean "before the text". In English that happens to be the left. In Hebrew it's the right.

Logical properties let you write what you meant. `margin-inline-start` is the margin before the text, wherever the text starts, and the browser does the flipping. Flexbox and grid already work this way, so much of a modern layout turns around without any help.

Some things really are left or right, like a shadow from a light in the corner, or a map. Leave those alone.
