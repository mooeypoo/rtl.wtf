# Concept registry

**Status:** planned for M3. The starting point is [Moriel's schema sketch](reference/registry-schema.md), which we follow. This page says how we'll implement it.

- **One Markdown file per concept**, at `packages/registry/concepts/<namespace>/<slug>.md`. Structured fields at the top, the long explanation below.
- **One schema** checks the files in CI and generates the JSON Schema that other tools can use.
- **IDs are permanent.** A list of published IDs is committed, and CI fails if one disappears. To retire a concept, mark it `deprecated` with `replaced_by`; its page redirects.
- **CI fails** when a concept has no `assumption` or nobody in `affects`, uses an unknown namespace, or links to a concept that doesn't exist.
- **Drafts are visible.** Our 15 seed concepts start as `draft`. Moriel reviews the wording before any becomes `stable`.

## Adding a concept (from M3)

1. Copy the template into the right namespace folder. The file name is the slug.
2. Write the `assumption` and `affects` fields first. If those are hard to write, it may not be a concept yet.
3. Fill in the summary, in 280 characters or fewer, and at least one of `learn` or `fix`.
4. Run the registry check, then open a pull request.

Hebrew samples need Moriel's review. Arabic samples need a native reader, see [question 9](open-questions.md).
