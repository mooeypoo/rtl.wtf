---
id: ai.chat-mixed-direction
title: Give chat answers the direction of their language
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
summary: If you know which language the answer is in, set its lang and dir, and keep code left-to-right. Only guess with dir="auto" when you don't know. It goes by the first letter, so a Hebrew answer that opens with an English word comes out backwards.
questions:
  - Why are Hebrew answers from my chatbot scrambled?
  - How do I show streaming text in right-to-left?
samples:
  - caption: dir="auto" on a Hebrew answer that starts with an English word
    works: false
    dir: rtl
    lang: he
    html: '<p dir="auto">React היא ספרייה לבניית ממשקים.</p>'
  - caption: The same answer with lang="he" dir="rtl"
    works: true
    dir: rtl
    lang: he
    html: '<p lang="he" dir="rtl">React היא ספרייה לבניית ממשקים.</p>'
explorable: chat
detection:
  level: partial
  human_questions:
    - Do you know the language of an answer before you show it? Do you use that?
    - Did you try an answer in Hebrew or Arabic that starts with an English word, and one that has code in it?
    - Does the text jump from side to side while it's being written?
fixes:
  - context: html
    before: '<div class="answer">…</div>'
    after: '<div class="answer" lang="he" dir="rtl">…</div>'
    note: When you know the language. You often do, from the person's settings or from what they asked for.
  - context: html
    after: '<div class="answer"><p dir="auto">…</p><ul dir="auto">…</ul></div>'
    note: When you don't. Each paragraph gets its own guess, so one wrong guess doesn't spoil the rest.
  - context: css
    after: |-
      .answer :is(code, pre) {
        direction: ltr;
        unicode-bidi: isolate;
      }
agent_rule: When rendering chat messages, set lang and dir from the language of the message if it's known. If it isn't, put dir="auto" on every block element, and expect it to be wrong for text that starts with a word in the other direction. Keep code dir="ltr".
sources:
  - { title: "MDN: the dir attribute", url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/dir" }
  - { title: "W3C: Inline markup and bidirectional text", url: "https://www.w3.org/International/articles/inline-bidi-markup/" }
related: [bidi.code-stays-ltr, bidi.dir-auto-on-inputs, bidi.isolate-user-content]
---

Chats are where languages mix the most. Someone asks in Hebrew, and the answer comes back in Hebrew with English names, commands and file paths all through it.

So use what you know. If the answer is in Hebrew, it's right-to-left, whatever its first word is.

`dir="auto"` is for when you don't know. It picks a direction from the first letter it finds, and doesn't look at the rest. A Hebrew paragraph that starts with "React" counts as English. `<bdi>` guesses the same way, and makes the same mistake.

While an answer is being written out, a guess can also change as soon as the first letter arrives, and the text jumps to the other side. Setting the direction up front takes care of that too.
