# Getting started

## Requirements
- Python 3.9+
- An Obsidian vault whose notes use YAML front matter `tags`

## Install

```bash
cd obsidian-publisher
python3 -m venv .venv
source .venv/bin/activate
pip install -U pip          # old pip (<21.3) can't do editable installs from pyproject.toml
pip install -e .
```

The `obsidian-publisher` command is now available **while the virtualenv is active**. Without activating, call it as `.venv/bin/obsidian-publisher`.

## Mark notes as public

Only notes carrying a blog tag are published:

```markdown
---
tags:
  - website
  - starting-point     # also shown on the home page
description: Short text shown in post lists
---
Note content with [[links]] and ![[embeds]].
```

## Build

```bash
obsidian-publisher build ~/my-vault -t website -o ~/my-blog --title "My Notes"
```

Output: `Built 6 posts (1 on home page, 0 assets) -> /Users/you/my-blog`

## Preview

The site loads pages with `fetch()`, so opening `index.html` directly via `file://` does **not** work. Use the built-in server:

```bash
obsidian-publisher serve ~/my-blog          # http://localhost:8000
obsidian-publisher serve ~/my-blog -p 8001  # if 8000 is taken
```

## Deploy to GitHub Pages

1. Build into the root of your `<user>.github.io` repository clone (or its `docs/` folder):
   ```bash
   obsidian-publisher build ~/my-vault -t website -o ~/git/user.github.io
   ```
2. Commit and push. A `.nojekyll` file is generated so GitHub serves files unchanged.

The build only replaces `posts/`, the template files, `assets/` entries and `PageIndex.json`; other files in the output directory (e.g. `CNAME`, `.git`) are left alone. The output directory is automatically excluded from the vault scan, so building inside the vault is safe.

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `command not found: obsidian-publisher` | Activate `.venv` or use the full path `.venv/bin/obsidian-publisher` |
| `Directory 'x' does not exist` | Path is relative to your current directory; use an absolute path |
| Blank page / "Failed to load site" | Opened via `file://`, or served a folder that wasn't produced by `build` |
| `Address already in use` | Use another port: `-p 8001` |
| A note is missing | It lacks a blog tag (`-t`), or another note has the same file name |
