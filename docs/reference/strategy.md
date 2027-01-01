# rtl.wtf + rtl.works: landscape and strategy

*2026-12-31. Reference input for the coding agent: don't edit; supersede via an ADR. Companion: [registry-schema.md](registry-schema.md).*

## Decisions so far

| Question | Decision |
|---|---|
| rtl.works | **Its own tools site.** rtl.wtf explains, rtl.works fixes. There must be a clean connection so the audience doesn't split. |
| AI cost | **Moriel never pays for AI usage on someone else's site.** The checks are deterministic; the AI reasoning happens in the user's own agent. |
| Checker | Automated HTML/CSS checks + AI review skill + (later) an MCP server. The "what we can't check" list is static text. Bookmarklet parked. |
| Real Hebrew/Arabic text | In demos and the playground only. |
| Interactive pieces | Organize and expand the rtl.wtf explorables, including AI ones. The learn/fix boundary is explicit and cross-linked. |
| ltr.works | Not owned, not needed. |
| Sequencing | Quick fixes → rtl.wtf migration and explorables → rtl.works v1 → skill → MCP. |
| Brand | One cohesive family: moriel.tech ↔ rtl.wtf / ltr.wtf ↔ rtl.works. It must be clear what each site does. |
| Distribution (leaning) | A hosted remote MCP server as the flagship, plus a local install option. One core engine (§10). |
| Future scope | Grow beyond RTL into i18n, l10n, accessibility and human-centered checks. IDs are namespaced from day one (§11). |

## TL;DR

- **One family, three jobs.** **rtl.wtf** (+ ltr.wtf) = feel it and understand it. **rtl.works** = fix it. **moriel.tech** = the person and the thinking.
- **rtl.works is the org-safe face.** Everything installable is named `rtl-works`; all the "why" pages live on rtl.wtf.
- **Zero AI bill.** Deterministic checks; the user's assistant does the reasoning.
- **One engine, many doors.** The concept registry plus the checks package power the sites, the skill, the remote MCP server, the local MCP server, the CLI and CI.
- **Later, an umbrella toolkit under moriel.tech** covers all human-centered namespaces. rtl.works stays the focused RTL front door on the same engine.

---

## 1. Where rtl.wtf stands today

- VuePress v1, which is legacy (Vue 2 reached end of life in 2023). Pages were last updated 2021–2022; talks run 2015–2018.
- Content: intro and "why care", a bidi algorithm intro, RTL history, a multi-string isolation demo, 3 "in the wild" examples, 4 talks, contact.
- The footer credit isn't linked; the only moriel.tech link is on Contact. Contact lists Polywork, which appears to have shut down.
- The rtl.works link fails with a self-signed certificate.
- No og tags are emitted; the ltr sitemap hostname is hard-coded to rtl.wtf; there's no canonical.
- Small bugs: the `.md` nav suffix and talk slug casing. Statistics are unsourced and undated.

## 2. The landscape: what exists

| Category | What's out there | Gap |
|---|---|---|
| Specs and references | W3C i18n, MDN, Mozilla RTL guidelines | Dense; nobody makes it intuitive or interactive. **(rtl.wtf)** |
| CSS how-to | *RTL Styling 101* (Shadeed), Smashing, LogRocket, dev.to | Well covered. **Link, don't compete.** |
| Design-system docs | Workday, Untitled UI, daisyUI, Flowbite | No "what to mirror and what not to" mental model. **(rtl.wtf)** |
| Linters | stylelint-use-logical, stylelint-plugin-logical-css, eslint-plugin-rtl-friendly, better-tailwindcss | Scattered; nobody curates or generates configs. **(rtl.works)** |
| Testers | Framer RTL Checker, WordPress plugins, Apify (paid), Smart BiDi (academic), BidiChecker (old) | No honest, free, stack-neutral tool. **(rtl.works)** |
| AI coding agents | RTLify, skills-il, Dualkit, agent-rtl-skills | Fragmented, mostly one language each. **No RTL MCP server found.** **(rtl.works)** |
| AI chat UIs | Bug reports; browser extensions that patch RTL in ChatGPT and Claude | Fresh pain nobody explains. **(rtl.wtf)** |
| Security | Trojan Source (CVE-2021-42574) | Told as a security story, not a bidi story. **(both)** |

