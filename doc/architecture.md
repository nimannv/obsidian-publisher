# Architecture

## Repository layout

```
obsidian-publisher/
├── pyproject.toml                 # package metadata, deps, `obsidian-publisher` entry point
├── obsidian_publisher/
│   ├── cli.py                     # Typer app: `build`, `serve`
│   ├── builder.py                 # orchestrates a build, writes output
│   ├── vault.py                   # scans the vault, parses notes, tag filtering
│   ├── render.py                  # Markdown + wikilinks -> HTML
│   └── default_template/          # built-in SPA (index.html, app.js, style.css)
├── tests/test_build.py
└── doc/                           # this documentation
```

Dependencies: `typer` (CLI), `markdown` (Python-Markdown), `pyyaml` (front matter).

## Modules

### `vault.py`
- **`parse_note(path) -> Note`** – reads a `.md` file, splits off the YAML front matter, normalises `tags` (list or comma/space-separated string, `#` stripped). Dates in front matter are converted to ISO strings so they're JSON-serialisable.
- **`Note`** – `path`, `title` (file name without `.md`), `slug`, `tags`, `meta` (all front matter), `body`; `description` property.
- **`slugify(text)`** – lowercase, drops punctuation, spaces/underscores → `-`. `Blog Builder.md` → `blog-builder`.
- **`has_any_tag(note_tags, wanted)`** – tag matching incl. nested tags.
- **`Vault.load(root, exclude)`** – walks the vault recursively, skipping `.obsidian`, `.git`, `.trash`, `node_modules` and the excluded paths (the output dir). Builds two lookup tables:
  - `notes`: lowercase note title → `Note` (Obsidian resolves links by file name, so folders don't matter; on duplicates the first one alphabetically by path wins),
  - `files`: lowercase file name → path for non-Markdown files (images).
- **`Vault.find(name)`** – resolves a wikilink target (`Note`, `Note.md`, `folder/Note`).
- **`Vault.public_notes(blog_tags)`** – the notes to publish.

### `render.py`
`Renderer(vault, public)` converts one note at a time. It first rewrites wikilinks/embeds into HTML/Markdown, then runs Python-Markdown. It collects referenced images in `renderer.assets` for the builder to copy. Details in [rendering-rules.md](rendering-rules.md).

### `builder.py`
`build_site(vault_path, output, blog_tags, home_tags, template, title) -> BuildResult`

### `cli.py`
Parses options, calls `build_site`, prints a summary; `serve` runs `ThreadingHTTPServer`.

## Build flow

```mermaid
sequenceDiagram
  participant CLI as cli.build
  participant B as builder.build_site
  participant V as Vault
  participant R as Renderer
  participant FS as Output dir
  CLI->>B: options
  B->>V: Vault.load(vault, exclude=[output])
  V-->>B: notes + files
  B->>V: public_notes(blog_tags)
  B->>FS: recreate posts/
  B->>FS: copy default template, then user template on top
  loop each public note (sorted by title)
    B->>R: render(note)
    R-->>B: HTML fragment
    B->>FS: posts/slug.html
  end
  B->>FS: copy collected images to assets/
  B->>FS: PageIndex.json, .nojekyll
  B-->>CLI: BuildResult (counts, warnings)
```

## Runtime (in the browser)

The generated site is a static single-page app, no server logic:

1. `index.html` loads `app.js`.
2. `app.js` fetches `PageIndex.json`.
3. Routing uses the URL hash (`#/`, `#/tags`, `#/post/<slug>`, `#/not-public/<slug>`), so it works on any static host without rewrite rules.
4. On `#/post/<slug>` it fetches `posts/<slug>.html` and injects it into the page.

See [templates.md](templates.md).

## Design decisions
- **HTML fragments + index instead of full pages**: posts are rendered once at build time; the SPA provides layout, navigation and search, and a template change never requires re-rendering content.
- **Hash routing**: GitHub Pages has no server-side rewrites.
- **Privacy first**: non-public notes are never rendered, embedded or listed — a link to them only reveals the note's *title* (in the link), never content.
- **No JS build step**: the default template is plain JavaScript so the tool has no Node dependency. Any framework (e.g. React) can be used in a custom template as long as it reads `PageIndex.json`.
