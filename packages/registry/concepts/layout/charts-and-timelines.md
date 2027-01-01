---
id: layout.charts-and-timelines
title: Decide which way time runs
status: draft
tags: [charts, progress, design]
platforms: [web, ios, android, desktop, print]
assumption: Time goes from left to right.
affects:
  - who: People who read from right to left
    impact: A "before and after" reads as "after and before", and steps seem to start from the last one.
summary: Steps, timelines and progress bars follow the reading direction, so they start from the right in right-to-left. Charts depend on your readers. Decide on purpose, and label both ends.
questions:
  - Should a chart be mirrored in Arabic or Hebrew?
  - Which way does a progress bar fill in right-to-left?
detection:
  level: human
  human_questions:
    - Which of your pictures have a "first" and a "last"?
    - Do your before-and-after images say which is which?
    - Did you ask people who read the language how they expect your charts to go?
fixes:
  - context: css
    before: |-
      .progress { position: relative; }
      .progress .done { position: absolute; left: 0; width: 60%; }
    after: |-
      .progress { position: relative; }
      .progress .done { position: absolute; inset-inline-start: 0; inline-size: 60%; }
agent_rule: Make progress bars, steppers and timelines follow the page direction. For charts, don't assume either way. Ask, and label the axes.
sources:
  - { title: "Firefox: RTL guidelines", url: "https://source.firefox.dev/docs/code-quality/coding-style/rtl_guidelines.html" }
related: [layout.do-not-mirror, layout.transforms-and-positioning]
---

We draw time the way we read. If you grew up with English, the past is on the left, and it feels like a fact about the world. It's a habit.

Anything that's a sequence follows the reader: steps in a checkout, a progress bar, a timeline, a row of before and after pictures. Firefox's guidelines put it as a rule: anything that relates to time moves from right to left.

Charts are harder. Some right-to-left readers are used to charts that start from the right, and others to charts that start from the left. There's no answer that's right for all of them, so ask your own readers. A label on each end helps whichever way you go.

The progress bar in a video player is the exception that trips everyone up. It belongs to the play button, so [it stays as it is](/c/layout.do-not-mirror/).
