# obsidian-publisher

Turn your Obsidian notes into a static website. Pick the notes to share by tagging them, run one command, and you get a site you can host anywhere (GitHub Pages, Netlify, any static host).

- **You choose what's public:** only notes with your blog tag are published.
- **Obsidian syntax works:** `[[links]]`, `![[embeds]]` and `![[images.png]]` are all converted.
- **Private notes stay private:** a link to an unpublished note opens a "this note is not public" page and never shows its content.
- **Nothing to compile:** the site is plain HTML, CSS and JavaScript, with search, tag filtering and dark mode.
- **Templates:** use the built-in one, the bundled `my_template` (profile, featured posts as cards, graphs of your notes), or your own.

---

## Install

Requires Python 3.9+.

```bash
git clone <this-repo> obsidian-publisher
cd obsidian-publisher
python3 -m venv .venv
source .venv/bin/activate
pip install -U pip && pip install -e .
```

Check that it works:

```bash
obsidian-publisher --help
```

> [!TIP]
> If you see `command not found`, activate the virtualenv first (`source .venv/bin/activate`) or call `.venv/bin/obsidian-publisher` directly.

---

## How to use

### 1. Tag the notes you want to publish

Add a tag in the note's front matter. Here the tag is `website`:

```markdown
---
tags:
  - website
description: A short summary shown in post lists
---
This note links to [[Another Note]] and shows an image: ![[diagram.png]]
```

Notes **without** the tag are not published.

### 2. Build the site

```bash
obsidian-publisher build ~/my-vault -t website -o ~/my-blog
```

```
Built 12 posts (2 on home page, 3 assets) -> /Users/you/my-blog
```

### 3. Preview it

```bash
obsidian-publisher serve ~/my-blog
```

Open http://localhost:8000.

> [!IMPORTANT]
> Opening `index.html` by double-clicking it won't work: the site loads its pages with `fetch()`, which needs a web server. Use `serve` locally.

### 4. Publish it

Build straight into your GitHub Pages repository, then push:

```bash
obsidian-publisher build ~/my-vault -t website -o ~/git/you.github.io
cd ~/git/you.github.io
git add . && git commit -m "Update blog" && git push
```

Other files in the output folder (`.git`, `CNAME`, …) are left untouched.

---

## Examples

**Publish every note in the vault** (no tag filter):

```bash
obsidian-publisher build ~/my-vault -o ~/my-blog
```

**Publish notes that have any of several tags:**

```bash
obsidian-publisher build ~/my-vault -t blog -t website -o ~/my-blog
```

**Set the site title:**

```bash
obsidian-publisher build ~/my-vault -t website -o ~/my-blog --title "Jane's Notes"
```

**Choose which posts appear on the home page.** Published notes that also have the tag `starting-point` (the default) are featured on the home page. To use a different tag:

```bash
obsidian-publisher build ~/my-vault -t website -H featured -o ~/my-blog
```

```markdown
---
tags: [website, featured]
---
```

**Use the bundled personal template** (your name, your links, featured post cards, and graphs of your notes):

```bash
obsidian-publisher build ~/my-vault -t website -T templates/my_template -o ~/my-blog
```

Then put your name and links in [`templates/my_template/config.js`](templates/my_template/config.js).

**Change only the styling.** Create a folder containing just a `style.css`. The rest of the default template is kept:

```bash
mkdir my-style && cp obsidian_publisher/default_template/style.css my-style/
# edit my-style/style.css, then:
obsidian-publisher build ~/my-vault -t website -T my-style -o ~/my-blog
```

**Preview on another port:**

```bash
obsidian-publisher serve ~/my-blog -p 8001
```

---

## Options

| Option | Default | What it does |
|---|---|---|
| `VAULT` | `.` | Path to your Obsidian vault |
| `-t`, `--blog-tag` | *(all notes)* | Publish notes with this tag. Repeatable; a note needs any one of them. Nested tags count: `blog/tech` matches `blog`. |
| `-H`, `--home-tag` | `starting-point` | Published notes with this tag are listed on the home page. Repeatable. If no note has it, the default template shows all posts instead (`my_template` then lists no posts on the home page). |
| `-T`, `--template` | built-in | Folder whose files replace or add to the built-in template |
| `-o`, `--output` | `.` | Where to write the website |
| `--title` | `Notes` | Website title |

Full reference: [doc/cli.md](doc/cli.md).

---

## How notes are converted

| In your note | On the website |
|---|---|
| `[[Note]]`, `[[Note\|label]]`, `[text](Note.md)` | Link to that post |
| `[[Note#Heading]]` | Link that scrolls to the heading |
| Link to a note that isn't published | Link to a "this note is not public" page |
| `![[Note]]` | That note's content, inserted in place |
| `![[image.png]]` | The image, copied to `assets/` |
| Code blocks | Left exactly as written |

Details and limitations: [doc/rendering-rules.md](doc/rendering-rules.md).

---

## What gets generated

```
my-blog/
├── index.html        # the site (from the template)
├── PageIndex.json    # list of published pages, their tags and links
├── posts/            # one HTML file per note
├── assets/           # images used by your notes
└── ...               # other template files (CSS, JS)
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `command not found: obsidian-publisher` | Activate `.venv`, or use `.venv/bin/obsidian-publisher` |
| Blank page / "Failed to load site" | Open it through `serve` or a web server, not `file://` |
| A note is missing | It's missing the blog tag, or another note has the same file name |
| `Address already in use` | Use another port: `serve ~/my-blog -p 8001` |

---

## Documentation

- [Getting started](doc/getting-started.md): install, build, deploy
- [CLI reference](doc/cli.md)
- [Templates](doc/templates.md): customise the site or write your own
- [PageIndex.json format](doc/page-index.md)
- [Architecture](doc/architecture.md) and [Development](doc/development.md)
