# Brand

**Status:** colors are fixed. Type and the overall look are approved (round 3). The wordmark is `packages/ui/Wordmark.astro`; icons and share images come from `npm run brand`.

## Colors: Magenta night

Names and values match `assets/css/base.css` in moriel.tech. The brief suggests `--on-primary` and `--on-secondary` for text on fills; moriel.tech has one token for both, `--on-fill`, and we use that.

Contrast ratios, measured 2026-12-31. Text needs 4.5; control borders and focus rings need 3.

| | `--bg` | `--bg-2` | `--card` | `--card-2` | `--deep` | `--tint-1` | `--tint-2` | `--tint-3` |
|---|---|---|---|---|---|---|---|---|
| *value* | `#1c0a20` | `#2a0f31` | `#2e1336` | `#22102a` | `#170818` | `#3d1746` | `#341440` | `#43194d` |
| `--ink` `#fbf2fb` | 17.24 | 15.85 | 15.20 | 16.33 | 17.70 | 13.62 | 14.54 | 12.93 |
| `--soft` `#ecd9ef` | 14.13 | 12.99 | 12.46 | 13.39 | 14.51 | 11.17 | 11.92 | 10.60 |
| `--mute` `#cdb1d2` | 9.71 | 8.93 | 8.57 | 9.20 | 9.97 | 7.67 | 8.19 | 7.28 |
| `--primary` `#ff5fa8` | 6.69 | 6.15 | 5.90 | 6.34 | 6.87 | 5.29 | 5.65 | **5.02** |
| `--secondary` `#ffc83d` | 12.20 | 11.21 | 10.76 | 11.55 | 12.52 | 9.64 | 10.29 | 9.15 |
| `--accent` `#7fd8ff` | 11.82 | 10.87 | 10.43 | 11.20 | 12.14 | 9.34 | 9.98 | 8.87 |
| `--line-strong` `#9466a0` | 4.19 | 3.85 | 3.70 | 3.97 | 4.30 | 3.31 | 3.54 | **3.14** |
| `--line` `#52265c` | 1.61 | 1.48 | 1.42 | 1.52 | 1.65 | 1.27 | 1.36 | 1.21 |

`#111` on a fill: magenta 6.70, gold 12.21, blue 11.84.

- **The brief gives 3.31 as the lowest `--line-strong` ratio. It's 3.14, on `--tint-3`.** It passes, with little room, so don't lighten `--tint-3`.
- `--line` is decoration. It can never be the only edge of a control.
- Never put light text on magenta (2.58) or gold (1.41).
- Gold focus rings vanish on gold fills. Use `#111` there.
- Don't fade text below 0.8 opacity.
- No light theme in this plan. Any new color is measured and added to this table.

- Only `#111` text goes on gold, pink or blue. Links there are `#111` too, and always underlined.

## Type

- Article text is about 21px, at 62 characters a line or fewer. Text in demos is at least 19px. Nothing is smaller than 17px.

Chosen in [ADR-004](decisions/ADR-004-typography.md).

## Direction

- The wordmark is always isolated and left to right. Its letters never flip.
- Site copy isn't isolated, so English punctuation lands on the "wrong" side on rtl.wtf. That's the experience, not a bug.
- Every rtl.wtf and ltr.wtf page has a flip bar fixed to the bottom of the screen. It must never cover the focused control. It opens the same page on the other domain, and should land on the same section.
- rtl.works has no flip control (Moriel, 2026-12-31). This replaces "flip this UI" in the brief.
- Interface arrows are icons, not characters. They point along the reading direction, so they flip. Code stays left to right.

## Voice

| Site | Sounds like | One-liner |
|---|---|---|
| rtl.wtf, ltr.wtf | Playful, first person, a bit WTF | Feel why right-to-left breaks, and understand it. |
| rtl.works | Calm, precise, no scores and no badges | Tools to find and fix RTL and bidi problems: in your site, your code and your AI agent. |
