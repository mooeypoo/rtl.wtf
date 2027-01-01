# Concept registry: schema sketch

*Draft, 2026-12-31. This is the shared data layer behind rtl.wtf, rtl.works, the skill, the MCP server, the CLI, and a future broader toolkit. It's a spec for the coding agent, who decides the exact format and tooling. Reference input: don't edit; supersede via an ADR. See also [strategy.md](strategy.md).*

## 1. Design goals

1. **Works beyond RTL from day one.** IDs are namespaced. Nothing in the schema is RTL-specific.
2. **Concepts are data, checks are code.** The registry holds knowledge: what, why, who's affected, how to fix. The checks package holds detection logic. The two link by ID.
3. **IDs are forever.** A published ID is never reused or renamed. Concepts get deprecated with `replaced_by`, and URLs redirect.
4. **The human is a required field.** Every concept has to state the assumption it breaks and who it affects. That keeps the human-centered thesis in the data, not just in the copy.
5. **One source, many outputs.** The build emits JSON for the tools, pages for the sites, `llms.txt`, MCP resources, and skill bundles.

## 2. Identifiers

```
<namespace>.<slug>                 concept     bidi.isolate-user-content
<namespace>.<slug>/<check>         check       bidi.isolate-user-content/input-missing-dir-auto
```

- Lowercase kebab-case. The namespace comes from a fixed, reviewed list (§5).
- Check IDs hang under their concept, so a finding always knows its "why".
- Public URLs on every site follow the same shape: `/c/<concept-id>` (for example `rtl.wtf/c/bidi.isolate-user-content`, `rtl.works/c/bidi.isolate-user-content`).

## 3. Concept entry

One file per concept: `registry/concepts/<namespace>/<slug>.md`. The structured fields go in YAML frontmatter; the Markdown body is the long explanation.

```yaml
id: bidi.isolate-user-content
title: User-supplied text needs direction isolation
status: stable                 # draft | stable | deprecated
replaced_by: null              # required when deprecated
namespace: bidi
tags: [forms, user-content, html, ai-chat]   # cross-cutting, free-ish list
platforms: [web, email, terminal]            # web | ios | android | desktop | email | terminal | print | any

# --- the human-centered core (required) ---
assumption: >-
  Text inside a sentence will flow the same direction as the sentence around it.
affects:
  - who: People whose names, titles, or messages are in Hebrew, Arabic, Persian, Urdu…
    impact: Their name appears scrambled; punctuation and numbers jump to the wrong side.
  - who: Everyone reading a mixed-language page
    impact: Sentences become misleading, e.g. "41 years old" reads as "a year old".

# --- explanation ---
summary: >-                    # ≤ 280 chars, quotable, used by MCP explain() and llms.txt
  When you insert user-supplied text into a page, wrap it in <bdi> or give it
  dir="auto" so its direction can't leak into the surrounding text.
questions:                     # natural-language questions this concept answers (MCP matching)
  - Why is the username in my notification scrambled?
  - Should I use bdi or dir=auto?

# --- where to go ---
learn: { url: https://rtl.wtf/c/bidi.isolate-user-content, explorable: isolation-playground }
fix:   { url: https://rtl.works/c/bidi.isolate-user-content }

# --- detection ---
detection:
  level: partial               # static | partial | runtime | human
  checks:                      # implemented in packages/checks; listed here for docs/linking
    - id: bidi.isolate-user-content/input-missing-dir-auto
      engine: html
      confidence: likely       # definitely | likely | look-yourself
    - id: bidi.isolate-user-content/interpolation-without-bdi
      engine: template         # jsx | vue | html | css | text …
      confidence: look-yourself
  human_questions:             # shown in the "what we can't check" list
    - Do you display usernames, titles or messages inside sentences?

# --- fixing ---
fixes:
  - context: html
    before: '<p>Reply from {{name}}:</p>'
    after:  '<p>Reply from <bdi>{{name}}</bdi>:</p>'
  - context: react
    after:  '<p>Reply from <bdi>{name}</bdi>:</p>'
agent_rule: >-                 # one imperative line for skills / AGENTS.md generator
  Wrap any user-supplied or variable-language text inserted into a sentence in <bdi>
  (or an element with dir="auto").
lint:
  - tool: eslint
    plugin: null               # none exists yet: a gap worth noting
    note: No linter catches this reliably; review manually.

# --- grounding ---
standards:
  - { ref: "HTML: the bdi element", url: https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-bdi-element }
  - { ref: "Unicode UAX #9", url: https://unicode.org/reports/tr9/ }
sources:
  - { title: "W3C: Inline markup and bidirectional text", url: https://www.w3.org/International/articles/inline-bidi-markup/, accessed: 2026-12 }
samples:                       # real-language samples for demos/playground only
  - { lang: he, text: "…", purpose: name-in-sentence }
  - { lang: ar, text: "…", purpose: name-in-sentence }
related: [bidi.dir-auto-on-inputs, layout.logical-properties]

# --- maintenance ---
reviewed: { date: 2027-01, by: moriel }
since: 1.0.0
```

