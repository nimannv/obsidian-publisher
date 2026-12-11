# Templates

A template is a directory of static files copied to the output root. The built-in one lives in `obsidian_publisher/default_template/`.

## Default template

| File | Role |
|---|---|
| `index.html` | Page shell: header (`#site-title`, nav) and `<main id="app">` |
| `app.js` | The single-page app (plain JavaScript, no build step) |
| `style.css` | Styles, with automatic dark mode (`prefers-color-scheme`) |

### Routes

| Hash | Page |
|---|---|
| `#/` | **Home**: site title, link to all posts, and posts with `home: true`. If no page has `home: true`, the all-posts page is shown instead (spec: “if the home page doesn't exist, the tag page is the first page”). |
| `#/tags` | **All posts / tag page**: search box (title, description, tags), tag cloud, post list |
| `#/tags?tag=x` | Posts with tag `x` |
| `#/tags?s=text` | Search results |
| `#/post/<slug>` | **Post page**: fetches `posts/<slug>.html`, shows title + tags; `?h=<id>` scrolls to a heading |
| `#/not-public/<slug>?title=…` | Error: “This note is not public” |
| anything else | “Not found” |

### CSS classes produced by the renderer

| Class | Element |
|---|---|
| `a.wikilink` | Link to a public note |
| `a.wikilink.not-public` | Link to a non-public note |
| `div.embed` | Content of an embedded note |
| `p.not-public` | Placeholder for an embedded non-public note |
| `span.missing` | Missing image |

## Custom templates

### Bundled example: `templates/my_template`

A personal-blog template (home page with your name, links and an interactive notes graph; multi-tag filtering; backlinks; light/dark toggle). Edit `config.js` for your details. See [its README](../templates/my_template/README.md).

```bash
obsidian-publisher build ~/vault -t website -T templates/my_template -o ./site
```

### Your own

```bash
obsidian-publisher build ~/vault -t website -T ./my-template -o ./site
```

The **default template is copied first, then your directory on top**. So you can:
- override just one file (e.g. only `style.css`),
- replace everything (`index.html` + `app.js` + …),
- add files (favicon, fonts, `CNAME`, images, subfolders).

Requirements for a fully custom front-end (React, Vue, …):
1. Ship pre-built static files (run your JS bundler yourself; obsidian-publisher only copies files).
2. Fetch `PageIndex.json` (format: [page-index.md](page-index.md)) and the `path` of each page.
3. Handle the link formats the renderer emits: `#/post/<slug>[?h=<heading-id>]` and `#/not-public/<slug>?title=…`. Image paths are `assets/<file>`, relative to the site root.

Minimal custom `app.js` skeleton:

```js
const index = await (await fetch("PageIndex.json")).json();
async function show(slug) {
  const page = index.pages.find(p => p.slug === slug);
  document.querySelector("#app").innerHTML = await (await fetch(page.path)).text();
}
```
