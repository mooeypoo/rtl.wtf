# ADR-006: How the concept registry works

**Status:** proposed, 2027-01-01. The data license (CC BY) is approved by Moriel.

## Context

[Moriel's schema sketch](../reference/registry-schema.md) leaves the format and tooling to us. We follow it, apart from the differences below.

## Decision

- **Markdown files with fields at the top**, as the sketch suggests. They're written by hand, and GitHub shows them well.
- **One schema, in `packages/registry/schema.ts`.** The site and the check both use it, and `npm run registry` turns it into a JSON Schema for other tools.
- **An ID becomes permanent when it's added to `ids.txt`**, with `npm run registry -- --publish`. We do that just before `m3` merges into `main`. Until then, a draft can still be renamed.
- **CC BY 4.0 for the concepts**, MIT for the code snippets in them, GPL for our scripts.

## Different from the sketch

| Sketch | Here | Why |
|---|---|---|
| `learn` and `fix` addresses in every file | Made from the ID | The address always has the same shape, so a typed one can only be wrong |
| `namespace` field | Read from the ID | Same |
| `namespaces.yaml` | `namespaces.ts` | The schema needs the list, and this way it can't differ |
| `samples`: a text and its purpose | A caption, a direction, the HTML, and whether it works | Pages show them live, and a browser test checks that the captions are true |
| `reviewed` is always required | Required once a concept is `stable` | Nobody has reviewed a draft yet |
| `detection.checks` lists check IDs | Left out until M6 | The checks don't exist yet, and a list would claim they do |
| `finding.schema.json` | M6 | It describes what the checks report |
| `since` | Left out until the first release | There's no version to name |

## Consequences

- Changing the schema can break every concept at once, and the check says so right away.
- Retiring a concept takes three steps: `deprecated`, `replaced_by`, and a redirect in `netlify.toml`. The check asks for whichever is missing.
