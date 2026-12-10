# obsidian-publisher documentation

obsidian-publisher turns the **public** notes of an Obsidian vault (selected by tags) into a static website that can be hosted anywhere, e.g. GitHub Pages.

| Document | What it covers |
|---|---|
| [getting-started.md](getting-started.md) | Install, first build, preview, deploy to GitHub Pages |
| [cli.md](cli.md) | Every command and option |
| [architecture.md](architecture.md) | How the code is organised and how a build flows |
| [rendering-rules.md](rendering-rules.md) | How Markdown / wikilinks / embeds become HTML |
| [page-index.md](page-index.md) | The `PageIndex.json` format |
| [templates.md](templates.md) | The single-page app and writing your own template |
| [development.md](development.md) | Dev setup, tests, extending the project |

## In one picture

```mermaid
flowchart LR
  V["Obsidian vault (.md notes)"] --> F{"has blog tag?"}
  F -- yes --> R["Renderer: Markdown + wikilinks to HTML"]
  F -- no --> X["ignored (not public)"]
  R --> P["posts/slug.html"]
  R --> A["assets/ (images)"]
  R --> J["PageIndex.json"]
  T["Template: index.html, app.js, style.css"] --> O["Output directory"]
  P --> O
  A --> O
  J --> O
  O --> B["Browser: SPA reads PageIndex.json and fetches posts"]
```

## Output layout

```
output/
├── index.html        # single-page app shell (from the template)
├── app.js            # SPA logic (from the template)
├── style.css         # styles (from the template)
├── PageIndex.json    # list of all published pages + metadata
├── posts/
│   ├── my-note.html  # HTML fragment per note (no <html>/<body>)
│   └── ...
├── assets/           # embedded images copied from the vault
└── .nojekyll         # tells GitHub Pages to serve files as-is
```
