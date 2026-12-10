# Development

## Setup

```bash
python3 -m venv .venv
.venv/bin/pip install -U pip
.venv/bin/pip install -e '.[dev]'     # includes pytest
```

Editable install: code changes take effect immediately, no reinstall needed.

## Tests

```bash
.venv/bin/pytest -q
```

`tests/test_build.py` builds a small temporary vault and checks:
- only tagged notes are published and listed in `PageIndex.json`,
- home-page flag,
- public links point to `#/post/<slug>`,
- non-public links become `not-public` links and their content never appears,
- `![[embed]]` is expanded,
- no blog tag ⇒ all notes published.

## Manual check

```bash
.venv/bin/obsidian-publisher build ../obsidian-vault-template -t website -o /tmp/site
.venv/bin/obsidian-publisher serve /tmp/site
```

## Where to change things

| You want to… | Edit |
|---|---|
| Add a CLI option | `cli.py` (option) → `builder.build_site` (parameter) |
| Support new Obsidian syntax (callouts, block refs…) | `render.py` – add a pass in `Renderer._expand` or a Python-Markdown extension |
| Add Markdown extensions | `Renderer.__init__` → `extensions=[...]` |
| Add fields to `PageIndex.json` | `builder.build_site`, the `pages.append({...})` dict; document it in [page-index.md](page-index.md) |
| Change which notes are public | `Vault.public_notes` / `has_any_tag` |
| Change the website look/behaviour | `default_template/` |
| Skip more folders while scanning | `SKIP_DIRS` in `vault.py` |

## Ideas / roadmap
- Separate `Blog-Tag-Page` and `Blog-Post-Page` template files (see the vault notes `Blog-builder-Templates`).
- Section embeds (`![[Note#Heading]]`) and callouts.
- Backlinks section on each post (data is already available at build time).
- `--watch` mode that rebuilds on vault changes.
- RSS feed / `sitemap.xml` generation.
