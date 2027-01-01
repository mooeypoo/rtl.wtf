# ADR-004: Typography

**Status:** accepted by Moriel, 2026-12-31. Hebrew, Arabic and Farsi tested the same day

## Context

The brief suggests Space Grotesk, Inter and JetBrains Mono as the fonts used across the brand. moriel.tech actually ships **Anybody** for headings and **Familjen Grotesk** for text. The other three appear only in its early mockups.

## Decision

| Use | Font | Why |
|---|---|---|
| Headings, wordmarks | Anybody | Same as moriel.tech. Its width range suits a loud rtl.wtf and a calmer rtl.works |
| Text | Familjen Grotesk | Same as moriel.tech |
| Code | JetBrains Mono | From the brief; moriel.tech has no code font. Used for code only, not for labels |
| Hebrew in demos | Noto Sans Hebrew | Neither brand font has Hebrew |
| Arabic and Farsi in demos | Noto Sans Arabic | Neither brand font has these letters |

All are open-licensed and served from our own site. The Noto fonts load only on pages that contain that script.

## Hebrew, Arabic and Farsi: what we tested

See the [sample page](../design/m0-directions/fonts.html).

| | Anybody, Familjen Grotesk | Noto Sans Hebrew | Noto Sans Arabic |
|---|---|---|---|
| Hebrew letters, vowel points, ₪ | none | all | – |
| Arabic letters, vowel marks, ٠–٩ | none | – | all |
| Farsi letters (پ چ ژ گ ک ی) and ۰–۹ | none | – | all |
| Urdu letters (ٹ ڈ ڑ ں ے) | none | – | all |
| Arabic comma and question mark | none | – | all |
| Arrows (← →) | none | none | none |

- In Chrome, every sample used the chosen fonts and never fell back to a system font. Letters join correctly, including Farsi words that need a zero-width non-joiner (می‌نویسم).
- Both Noto fonts come in narrow and heavy versions, so headlines keep the look of Anybody.
- At the same size, all three scripts sit well beside the English. No size correction is needed.
- **Headlines in these scripts need a line height of about 1.2.** The tight English setting would make marks above and below the letters collide.
- **Arrows are drawn as icons**, since no font here has them. Icons are also easier to mirror.
- **Size:** Hebrew is 17 KB. The full Arabic font is 280 KB. Keeping only what Arabic, Farsi and Urdu need brings it to 81 KB. Quranic signs and rarer languages, such as Sindhi, fall back to a system font.
- Urdu is often set in a different style, Nastaliq. That matters only if we add Urdu samples.

Still to do in M1: repeat this in Firefox and Safari. The Arabic and Farsi sentences need a native reader.

## Consequences

- The family matches moriel.tech on sight, which is the goal behind the brief's suggestion.
- If Moriel wants the brief's three fonts after all, it's a change to one tokens file in M1.
