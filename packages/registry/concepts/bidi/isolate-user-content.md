---
id: bidi.isolate-user-content
title: Isolate names, titles and anything else people typed
status: draft
tags: [user-content, html]
platforms: [web, email, terminal]
assumption: I can drop someone's name into my sentence, and the sentence will stay as I wrote it.
card:
  problem: 'A name scrambles the sentence'
  lang: en
  broken: '<p dir="ltr"><span lang="he">קפה תמר</span> - 3 reviews</p>'
  fixed: '<p dir="ltr"><bdi lang="he">קפה תמר</bdi> - 3 reviews</p>'
affects:
  - who: People whose names or posts are in Hebrew, Arabic, Persian or Urdu
    impact: Their name pulls in the punctuation and numbers next to it, so the line with their name is the one that looks broken.
  - who: Everyone else reading that page
    impact: The numbers can end up next to the wrong thing, and nothing says so.
summary: Wrap text you didn't write in <bdi> when it goes inside your own sentence. That means anything people type, such as usernames, titles and comments. Otherwise its direction leaks out, and moves the numbers and punctuation around it.
questions:
  - Why is the username in my notification scrambled?
  - Why did the number jump to the other side of the name?
  - Should I use bdi or dir="auto"?
samples:
  - caption: A place name, dropped into the sentence. The "3" jumps to the other side
    works: false
    dir: ltr
    lang: en
    html: <p>Blue Door - 3 reviews</p><p><span lang="he">קפה תמר</span> - 3 reviews</p>
  - caption: The name in a <bdi>
    works: true
    dir: ltr
    lang: en
    html: <p><bdi>Blue Door</bdi> - 3 reviews</p><p><bdi lang="he">קפה תמר</bdi> - 3 reviews</p>
  - caption: A username that starts with a number. In Hebrew the start is on the right, but the number is on the left
    works: false
    dir: ltr
    lang: en
    html: <p>User <b lang="he">123 דנה</b> sent you a message</p>
  - caption: The username in a <bdi>
    works: true
    dir: ltr
    lang: en
    html: <p>User <b><bdi lang="he">123 דנה</bdi></b> sent you a message</p>
detection:
  level: partial
  human_questions:
    - Where do you show names, titles or messages inside a sentence?
    - Have you tried it with a Hebrew or Arabic name? Try one that starts with a number, and one that ends with an exclamation mark.
fixes:
  - context: html
    before: <p>User {{ username }} sent you a message</p>
    after: <p>User <bdi>{{ username }}</bdi> sent you a message</p>
  - context: html
    before: <p>{{ name }} - {{ count }} reviews</p>
    after: <p><bdi>{{ name }}</bdi> - {{ count }} reviews</p>
  - context: html
    after: <p><bdi lang="he" dir="rtl">{{ name }}</bdi> - {{ count }} reviews</p>
    note: If you know which language the text is in, set it. Then nobody has to guess.
  - context: plain text
    after: '`\u2068${name}\u2069 - ${count} reviews`'
    note: For notifications, page titles and other places with no HTML. These two invisible characters do what <bdi> does.
agent_rule: Wrap any text that a person typed, or that could be in another language, in <bdi> when it goes inside a sentence. If its language is known, set lang and dir on the <bdi> too. Where there's no HTML, put it between U+2068 and U+2069.
standards:
  - { title: "HTML: the bdi element", url: "https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-bdi-element" }
  - { title: "Unicode Bidirectional Algorithm", url: "https://www.unicode.org/reports/tr9/" }
sources:
  - { title: "W3C: Inline markup and bidirectional text", url: "https://www.w3.org/International/articles/inline-bidi-markup/" }
related: [bidi.neutral-characters, bidi.dir-auto-on-inputs]
---

Most sites have sentences with a gap in them: "User ___ sent you a message". You write the sentence, and somebody else's text fills the gap. You can't know which language it will be in.

Nothing is wrong with the name, or with your sentence. The trouble is what sits between them. Spaces, dashes and numbers have no strong direction of their own, so they take it from their neighbors. Put a Hebrew name next to them, and they join the Hebrew.

`<bdi>` draws a line around the name. Inside, the text goes whichever way it needs to. Outside, the browser treats it as one neutral object, so it can't pull anything along.

If you know the language of the text, say so: `<bdi lang="he" dir="rtl">`. If you don't, `<bdi>` guesses from the first letter, and so does `dir="auto"`. That's right for most names. It goes wrong for a Hebrew title that starts with an English word, because the whole title is then laid out as English. Even then, the mistake stays inside, and the rest of your sentence is safe.
