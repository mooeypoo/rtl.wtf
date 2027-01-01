---
id: bidi.control-characters
title: Invisible characters can change the order of text
status: draft
tags: [security, unicode, code-review]
platforms: [any]
assumption: What I see on the screen is the order the computer reads it in.
card:
  problem: 'Something invisible is in your code'
  lang: en
  broken: '<p dir="ltr"><code>"name"</code></p>'
  fixed: '<p dir="ltr"><code>"\u202Ename"</code></p>'
affects:
  - who: People who review code
    impact: A line can look harmless and do something else, because hidden characters moved its pieces around on the screen.
  - who: People who write in right-to-left languages
    impact: When software deletes every invisible character to be safe, it also breaks text that needed them.
summary: Unicode has invisible characters that set text direction. They're useful where there's no HTML, and they can also make code look different from what it does. Use markup when you can, and scan your code for them.
questions:
  - What is Trojan Source?
  - Why does GitHub warn about bidirectional Unicode text?
  - Is it safe to strip U+200F from what people type?
detection:
  level: static
  human_questions:
    - If you remove invisible characters, do you know which ones, and who needed them?
fixes:
  - context: html
    before: '&#x202B;שלום!&#x202C;'
    after: <span dir="rtl">שלום!</span>
  - context: javascript
    before: "const title = `\u202A${name}\u202C`"
    after: 'const title = `\u2068${name}\u2069`'
    note: The first one has two invisible characters in it. Writing them as codes lets the next person see them.
agent_rule: In HTML, use dir and <bdi> instead of Unicode direction characters. In code, write those characters as visible escapes such as \u2068, never as the raw invisible character.
lint:
  - tool: eslint-plugin-security
    rule: detect-bidi-characters
    url: https://github.com/eslint-community/eslint-plugin-security
standards:
  - { title: "Unicode Bidirectional Algorithm: formatting characters", url: "https://www.unicode.org/reports/tr9/#Directional_Formatting_Characters" }
sources:
  - { title: "Trojan Source, by Nicholas Boucher and Ross Anderson", url: "https://trojansource.codes/" }
  - { title: "GitHub: Warning about bidirectional Unicode text", url: "https://github.blog/changelog/2021-10-31-warning-about-bidirectional-unicode-text/" }
  - { title: "W3C: Unicode controls or markup for bidi text", url: "https://www.w3.org/International/questions/qa-bidi-unicode-controls" }
related: [bidi.isolate-user-content, bidi.code-stays-ltr]
---

These characters exist for a good reason. A notification or a file name has no HTML, so there's no other way to say "this part goes from right to left".

In 2021, two researchers at the University of Cambridge showed the other side of it. They put direction characters inside comments and text in source code. The compiler follows the real order. The person reviewing it sees the pieces in another order, and can approve something they never saw. They called it Trojan Source, and it's tracked as CVE-2021-42574.

The characters aren't the villain. Surprise is. In your own code, write them so they can be seen. In what people type, don't remove them all: somebody may have put one there so that their sentence reads properly.
