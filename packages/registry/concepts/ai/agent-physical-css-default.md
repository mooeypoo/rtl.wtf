---
id: ai.agent-physical-css-default
title: Tell your coding agent about direction
status: draft
tags: [coding-agents, css, setup]
platforms: [any]
assumption: If right-to-left mattered here, my coding agent would have said something.
card:
  problem: 'Your coding agent picks left'
  lang: en
  broken: '<p dir="ltr"><code>margin-left: 1rem</code></p>'
  fixed: '<p dir="ltr"><code>margin-inline-start: 1rem</code></p>'
affects:
  - who: People who will use the product in a right-to-left language
    impact: The work is put off without anyone deciding to, and they get the version that was patched later.
  - who: The developers who add right-to-left later
    impact: They go back through every left and right in the code, by hand.
summary: A coding agent builds what you ask for. If nobody mentions direction, don't count on it to bring it up. A few lines in your project's instructions fix that before the first component exists.
questions:
  - Why does my AI assistant keep writing margin-left?
  - What should I put in AGENTS.md about right-to-left?
detection:
  level: partial
  human_questions:
    - Do your project's instructions for AI agents mention direction?
    - Does anything check it, apart from the agent itself?
fixes:
  - context: AGENTS.md
    after: |-
      ## Direction

      This product has to work in right-to-left languages too.

      - Use logical CSS: margin-inline-start, not margin-left.
      - Use text-align start and end, not left and right.
      - Wrap names and other text that people typed in <bdi>.
      - When the language of a text is known, set its lang and dir.
      - When it isn't, use dir="auto", also on inputs that take free text.
      - Look at every new screen with dir="rtl" before you call it done.
agent_rule: Treat right-to-left support as a requirement of every interface you build, also when nobody mentions it.
lint:
  - tool: stylelint-plugin-logical-css
    rule: logical-css/require-logical-properties
    url: https://github.com/yuschick/stylelint-plugin-logical-css
    note: Instructions can be forgotten halfway through a task. A linter can't.
sources:
  - { title: "moriel.tech: What AI assumes", url: "https://moriel.tech/projects/what-ai-assumes" }
related: [layout.logical-properties, bidi.isolate-user-content, ai.chat-mixed-direction]
---

Agents learn from the code that's out there, and a lot of it says left and right. If you ask for "a card with an icon", you've said nothing about direction, so you may well get `margin-left` back, and it will look perfect on your screen.

It's the same guess people have always made, only faster. Before, one developer forgot. Now the same omission can land in fifty components in an afternoon.

The good news is that it goes both ways. Agents read your project's rules, and direction is easy to write rules for. Put them where the agent always reads them, and back them up with a linter.
