# Roadmap

**Paused (Moriel, 2027-01-01).** rtl.wtf is live, with a playground of six tabs. Everything marked "maybe later" is an idea to consider, with no date.

Status is one of: maybe later, active, blocked, done. Phases follow the brief; the milestones inside them are ours.

| ID | Phase | Goal | What Moriel can click through at the end | Status |
|---|---|---|---|---|
| [M0](milestones/M0-plan.md) | 1. Plan | Docs, decisions, roadmap, design directions | The mockup | done, 2026-12-31 |
| [M1](milestones/M1-foundation.md) | 2–3. rtl.wtf | Foundation: workspace, Astro, tokens, wordmarks, top strip, footer, the flip, automated checks | An empty but real rtl.wtf and ltr.wtf, home page included | done, 2027-01-01 |
| [M2](milestones/M2-content.md) | 2–3. rtl.wtf | Every existing page moved, every old URL checked, all ten quick fixes done | The complete site on both directions. **First launch, with Moriel's OK** | done, launched 2027-01-01 |
| [M3](milestones/M3-registry.md) | 3. rtl.wtf | Registry: schema, CI rules, 14 drafted concepts, `/c/<id>` pages, `llms.txt` from data | Concept pages to review for wording | **live** since 2027-01-01, pages still drafts |
| [M4](milestones/M4-explorables.md) | 3. rtl.wtf | The playground: mixed text, isolation, signing up, signs | Four topics to play with | **live** since 2027-01-01 |
| [M5](milestones/M5-more-to-play-with.md) | 3. rtl.wtf | More to play with: icons, AI chat, "Ask an AI for CSS", invisible characters. Gallery format and submissions | The finished rtl.wtf | icons and AI chat **live** since 2027-01-01, the rest maybe later |
| M6 | 4. rtl.works | The site, the checks package, the physical-to-logical converter, the string pack | Converter and strings | maybe later |
| M7 | 4. rtl.works | Readiness check (paste and upload) with graded findings and "what we can't check" | A report on your own code | maybe later |
| M8 | 4. rtl.works | Setup guides, resources, concept pages | The complete v1. **rtl.works launch, with Moriel's OK** | maybe later |
| M9 | 5. AI layer | The `rtl-works` skill and the agent rules generator | The skill running in your own assistant | maybe later |
| M10 | 5. AI layer | MCP server, remote and local, from one codebase | A test URL to connect to | maybe later |
| M11 | 5. AI layer | Command line, CI recipes, linter config generator, invisible-character scanner | A pull request with findings on it | maybe later |

**M6 to M8 are a sketch.** What rtl.works checks, and how, gets a brainstorm with Moriel first. See [topics for later](later.md).

## Why this order

- **M2 launches before the explorables.** The quick fixes reach readers as early as the new stack allows, and the old build can be retired.
- **The registry (M3) comes before the explorables.** Each explorable has to link to its concept, so the IDs must exist first.
- **The checks package starts in M6, not M7.** The converter and the readiness check must agree about the same line of CSS.

## Done means (every milestone)

- Works in both directions, and on both domains where that applies. Cross-links checked.
- axe-core finds no violations, and new interactive pieces work by keyboard. Try the keyboard by hand: only the home page has an automatic test for it.
- No physical CSS properties without a written reason. The linter enforces it.
- Roadmap, milestone file, decisions and questions are up to date.
- Moriel has a deploy preview link.
