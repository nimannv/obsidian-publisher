# my_template

A personal-blog template for obsidian-publisher: home page with your name, your links and your featured posts as cards; a floating graph of all posts in the background; a connections graph on each post.

```bash
obsidian-publisher build ~/vault -t website -T templates/my_template -o ./site
obsidian-publisher serve ./site
```

> Uses ES modules, so open it through a web server (`serve`, GitHub Pages, …), not `file://`.

## What to edit

| I want to change… | Edit |
|---|---|
| Name, bio, avatar, links, nav, starfield/graph settings | `config.js` |
| Colours, fonts, page width | `css/theme.css` |
| Layout / component styles | `css/style.css` |
| A page | `js/views/<page>.js` |
| Add a page | create `js/views/x.js`, register it in `routes` in `js/main.js` |

## Files

```
index.html          page shell (header, <main id="app">, footer)
config.js           your settings
css/theme.css       design tokens (light + dark)
css/style.css       layout and components
js/main.js          startup, header/footer, router
js/data.js          loads PageIndex.json, builds backlinks
js/components.js    shared HTML snippets (post card, tags, profile, links)
js/graph.js         interactive graph (canvas, no dependencies): post sidebar
js/background.js    floating starfield of all posts behind every page
js/breadcrumb.js    back button + breadcrumb trail
js/theme.js         light/dark toggle
js/utils.js         small helpers
images/me.jpg       your profile picture (set in config.js)
js/views/home.js    home: profile + home-tag posts as cards
js/views/posts.js   all posts: search + multi-tag filter
js/views/post.js    single post + connections graph
js/views/error.js   error pages
```

## Routes

| Hash | Page |
|---|---|
| `#/` | Home |
| `#/tags?tag=a&tag=b&s=text` | All posts, filtered |
| `#/post/<slug>?h=<heading>` | Post |
| `#/not-public/<slug>?title=…` | "Not public" error |

The graphs use the `links` field of `PageIndex.json` (links between public notes).
