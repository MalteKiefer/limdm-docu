# LiMDM documentation

Source of the LiMDM documentation site, built with MkDocs and Material for MkDocs and
published with GitHub Pages. The product lives in
[MalteKiefer/limdm](https://github.com/MalteKiefer/limdm).

## Build and preview

Python 3.12 or newer.

```sh
python3 -m venv .venv
.venv/bin/pip install --require-hashes -r requirements.txt
.venv/bin/mkdocs serve            # http://127.0.0.1:8000, reloads on change
.venv/bin/mkdocs build --strict   # writes site/, fails on any warning
python3 scripts/check-privacy.py site
```

`--strict` turns broken links, missing anchors and pages missing from the navigation into
errors. `check-privacy.py` fails when a page loads anything from another host: fonts, Swagger
UI and every script are served from the site itself.

`SITE_URL` sets `site_url` (for example `SITE_URL=https://docs.example.com mkdocs build`).
The workflow takes it from the repository variable `SITE_URL`, else from the Pages URL.

## Sync from the product

```sh
python3 scripts/sync.py /path/to/limdm
```

Re-imports `CHANGELOG.md` (with links into the product docs turned into site links),
`LICENSE`, `internal/server/openapi.json` and the vendored Swagger UI
(`internal/server/web/static/vendor/swagger-ui`). Build with `--strict` afterwards.

Everything else under `docs/` is maintained here. The pages were imported from the
product's `docs/` folder, split into one topic per page; the library field references and
the check catalog were generated from the product code (payload schemas and
`internal/agent/checks.go`).

## Layout

| Path | Content |
|---|---|
| `mkdocs.yml` | site configuration and navigation |
| `docs/` | pages, `assets/` (logo, self hosted Inter and JetBrains Mono), `stylesheets/` |
| `docs/api/swagger/` | Swagger UI page for `docs/api/openapi.json` |
| `overrides/` | help center templates: `home.html`, `collection.html`, `main.html` (articles), header and search band |
| `hooks/helpcenter.py` | builds collections, article lists and breadcrumbs from the navigation |
| `scripts/sync.py` | import from a LiMDM checkout |
| `scripts/check-privacy.py` | third party resource scan of the built site |
| `.github/workflows/pages.yml` | strict build, privacy scan, deployment to GitHub Pages |

## Help center layout

Every top level section of `nav` is a collection: a card on the home page and, through its
`index.md`, a collection page listing its articles (subsections become groups). Articles
have no left sidebar, only "On this page". Every page needs a one line `description` in its
front matter; it fills the cards, the article lists and the lead under the title, and a
missing one fails the strict build. A new collection needs an icon in `ICONS` of
`hooks/helpcenter.py` (a Material bundled icon, inlined at build time).

## Publish

1. Push to `github.com/MalteKiefer/limdm-docu`.
2. **Settings, Pages, Build and deployment, Source:** GitHub Actions.
3. Every push to `main` builds and deploys. Pull requests build and check only.

A custom domain is set under **Settings, Pages**; then set the repository variable
`SITE_URL` to its URL.

## License

The documentation is part of LiMDM and under the MIT License. Inter and JetBrains Mono are
under the SIL Open Font License 1.1 (`docs/assets/fonts/`), Swagger UI under the Apache
License 2.0 (`docs/api/swagger/vendor/swagger-ui/`).
