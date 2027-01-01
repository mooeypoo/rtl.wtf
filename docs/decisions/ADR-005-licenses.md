# ADR-005: Licenses

**Status:** accepted by Moriel, 2026-12-31

## Context

The repo disagreed with itself: `LICENSE` was GPL-2.0 and `package.json` said MIT. Moriel chose the GPL, moving to version 3 if possible.

**It's possible.** Moriel wrote all the code. The only other people in the history, apart from a dependency bot, changed wording on the intro page, and that text is under the content license.

## Decision

| What | License |
|---|---|
| All code, including the future tools | **GPL-3.0-or-later** |
| Files people copy into their own projects: the skill, generated rules and configs, test strings | **MIT** |
| Site text | CC BY-SA 4.0, as before |
| Code snippets on the site | MIT, as before |
| Registry data | Still open, [question 8](../open-questions.md) |

`LICENSE`, `package.json` and `package-lock.json` are updated.

## Consequences

- Anyone can run the tools, companies included, on their own private code. Running them doesn't affect the license of that code.
- Anyone who ships a product with our checks inside it has to release that product under the GPL. Some companies avoid GPL packages for this reason, so the command line and MCP server may see less use at work than they would under MIT.
- Generated files carry a short comment with the license and a link, so credit travels with them.

## Skills: what others do, and how credit works

Checked on GitHub, 2026-12-31.

| Project | License |
|---|---|
| obra/superpowers, mattpocock/skills, github/awesome-copilot | MIT |
| skills-il/localization, idanlevi1/rtlify, and several small RTL skills | MIT |
| phamcuong21478/rtl-skills | Apache-2.0 |
| anthropics/skills | No single license; each skill can carry its own file |

MIT is the common choice, and **it does require credit**: anyone who passes on a copy has to keep the copyright notice. It doesn't make them show that credit to users.

We can make it visible too. The [skill format](https://agentskills.io/specification) has a `license` field and room for an author under `metadata`. A [Claude Code plugin](https://code.claude.com/docs/en/plugins-reference) has `author`, `homepage` and `license`. Ours would name Moriel Schottlender and link to rtl.works.
- CC BY-SA 4.0 text can be used in GPLv3 projects, which wasn't true of GPLv2.
