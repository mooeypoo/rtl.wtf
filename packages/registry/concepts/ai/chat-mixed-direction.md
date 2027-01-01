---
id: ai.chat-mixed-direction
title: Chat answers need a direction for each paragraph
status: draft
tags: [chat, ai-chat, user-content, code]
platforms: [web, ios, android, desktop]
assumption: An answer is in one language, and it's the language of the app.
card:
  problem: 'The chatbot scrambles its answer'
  lang: he
  broken: '<p dir="ltr">כדי להתקין, הריצו <code class="bare">npm install</code> ואז פתחו את <code class="bare">index.html</code>.</p>'
  fixed: '<p dir="rtl">כדי להתקין, הריצו <code dir="ltr">npm install</code> ואז פתחו את <code dir="ltr">index.html</code>.</p>'
affects:
  - who: People who chat with an AI assistant in Hebrew, Arabic, Persian or Urdu
    impact: Sentences come out scrambled around every English word and piece of code, and that's in most answers about tech.
summary: In a chat, give every paragraph, list and heading its own dir="auto", and keep code left-to-right. One direction for the whole conversation is wrong as soon as languages mix.
questions:
  - Why are Hebrew answers from my chatbot scrambled?
  - How do I show streaming text in right-to-left?
explorable: chat
detection:
  level: partial
  human_questions:
    - Did you try a question in Hebrew or Arabic that has code in its answer?
    - Does the text jump from side to side while it's being written?
fixes:
  - context: html
    before: '<div class="answer"><p>…</p><ul>…</ul></div>'
    after: '<div class="answer"><p dir="auto">…</p><ul dir="auto">…</ul></div>'
  - context: css
    after: |-
      .answer :is(code, pre) {
        direction: ltr;
        unicode-bidi: isolate;
      }
agent_rule: When rendering chat messages or Markdown, put dir="auto" on every block element instead of one direction on the whole message, and keep code blocks dir="ltr".
sources:
  - { title: "MDN: the dir attribute", url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/dir" }
  - { title: "W3C: Inline markup and bidirectional text", url: "https://www.w3.org/International/articles/inline-bidi-markup/" }
related: [bidi.code-stays-ltr, bidi.dir-auto-on-inputs, bidi.isolate-user-content]
---

Chats are where languages mix the most. Someone asks in Hebrew, and the answer comes back in Hebrew with English names, commands and file paths all through it.

`dir="auto"` picks a direction from the first letter it finds. Per paragraph, that's right most of the time. For the whole message, one English word at the top turns everything after it around.

Two things still go wrong. A Hebrew paragraph that starts with `npm` counts as English. And while an answer is being written out, its direction can change as soon as the first letter arrives. If you know the language of the conversation, start from that and let `auto` correct it.
