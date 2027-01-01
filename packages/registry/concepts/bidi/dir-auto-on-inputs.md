---
id: bidi.dir-auto-on-inputs
title: Let text boxes follow the person typing
status: draft
tags: [forms, user-content, html]
platforms: [web]
assumption: People type in the same language as my website.
card:
  problem: 'The text box goes the wrong way'
  lang: he
  broken: '<p class="box" dir="ltr">מה שלומך?</p>'
  fixed: '<p class="box" dir="rtl">מה שלומך?</p>'
affects:
  - who: People writing Hebrew, Arabic, Persian or Urdu on an English site
    impact: Their words start from the wrong side and the punctuation jumps as they type, so it's hard to check what they wrote.
  - who: People writing English on a right-to-left site
    impact: The same thing, the other way around.
summary: Add dir="auto" to text boxes that take free text. The box then follows the first letter someone types. Keep email addresses, web addresses and codes left-to-right.
questions:
  - Why does the period jump to the start when someone types in Hebrew?
  - What does dir="auto" do on an input?
  - How do I save the direction someone typed in?
explorable: text-box
detection:
  level: static
  human_questions:
    - After someone saves, does the page also show their text in its own direction?
    - On a right-to-left page, where does the hint in an empty box sit?
fixes:
  - context: html
    before: <textarea name="comment"></textarea>
    after: <textarea name="comment" dir="auto"></textarea>
  - context: html
    after: <textarea name="comment" dir="auto" dirname="comment-dir"></textarea>
    note: dirname also sends the direction with the form, so you can save it next to the text.
  - context: css
    after: |-
      [dir="rtl"] :is(input, textarea)[dir="auto"]:placeholder-shown {
        direction: rtl;
      }
    note: An empty dir="auto" box counts as left-to-right, even on a right-to-left page. This keeps the hint on the right until someone types.
agent_rule: Add dir="auto" to inputs and textareas that take free text in an unknown language. If the language is known, set lang and dir instead. Use dir="ltr" for email addresses, URLs and codes.
standards:
  - { title: "HTML: the dir attribute", url: "https://html.spec.whatwg.org/multipage/dom.html#the-dir-attribute" }
sources:
  - { title: "MDN: the dir attribute", url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/dir" }
  - { title: "MDN: the dirname attribute", url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/dirname" }
related: [bidi.isolate-user-content, bidi.html-dir-lang, bidi.neutral-characters]
---

A text box takes its direction from the page around it. That's a guess about the person typing, and plenty of people write in more than one language every day.

With `dir="auto"`, the browser looks for the first letter that has a direction and goes with that. In a `<textarea>` it decides again for every paragraph, so someone can write one in Hebrew and the next in English.

It's still a guess. A Hebrew sentence that opens with an English brand name counts as English. So if you know which language someone is writing in, such as in a translation tool, set `lang` and `dir` and don't guess. For a box where anything can happen, `auto` is a much better guess than the page's own direction.
