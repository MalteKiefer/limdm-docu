# LiMDM documentation

Source of the LiMDM documentation site at [docs.limdm.com](https://docs.limdm.com), built
with [Docusaurus](https://docusaurus.io) and published with GitHub Pages. The product lives
in [MalteKiefer/limdm](https://github.com/MalteKiefer/limdm).

## Build and preview

Node.js LTS (24 or newer) and Python 3 for the scripts.

```sh
npm ci
npm start                 # http://localhost:3000, reloads on change (search works only in a build)
npm run build             # writes build/, fails on broken links and anchors
npm run serve             # serves build/ on http://localhost:3000
npm run check-privacy     # scans build/ for third party resources
```

`onBrokenLinks`, `onBrokenAnchors` and `onBrokenMarkdownLinks` are set to `throw`, so a
broken link or anchor fails the build. `check-privacy.py` fails when a page loads anything
from another host: fonts, search, Swagger UI and every script are served from the site
itself. There is no analytics and no CDN.

## Source of truth

This repository is the source of truth for the LiMDM documentation. The product repository
has no `docs/` folder any more; its README, console help and code link here.

## Sync from the product

```sh
python3 scripts/sync.py /path/to/limdm
```

Re-imports `CHANGELOG.md` (links to `https://docs.limdm.com/` become site paths, so the build
checks them) and `LICENSE` into `docs/`, `internal/server/openapi.json` and the vendored
Swagger UI (`internal/server/web/static/vendor/swagger-ui`) into `static/api/`. Run
`npm run build` afterwards.

Release checklist: every docs pull request for a release runs the sync against a checkout of
the release tag (`git checkout v<version>` in the product), so `docs/changelog.md`,
`static/api/openapi.json` and the API reference match the released server.

Everything else under `docs/` is written here. The pages were imported from the product's
former `docs/` folder, split into one topic per page; the library field references and the
check catalog were generated from the product code (payload schemas and
`internal/agent/checks.go`) and are updated by hand since.

## Links from the product

The product lists every page and anchor it links to in
`internal/server/testdata/docslinks.txt`; its test `TestDocsLinks` rejects a
docs.limdm.com link that is not in that list. Before moving or renaming a page or heading,
check the list: a CI job could fetch it and fail when a listed URL has no page or anchor in
`build/` (for each line, `build/<path>/index.html` must exist and contain `id="<anchor>"`).
Keep old URLs working with `@docusaurus/plugin-client-redirects` and update the product's
list in the same release.

## Layout

| Path | Content |
|---|---|
| `docusaurus.config.ts` | site configuration (docs at the site root, local search, no blog) |
| `sidebars.ts` | navigation: one category per collection, `customProps` (icon, description) feed the home page cards |
| `docs/` | pages (Markdown; MDX only where JSX is needed, for example `api/reference.mdx`) |
| `src/pages/index.tsx` | home page: search band and collection cards |
| `src/pages/_home-about.md` | the about text below the cards (status, features, distributions, limitations) |
| `src/components/icons.ts` | inlined Material Design Icons of the collections |
| `src/css/custom.css` | LiMDM colours, self hosted Inter and JetBrains Mono, home page styles |
| `static/assets/` | logo, favicon, fonts |
| `static/api/` | `openapi.json` and the Swagger UI page under `swagger/` |
| `static/.well-known/security.txt` | security contact (RFC 9116) |
| `scripts/sync.py` | import of changelog, license and API reference from a LiMDM checkout |
| `scripts/check-privacy.py` | third party resource scan of the built site |
| `.github/workflows/pages.yml` | build, privacy scan, deployment to GitHub Pages |

## Writing pages

Every page has `title`, a one line `description` and `sidebar_position` in its front
matter; the description of a collection's `index.md` is the text of its card. URLs follow
the file path with a trailing slash (`docs/concepts/blueprints.md` is
`/concepts/blueprints/`). Link other pages by their relative `.md` path. A new page also
needs an entry in `sidebars.ts`, a new collection an icon in `src/components/icons.ts`.

Admonitions are `:::note`, `:::tip`, `:::warning` and so on; collapsible examples use
`<details>` with a `<summary>`.

## Publish

Every push to `main` builds and deploys through GitHub Actions. Pull requests build and
check only. The custom domain is set under **Settings, Pages**.

## License

The documentation is part of LiMDM and under the MIT License. Inter and JetBrains Mono are
under the SIL Open Font License 1.1 (`static/assets/fonts/`), Swagger UI under the Apache
License 2.0 (`static/api/swagger/vendor/swagger-ui/`), Material Design Icons under the Apache
License 2.0.
