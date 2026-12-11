# `PageIndex.json`

Written to the root of the output directory on every build. It is the only thing the front-end needs to know which pages exist — use it for navigation, search, tag pages and the home page.

## Example

```json
{
  "title": "My Notes",
  "generated": "2026-12-10T19:34:53+00:00",
  "blog_tags": ["website"],
  "home_tags": ["starting-point"],
  "pages": [
    {
      "slug": "blog-builder",
      "title": "Blog-Builder",
      "path": "posts/blog-builder.html",
      "tags": ["starting-point", "website"],
      "description": "Blog builder from my notes",
      "created": "2026-11-29T18:39:24+01:00",
      "updated": "2026-11-29T18:39:24+01:00",
      "home": true,
      "links": ["another-note"]
    }
  ]
}
```

## Fields

Top level:

| Field | Type | Meaning |
|---|---|---|
| `title` | string | `--title` option |
| `generated` | string (ISO 8601, UTC) | Build time |
| `blog_tags` | string[] | `--blog-tag` values (empty = all notes) |
| `home_tags` | string[] | `--home-tag` values |
| `pages` | object[] | One entry per published note, sorted by title |

Page entry:

| Field | Type | Meaning |
|---|---|---|
| `slug` | string | URL-safe id, used in `#/post/<slug>` and the file name |
| `title` | string | Note file name without `.md` |
| `path` | string | HTML fragment, relative to the site root |
| `tags` | string[] | Front matter tags |
| `description` | string | Front matter `description` (empty if absent) |
| `created`, `updated` | string \| null | Front matter values, as strings |
| `home` | bool | Note has one of the home tags → shown on the home page |
| `links` | string[] | Slugs of the public notes this note links to (for graphs / backlinks) |

The HTML at `path` is a **fragment** (no `<html>`, `<head>` or title) meant to be inserted into the template.