## 3. Brand architecture

### 3.1 Roles

| Site | One-liner | Voice |
|---|---|---|
| **moriel.tech** | Human-centered software engineering: the assumptions software makes about people. | The person: talks, workshops, writing, and later the umbrella toolkit |
| **rtl.wtf** | *Feel why right-to-left breaks, and understand it.* | Loud, playful, flipped |
| **ltr.wtf** | *The same site, readable.* (Not a separate brand.) | Same as rtl.wtf |
| **rtl.works** | *Tools to find and fix RTL and bidi problems: in your site, your code and your AI agent.* | Calm, precise, trustworthy |

### 3.2 Shared identity

- `RTL:WTF` / `RTL:WORKS` wordmarks built from the same mirrored flip mark, each with "a Moriel project".
- Colors from Magenta night: rtl.wtf loud, rtl.works calm with a magenta accent.
- **The same top strip on every site:** `RTL:WTF — understand · RTL:WORKS — fix · read it LTR ↔ · by Moriel →`
- The same footer line. Each homepage introduces its sibling.

### 3.3 Naming for orgs

Everything installable uses the `rtl-works` name (`npx rtl-works`, the `rtl-works` skill, `mcp.rtl.works`). Docs always link the "why" to rtl.wtf. **One audience, two doors.**

### 3.4 Funnel to moriel.tech

