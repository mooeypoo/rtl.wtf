# Concept registry

**Status:** built in M3, with 14 drafts. [Moriel's schema sketch](reference/registry-schema.md) is the starting point, and [ADR-006](decisions/ADR-006-registry.md) lists where we differ.

- **One Markdown file per concept**, at `packages/registry/concepts/<namespace>/<slug>.md`. Structured fields at the top, the explanation below.
- **Each one is a page** at `/c/<namespace>.<slug>/`, a line in `llms.txt`, and an entry in `build/registry.json` for the tools to come.
- **IDs are permanent** once they're in `packages/registry/ids.txt`. To retire a concept, mark it `deprecated` with `replaced_by`, and add a redirect.
- **Drafts say so on previews and local copies**, and never on the live sites. Moriel reviews the wording before any becomes `stable`.

## Adding a concept

1. Copy a file from the same folder. The file name is the second half of the ID.
2. Write `assumption` and `affects` first. If those are hard to write, it may not be a concept yet. The assumption is a full sentence that somebody could really think, and it makes sense on its own.
3. Write the summary, in 280 characters or fewer. Assistants may show it without the rest.
4. Write the `card`: the problem in a few words, as the person who runs into it would say it, with a small broken and fixed picture. Lists show this.
5. Add `samples` if the problem can be seen. Try them in a browser, and add the order you saw to the samples test in `tests/browsers.spec.js`.
6. Run `npm run registry`, then `npm test`.

Every fact needs a source that someone opened, or something we measured. Hebrew samples need Moriel's review. Samples in other languages need someone who reads them, see [question 9](open-questions.md).

## Approving a concept

Change `status` to `stable` and add who read it and when:

```yaml
status: stable
reviewed: { date: 2027-01-15, by: moriel }
```
