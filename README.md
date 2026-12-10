# obsidian-publisher

Builds a static website (SPA + `PageIndex.json`) from tagged Obsidian notes.

```bash
python3 -m venv .venv && .venv/bin/pip install -e .
obsidian-publisher build [VAULT=.] -t blog-tag [-H starting-point] [-T template-dir] [-o output-dir] [--title "My Notes"]
obsidian-publisher serve output-dir      # local preview
```

- `-t/--blog-tag` (repeatable): notes carrying any of these tags are published; none = all notes. Nested tags (`a/b`) match `a`.
- `-H/--home-tag` (default `starting-point`): blog notes with these tags are listed on the home page. If none, the all-posts page is the home page.
- `-T/--template`: directory whose files (`index.html`, `app.js`, `style.css`, …) override the built-in template.
- `-o/--output`: where the site goes (default `.`). `posts/`, `assets/`, `PageIndex.json` and the template files are written there.

## Rules
- `[[note]]` → link to the post; if the note isn't public the link opens a "this note is not public" error page.
- `![[note]]` → replaced by that note's content (cycles guarded; non-public notes aren't leaked). `![[img.png]]` → image copied to `assets/`.
- Code blocks are left untouched.

Pages are fetched with `fetch()`, so open the site through a web server (GitHub Pages, or `obsidian-publisher serve`).

Full documentation: [doc/](doc/README.md).
