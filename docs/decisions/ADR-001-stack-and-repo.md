# ADR-001: Stack and repo layout

**Status:** accepted by Moriel, 2026-12-31

## Context

rtl.wtf runs on VuePress 1 and Vue 2, both retired, and no longer builds from a clean checkout. We need two static sites, one of them built twice, plus shared data and checks that later feed a skill, an MCP server and a command line. Almost every page is text, with a few highly interactive pieces. moriel.tech uses Nuxt 4. blog.moriel.tech uses Astro 7 with Vue.

## Options

| | For | Against |
|---|---|---|
| **Astro 7 + Vue** (chosen) | Plain HTML by default, JavaScript only where a demo needs it. Markdown with checked fields. Keeps old `.html` URLs. Moriel already runs it on the blog | A different framework from moriel.tech |
| Nuxt 4 | Same as moriel.tech | Ships an app to every page. More machinery than text pages need |
| VitePress | The natural successor to VuePress | A documentation theme we'd have to fight for the brand, the flip and the explorables |
| Eleventy | Smallest and simplest | No built-in way to add interactive components; we'd build that ourselves |

## Decision

**Astro 7, with Vue 3 for interactive pieces only. TypeScript, Node 24, npm workspaces, all in this repo.**

```
sites/rtl-wtf/        built twice: SITE_DIR=rtl and SITE_DIR=ltr
sites/rtl-works/      from M6
packages/tokens/      colors, type, spacing (plain CSS)
packages/ui/          top strip, footer, wordmarks: shared by both sites
packages/registry/    concepts, schema, generated JSON (M3)
packages/checks/      detection code, no browser or Node-only APIs (M6)
packages/mcp/         M10
packages/cli/         M11
skills/rtl-works/     M9
docs/
```

- **One repo, because one change often crosses it.** A new check touches the registry, the checks, and a page on each site.
- **This repo, to keep its history.** Existing files move with `git mv`.
- **The flip is one build setting.** Pages never ask which site they're on, apart from the title, the domain, the flip bar (its link and wording) and the opening line on the home page. A test compares both builds and fails on any other difference.
- **The checks run on `postcss` and `parse5`**, which work in browsers and in Node. That's what lets every tool give the same answer.
- **The playground uses `bidi-js`** to work out direction runs, and is tested against what real browsers draw.

### Guardrails in CI

| Rule from the brief | How it's enforced |
|---|---|
| Accessibility | axe-core through Playwright, every page, both directions |
| Logical CSS only | stylelint |
| No AI calls, no trackers | A content security policy that only allows requests to our own site |
| No broken URLs | Every row of the content inventory is requested and checked |
| Every concept names an assumption and who it affects | Schema check |

## Consequences

- Astro 7 needs Node 22.23.4 or newer. We pin 24, as moriel.tech does.
- Two frameworks across the family, though Vue components can move between them.
- Netlify needs three sites pointing at one repo. rtl.wtf and ltr.wtf exist; rtl.works is new and needs Moriel's OK.
- moriel.tech isn't touched. Tokens are copied from it once, and a note in `packages/tokens` says where from.
