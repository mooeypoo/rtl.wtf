---
id: layout.direction-of-time
title: Decide which way time runs
status: draft
tags: [charts, calendars, progress, design]
platforms: [web, ios, android, desktop, print]
assumption: Time goes from left to right.
card:
  problem: 'The last step comes first'
  lang: he
  broken: '<div dir="rtl"><p dir="ltr"><span class="steps"><i>1</i><i>2</i><i>3</i></span></p></div>'
  fixed: '<p dir="rtl"><span class="steps"><i>1</i><i>2</i><i>3</i></span></p>'
affects:
  - who: People who read from right to left
    impact: A "before and after" reads as "after and before", and steps seem to start from the last one.
summary: Steps, timelines and progress bars follow the reading direction, so they start from the right in right-to-left. Calendars and charts come both ways. Decide on purpose, be consistent, and label both ends.
questions:
  - Should a chart be mirrored in Arabic or Hebrew?
  - Does a Hebrew calendar start on the right?
  - Which way does a progress bar fill in right-to-left?
samples:
  - caption: A Hebrew calendar, with Sunday on the right
    dir: rtl
    lang: he
    html: '<table><thead><tr><th scope="col">א</th><th scope="col">ב</th><th scope="col">ג</th><th scope="col">ד</th><th scope="col">ה</th><th scope="col">ו</th><th scope="col">ש</th></tr></thead><tbody><tr><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td></tr><tr><td>10</td><td>11</td><td>12</td><td>13</td><td>14</td><td>15</td><td>16</td></tr><tr><td>17</td><td>18</td><td>19</td><td>20</td><td>21</td><td>22</td><td>23</td></tr></tbody></table>'
  - caption: Also a Hebrew calendar, with Sunday on the left
    dir: ltr
    lang: he
    html: '<table><thead><tr><th scope="col">א</th><th scope="col">ב</th><th scope="col">ג</th><th scope="col">ד</th><th scope="col">ה</th><th scope="col">ו</th><th scope="col">ש</th></tr></thead><tbody><tr><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td></tr><tr><td>10</td><td>11</td><td>12</td><td>13</td><td>14</td><td>15</td><td>16</td></tr><tr><td>17</td><td>18</td><td>19</td><td>20</td><td>21</td><td>22</td><td>23</td></tr></tbody></table>'
  - caption: January to April, from the right
    dir: rtl
    lang: he
    html: '<svg viewBox="0 0 330 132" role="img" aria-label="A bar chart that goes up every month. January is on the right."><path d="M328 10V130H0"/><rect x="266.5" y="100" width="45" height="30"/><rect x="184" y="75" width="45" height="55"/><rect x="101.5" y="50" width="45" height="80"/><rect x="19" y="20" width="45" height="110"/></svg><div class="months"><span>ינואר</span><span>פברואר</span><span>מרץ</span><span>אפריל</span></div>'
  - caption: January to April, from the left
    dir: ltr
    lang: he
    html: '<svg viewBox="0 0 330 132" role="img" aria-label="A bar chart that goes up every month. January is on the left."><path d="M2 10V130H330"/><rect x="19" y="100" width="45" height="30"/><rect x="101.5" y="75" width="45" height="55"/><rect x="184" y="50" width="45" height="80"/><rect x="266.5" y="20" width="45" height="110"/></svg><div class="months"><span>ינואר</span><span>פברואר</span><span>מרץ</span><span>אפריל</span></div>'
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
agent_rule: Make progress bars, steppers and timelines follow the page direction. For calendars and charts, don't assume either way. Ask, be consistent, and label the axes.
sources:
  - { title: "Firefox: RTL guidelines", url: "https://source.firefox.dev/docs/code-quality/coding-style/rtl_guidelines.html" }
  - { title: "Boris Gorelik: The direction of the horizontal axis (in Hebrew)", url: "https://gorelik.net/2019/05/21/%D7%9B%D7%95%D7%95%D7%9F-%D7%94%D7%A6%D7%99%D7%A8-%D7%94%D7%90%D7%A4%D7%A7%D7%99-%D7%91%D7%9E%D7%A1%D7%9E%D7%9B%D7%99%D7%9D-%D7%94%D7%A0%D7%9B%D7%AA%D7%91%D7%99%D7%9D-%D7%9E%D7%99%D7%9E%D7%99%D7%9F/" }
related: [layout.do-not-mirror, layout.transforms-and-positioning]
---

We draw time the way we read. If you grew up with English, the past is on the left, and it feels like a fact about the world. It's a habit.

Anything that's a sequence follows the reader: steps in a checkout, a progress bar, a timeline, a row of before and after pictures. Firefox's guidelines put it as a rule: anything that relates to time moves from right to left.

Calendars and charts are harder, because real ones go both ways. You can find Hebrew calendars with Sunday on the right and with Sunday on the left, and Arabic ones too. Charts are the same. One Hebrew chart runs its months from the right, and another from the left. Most of the schoolbook graphs we found, in Hebrew and in Arabic, start on the left, the same as in English.

So there's no single correct answer, and plenty of readers aren't sure themselves. Look at what your readers already use, pick one way, and stick to it on the whole site. A label on each end helps whichever way you go.

The progress bar in a video player is the exception that trips everyone up. It belongs to the play button, so [it stays as it is](/c/layout.do-not-mirror/).
