# ADR-003: Do the quick fixes inside the migration

**Status:** accepted by Moriel, 2026-12-31

## Context

The brief lists ten quick fixes and lets us patch VuePress or fold them in. The old site doesn't build from a clean checkout: the lockfile is out of sync, and current Node needs a security workaround.

## Decision

**Fold all ten into M1 and M2, and launch right after M2.** Patching means first repairing a build we're about to delete.

| # | Quick fix | Where |
|---|---|---|
| 1 | Broken rtl.works link on Resources | M2: becomes "coming soon" text with no link |
| 2 | Footer credit links to moriel.tech | M1 |
| 3 | Contact: drop Polywork and the email addresses | M2, after questions 1 and 2 |
| 4 | Share tags and image | M1 |
| 5 | Sitemap and canonical | M1, [ADR-002](ADR-002-urls-and-canonical.md) |
| 6 | Nav `.md` link, talk address casing | M1 |
| 7 | Speaker statistics: sources and dates | M2, with the numbers sent to Moriel |
| 8 | Refresh Resources | M2 |
| 9 | `llms.txt` | M2 by hand, M3 from the registry |
| 10 | "Last reviewed" dates | M2 |

## Consequences

The broken rtl.works link stays live until M2. If that's too long, removing it is a one-line change to the old site. It would need the lockfile repaired, or Netlify's current build settings to still work.
