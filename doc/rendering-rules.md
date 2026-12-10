# Rendering rules

Implemented in `obsidian_publisher/render.py`. Each public note is converted in two passes:

1. **Wikilink pass** – Obsidian syntax (`[[...]]`, `![[...]]`) is rewritten. Code blocks (```` ``` ````, `~~~`) and inline code (`` `...` ``) are skipped, so syntax examples stay literal.
2. **Markdown pass** – Python-Markdown with the extensions `extra` (tables, fenced code, footnotes, attribute lists, …), `md_in_html`, `sane_lists`, `toc` (headings get `id`s) and `codehilite` (inline-styled syntax highlighting when Pygments is installed).

The YAML front matter is removed and never rendered; the note title is added by the template.

## Links: `[[note]]`

| Syntax | Target is public | Target is not public / doesn't exist |
|---|---|---|
| `[[Note]]` | `<a class="wikilink" href="#/post/note">Note</a>` | `<a class="wikilink not-public" href="#/not-public/note?title=Note">Note</a>` |
| `[[Note\|text]]` | same, label `text` | same, label `text` |
| `[[Note#Heading]]` | `href="#/post/note?h=heading"` – the SPA scrolls to the heading | as above |

Clicking a not-public link shows the error page **"This note is not public"** – the link is kept (as required by the spec) but no content is leaked. Not-public links are styled grey/dotted by the default CSS.

Targets are resolved by file name, case-insensitive, like Obsidian: `[[blog builder]]`, `[[Blog Builder.md]]` and `[[folder/Blog Builder]]` all resolve to `Blog Builder.md`.

## Standard Markdown links: `[text](Note)`

Links whose target is a vault note are treated exactly like wikilinks: `[rules](html-generator-rules)`, `[x](Note.md)`, `[x](folder/My%20Note.md#Heading)` and `[x](<My Note>)` all resolve by file name (extension optional, URL-encoding decoded). Public target → `#/post/<slug>`; non-public or unknown target → the "not public" link. Left untouched: external URLs (`https:`, `mailto:`…), `#anchors`, and links to other file types (`.pdf`, …). `![alt](image.png)` for an image in the vault is copied to `assets/`.

## Embeds: `![[note]]`

- Embedding a **public** note replaces the embed with the note's content (wrapped in `<div class="embed">`). It is not a link.
- Embeds are recursive (an embedded note can embed others) up to depth 5; cycles (`A` embeds `B` embeds `A`) are cut silently.
- Wikilinks inside embedded content follow the same rules.
- Embedding a **non-public** note renders `<p class="not-public">Embedded note “X” is not public.</p>` – its content is never included.

## Images: `![[image.png]]`

Extensions: `png jpg jpeg gif svg webp avif`.

- The file is looked up anywhere in the vault by file name and copied to `output/assets/`.
- Rendered as `<img src="assets/image.png" alt="image.png">`; `![[image.png|caption]]` sets the alt text.
- Missing files render `<span class="missing">missing image: …</span>`.

Standard Markdown links/images (`[text](url)`, `![alt](url)`) are passed through untouched.

## Known limitations
- `![[Note#Heading]]` embeds the whole note, not just that section.
- Block references (`[[Note#^block]]`), Dataview, callouts (`> [!note]`) and other plugin syntax are rendered as plain Markdown.
- Two notes with the same file name in different folders: only one is published.