An "assumption underneath" box on rtl.wtf pages; "Need this for your team?" on rtl.works pointing to the workshop and talks (link target pending Moriel's confirmation); talks linked to moriel.tech; "BiDi WAT, AI edition" as a talk and standup format.

## 4. Learn vs Fix: the boundary

| | **rtl.wtf (Learn)** | **rtl.works (Fix)** |
|---|---|---|
| Question | "Why does this happen, and what does it feel like?" | "What's wrong in *my* thing, and how do I fix it?" |
| Input | Toy examples: prefilled, remixable, breakable | Your CSS, HTML, strings, icons, fonts, repo |
| Output | Understanding | Findings, fixes, configs, files to download |
| Direction | Flipped / mirrored | Readable by default, with a toggle (dogfooding) |

### 4.1 The concept registry

The glue between everything. Full spec: **[registry-schema.md](registry-schema.md)**. The key points:
- IDs are namespaced (`bidi.isolate-user-content`), with checks hanging under their concept (`…/input-missing-dir-auto`).
- Every concept **must** state the *assumption* it breaks and *who is affected*.
- Concepts are data; checks are code, linked by ID.
- One shared finding format (with SARIF export for CI).

### 4.2 rtl.wtf information architecture

Home (the flip moment) → **Understand** explorables: bidi playground, mirror-or-not quiz, form-field demo, punctuation and numbers, plus AI explorables (streaming chat, "Ask an AI for CSS", invisible characters) → In the wild gallery (with an AI chat series) → History and talks. Every page links to "Fix it → rtl.works" and "The assumption underneath → moriel.tech".

### 4.3 rtl.works information architecture

**Check** (paste/upload, then URL; a readiness report graded definitely / likely / look yourself, plus the "what we can't check" list) · **Tools** (§6) · **Setup guides** · **For AI agents** (skill, MCP, rules generator) · **Resources**.

## 5. AI without an AI bill

The site's tools never call an LLM. The skill and the MCP server hand the user's assistant vetted facts, checks and fixes; *their* model does the reasoning.

**MCP tools:** `explain` · `check_css` · `check_html` · `to_logical` · `should_mirror` · `test_strings` · `scan_invisible` · `setup`. **Resources:** one per registry concept. **Prompts:** `rtl-review`, `rtl-setup`. Every response carries rtl.wtf and rtl.works links.

## 6. rtl.works tools, ranked by value ÷ effort

1. Physical → logical converter · 2. Bidi torture-test string pack · 3. Readiness check · 4. Agent rules generator · 5. Linter config generator · 6. Invisible character scanner · 7. Pseudo-locale generator · 8. Directional icon checker · 9. Font coverage check · 10. CI recipes (GitHub Action, Playwright RTL screenshots, SARIF).

Avoid an "RTL certified" badge.

## 7. Content engine and the AI angle

The in-the-wild gallery with submissions (each entry linked to a registry ID; doubles as social posts). Articles: "Your AI assistant thinks everyone reads left to right" · "Bidi in the chat window" · "Invisible characters, visible consequences". `llms.txt` on every site.

## 8. Roadmap (order confirmed)

1. **Quick fixes on rtl.wtf:** certificate or holding page on rtl.works, footer link, Contact cleanup, og tags, sitemap and canonical, nav and slug bugs, sourced statistics, Resources refresh, `llms.txt`, last-reviewed date.
2. **Migrate rtl.wtf and build the explorables**; brand system; registry seeded with about 15 concepts.
3. **rtl.works v1:** converter, string pack, readiness check (paste/upload), setup guides.
4. **AI:** (a) skill + rules generator → (b) remote MCP at `mcp.rtl.works` + the same server as a local npm package → (c) CLI/CI with SARIF.
5. **Umbrella toolkit** under moriel.tech (§11), once the RTL module has proven the engine.

## 9. Stack notes (requirements only; the agent decides)

A monorepo: `sites/rtl-wtf` (two builds with a direction flag), `sites/rtl-works`, `packages/registry`, `packages/checks`, `packages/mcp`, `packages/cli`, `packages/tokens`, `skills/rtl-works`. The checks live in one package, so every door gives identical answers. Licenses: content CC-BY-SA, code MIT; reconsider GPL-2.0 for the tool packages.

## 10. Distribution and hosting

### 10.1 What a remote MCP server is, and what it costs

- A stateless remote MCP server is **one HTTP endpoint** (`/mcp`). The client POSTs a JSON-RPC call and gets JSON back. [Netlify documents exactly this](https://www.netlify.com/knowledge-base/how-to-build-and-deploy-an-mcp-server-on-netlify/) as a single function using the official SDK's Streamable HTTP transport. rtl.wtf already deploys on Netlify.
- **Cost:** the tools are deterministic (lookups, regex, parsing), so each call takes milliseconds. Netlify bills credits: 10 per GB-hour of function compute and 20 per GB of bandwidth ([docs](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/)). Rough math: 10,000 calls a month at ~100 ms and ~10 KB each is about 3 credits of compute + 2 of bandwidth. *Check the free plan's monthly credit allowance on [the pricing page](https://www.netlify.com/pricing/).*
- **Fallback:** Cloudflare Workers' free plan allows 100,000 requests a day, with a 10 ms CPU limit per request that could get tight on large CSS ([limits](https://developers.cloudflare.com/workers/platform/limits/)).
- **Shared hosting / VPS:** not recommended. Shared hosting isn't built for Node; a VPS means a monthly bill and keeping a server patched.
- **Real risk = abuse.** Set function rate limits (in the function's config), a request size cap, and keep the option of a free API key.

### 10.2 Remote vs local

| | Remote MCP (`mcp.rtl.works`) | Local (npm, stdio) |
|---|---|---|
| Setup | Paste one URL | Node + a config line |
| Updates | Always the latest registry | Stays on the installed version (report the registry version in responses) |
| Maintenance | A small service to keep running | Publish releases only |
| Privacy | **Code is sent to the server.** Many companies won't allow that | Code never leaves their machine |
| Brand | A URL on the domain; demo-able on stage | A package name |
| What we learn | Can log *which concept IDs* are asked about (never code) → content ideas | Nothing |
| Cost | Small, grows with use | Zero |

### 10.3 Recommendation

**Build once, offer several doors.** The asset is the core (`registry` + `checks`). Every door is a thin adapter:

1. **Skill** first: Markdown only, partly generated from the registry.
2. **Remote MCP on Netlify** as the flagship: `mcp.rtl.works`.
3. **The same server as a local npm package** for privacy-conscious orgs: same code, stdio transport.
4. **CLI + CI** (`npx rtl-works check`, SARIF for GitHub code scanning).

Privacy note for the remote server: knowledge tools (`explain`, `should_mirror`, `setup`, `test_strings`) send no user code. Code-checking tools do, so say that plainly and point to the local option.

## 11. Expansion beyond RTL

### 11.1 Scope

- Namespaces from the schema: `bidi`, `layout`, `script`, `i18n`, `l10n`, `identity`, `a11y`, `ai`. **Modules** are namespace sets: the RTL module = `bidi + layout + script (subset) + ai (subset)`.
- **Where to go next:** `i18n` and `identity` (names, addresses, plurals, dates, gender, pronouns) are the least served and most on-thesis. **Accessibility already has strong tooling and possibly existing MCP servers.** Check before building; add the human-centered angle and link out to WCAG tooling rather than duplicating it.

### 11.2 Brand structure

- **rtl.works** stays the focused RTL front door: its module, its skill, its MCP server.
- **The umbrella toolkit lives under moriel.tech**: the same engine with all namespaces. Working long name: "Human-Centered Development". The short name is undecided; **out of scope for this project** beyond keeping the registry namespaced.

## 12. Open questions

- Is the `rtl-works` GitHub org and npm scope available? (The `rtl-works` npm package name was free on 2026-12-31.)
- One monorepo, or keep this repo and add a new one?
- Maintenance appetite for the gallery (about an hour a month)?
- Registry data license: CC-BY-SA or CC-BY (easier for companies to embed)?
- Registry contributions: accept pull requests with review, or curated-only at first?

## Sources

- W3C: [bidi in HTML](https://www.w3.org/TR/i18n-html-tech-bidi/), [inline bidi markup](https://www.w3.org/International/articles/inline-bidi-markup/), [Unicode controls](https://www.w3.org/International/questions/qa-bidi-unicode-controls)
- MDN: [unicode-bidi](https://developer.mozilla.org/en-US/docs/Web/CSS/unicode-bidi), [`<bdi>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/bdi)
- [Mozilla RTL guidelines](https://firefox-source-docs.mozilla.org/code-quality/coding-style/rtl_guidelines.html), [RTL Styling 101](https://rtlstyling.com/), [Smashing: Deploying logical properties](https://smashingmagazine.com/2022/12/deploying-css-logical-properties-on-web-apps), [Workday RTL and bidi](https://design.workday.com/globalization/rtl-and-bidi)
- Linters: [stylelint-use-logical](https://www.npmjs.com/package/stylelint-use-logical), [stylelint-plugin-logical-css](https://npmjs.org/package/stylelint-plugin-logical-css), [eslint-plugin-rtl-friendly](https://github.com/AhmedBaset/eslint-plugin-rtl-friendly)
- Testers: [Framer RTL Checker](https://www.framer.com/marketplace/plugins/rtl-checker/), [Apify RTL auditor](https://apify.com/ammarcodes/rtl-auditor), [Smart BiDi](https://smartbidi.cs.bgu.ac.il/), [RTL Tester Mirror (WP)](https://de-at.wordpress.org/plugins/rtl-tester-mirror/)
- AI: [AI coding agents suck at RTL (RTLify)](https://dev.to/idanlevi1/ai-coding-agents-are-great-but-they-suck-at-rtl-heres-how-i-fixed-it-2g0g), [skills-il localization](https://raw.githubusercontent.com/skills-il/localization/master/README.md), [Dualkit](https://forum.cursor.com/t/dualkit-cursor-rules-that-stop-it-shipping-broken-arabic/174674), [agent-rtl-skills](https://skillsmp.com/creators/nitzan94/agent-rtl-skills/rtl-authoring), [AI Chat RTL Support extension](https://addons.mozilla.org/nl/firefox/addon/ai-chat-rtl-support), [ChatGPT Arabic rendering report](https://community.openai.com/t/bug-report-incorrect-arabic-rtl-text-rendering-in-chatgpt/1412192.md), [What mirroring alone gets wrong](https://dev.to/basharhlail/arabic-rtl-in-vue-and-tailwind-what-mirroring-alone-gets-wrong-11b8)
- Security: [Trojan Source (Cambridge)](https://www.lightbluetouchpaper.org/2021/11/01/trojan-source-invisible-vulnerabilities/), [Krebs](https://krebsonsecurity.com/2021/11/trojan-source-bug-threatens-the-security-of-all-code/)
- Hosting: [Netlify: MCP server on Netlify](https://www.netlify.com/knowledge-base/how-to-build-and-deploy-an-mcp-server-on-netlify/), [Netlify credits](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/), [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
