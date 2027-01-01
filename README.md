# rtl.wtf and ltr.wtf

One website that faces two ways. [rtl.wtf](https://rtl.wtf) shows the web the way right-to-left readers meet it, and [ltr.wtf](https://ltr.wtf) is the same site facing left to right. Both are built from this repo.

## Run it

Needs Node 24 (`nvm use`).

```sh
npm install
npm run dev:rtl      # or dev:ltr
```

To see both sites with the flip working between them:

```sh
npm run build:both
npm run preview      # rtl on localhost:4401, ltr on localhost:4402
```

## Check it

`npm test` runs everything: the concept registry, CSS rules, types, both builds, and the browser tests. The first time, run `npx playwright install chromium firefox`.

This is a playground, so the browser tests are few on purpose. They check that:

- every page opens without errors, is accessible (axe), and fits on a phone
- both sites have the same pages, and the flip works
- links, redirects and old addresses work
- text lands where the pages say it does, in Chromium, Firefox and WebKit (Safari's engine)
- what people type is only shown as text, and is never sent or saved
- no page uses cookies, and visitor statistics only send what's listed in [docs/analytics.md](docs/analytics.md)

They don't check small layout details, or every button. Add a test when a page would tell people something untrue without it, or when something broke that nobody would notice.

## Where things are

| | |
|---|---|
| `sites/rtl-wtf/` | The site. Articles are in `src/content/` |
| `packages/registry/` | What goes wrong and how to fix it, one file per problem. [How to add one](docs/registry.md) |
| `packages/tokens/` | Colors and fonts |
| `packages/ui/` | The strip, footer, wordmarks and flip bar |
| `docs/` | Plan, decisions and progress. [Start here](docs/README.md) |

Pages shouldn't ask which site they're on. What may differ is listed in `sites/rtl-wtf/src/site.ts`, and a test fails on anything else.

## Deploying

rtl.wtf and ltr.wtf are two Netlify sites on this repo. Only the build command differs: `npm run build:rtl` and `npm run build:ltr`. Everything else is in `netlify.toml`.

## Licenses

Code: GPL version 3 or later. Site text: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Concepts in `packages/registry/`: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code snippets: MIT. Fonts have their own licenses, next to the files. [Details](docs/decisions/ADR-005-licenses.md).