### Required vs optional

| Required | Optional |
|---|---|
| id, title, status, namespace, assumption, affects (≥1), summary, learn *or* fix, detection.level, reviewed | tags, platforms, questions, checks, human_questions, fixes, agent_rule, lint, standards, sources, samples, related |

CI validates every file against a JSON Schema. It fails on a missing required field, an unknown namespace, a duplicate or renamed ID, or a dead `related` link.

## 4. Finding (the output format every tool shares)

The site, CLI, skill and MCP server all emit the same shape:

```json
{
  "check": "bidi.isolate-user-content/input-missing-dir-auto",
  "concept": "bidi.isolate-user-content",
  "confidence": "likely",
  "message": "This <input> accepts free text but has no dir=\"auto\".",
  "location": { "file": "src/Profile.vue", "line": 42, "selector": "input#display-name" },
  "fix": { "context": "html", "after": "<input id=\"display-name\" dir=\"auto\">" },
  "learn_url": "https://rtl.wtf/c/bidi.isolate-user-content",
  "fix_url": "https://rtl.works/c/bidi.isolate-user-content"
}
```

- The CLI can also export **SARIF**, so findings show up in GitHub code scanning. That's easy adoption in CI, and good org credibility.
- The readiness report groups findings by confidence, then appends the `human_questions` for every concept in scope that has no automated result.

## 5. Namespaces

The list is fixed and reviewed; a new namespace gets added deliberately.

| Namespace | Covers | Front door |
|---|---|---|
| `bidi` | Text direction, isolation, control characters, mixed-direction text | rtl.works |
| `layout` | Mirroring, logical properties, icons, direction-aware UI | rtl.works |
| `script` | Fonts, glyph coverage, shaping, line breaking, text length and expansion | rtl.works (partly), umbrella |
| `i18n` | Formats: dates, numbers, currency, plurals, sorting, time zones, calendars | umbrella |
| `l10n` | Translation workflow, string concatenation, context, gender in grammar, images with text | umbrella |
| `identity` | Names, addresses, gender, pronouns, titles, family structure: data about people | umbrella |
| `a11y` | Only where you add a human-centered angle; link out to WCAG tooling rather than duplicating it | umbrella |
| `ai` | AI-era concerns: chat rendering, agent defaults, invisible characters in prompts, model language bias | both |

**Modules** are just namespace sets. The `rtl` module is `bidi + layout + script(subset) + ai(subset)`, served by rtl.works, the `rtl-works` skill and the rtl.works MCP server. The umbrella toolkit serves all namespaces. It's the same engine with a different scope.

## 6. Repo layout and build outputs

```
packages/registry/
  concepts/<namespace>/<slug>.md
  namespaces.yaml
  schema/concept.schema.json
  schema/finding.schema.json
  build/ → registry.json, registry.<module>.json, llms.txt, mcp-resources/, skill-bundle/
packages/checks/         # detection code, keyed by check ID
packages/mcp/            # thin adapter: remote (HTTP) + local (stdio) from the same code
packages/cli/            # thin adapter: check, convert, strings, sarif
skills/rtl-works/        # SKILL.md generated partly from registry (agent_rule, summaries)
```

## 7. Versioning

- The registry is published as a semver package. Adding a concept is a **minor** release. Changing a summary or fix is a **patch**. Deprecating a concept is **minor**, and the ID keeps resolving.
- `registry.json` carries its own version, so MCP responses can report which registry version answered.
- The remote MCP server always serves the latest version; local installs report their version so staleness is visible.

## 8. Seed list: about 15 concepts for v1

`bidi.html-dir-lang` · `bidi.isolate-user-content` · `bidi.dir-auto-on-inputs` · `bidi.neutral-characters` (punctuation and numbers) · `bidi.control-characters` (Trojan Source) · `bidi.code-stays-ltr` · `layout.logical-properties` · `layout.text-align-start` · `layout.mirror-icons` · `layout.do-not-mirror` (media, clocks, logos) · `layout.transforms-and-positioning` · `layout.charts-and-timelines` · `script.font-coverage` · `ai.chat-mixed-direction` · `ai.agent-physical-css-default`

## 9. Open points

- Markdown-with-frontmatter (human-friendly) vs pure YAML/JSON (tool-friendly). Suggested: Markdown with frontmatter, because most concepts will be written by hand.
- Contributions: accept pull requests for concepts with review, or keep the registry curated-only at first?
- License for the registry data: CC-BY-SA like the site content, or CC-BY so companies can embed it more easily?
