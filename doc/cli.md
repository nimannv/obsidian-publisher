# CLI reference

The CLI is built with [Typer](https://typer.tiangolo.com/) (`obsidian_publisher/cli.py`). Run `obsidian-publisher --help` or `obsidian-publisher <command> --help` at any time.

## `build`

```
obsidian-publisher build [VAULT] [OPTIONS]
```

| Argument / option | Default | Description |
|---|---|---|
| `VAULT` | `.` | Path of the Obsidian vault. Must be an existing directory. |
| `-t`, `--blog-tag TEXT` | *(none)* | Tag that marks a note as public. Repeat for several tags (`-t blog -t website`); a note needs **any** of them. If omitted, **all notes** are published. |
| `-H`, `--home-tag TEXT` | `starting-point` | Among the blog notes, those with any of these tags are listed on the home page. Repeatable. |
| `-T`, `--template PATH` | built-in | Directory with template files that override the built-in template (see [templates.md](templates.md)). |
| `-o`, `--output PATH` | `.` | Directory where the website is written. Created if missing. |
| `--title TEXT` | `Notes` | Website title, stored in `PageIndex.json` and shown in the header. |

Tag matching:
- case-insensitive, a leading `#` is ignored (`#blog` = `blog`);
- nested tags match their parent: `-t blog` also matches `blog/python`.

Exit codes: `0` success, `1` template directory not found.

### Examples

```bash
# Publish everything tagged "website", home page shows "starting-point" notes
obsidian-publisher build ~/vault -t website -o ~/site

# Two blog tags, custom home tag, custom template
obsidian-publisher build ~/vault -t blog -t public -H featured -T ./my-template -o ./site

# Publish the whole vault (no tag filter) from inside it
cd ~/vault && obsidian-publisher build -o ./_site
```

## `serve`

```
obsidian-publisher serve [DIRECTORY] [-p PORT]
```

| Argument / option | Default | Description |
|---|---|---|
| `DIRECTORY` | `.` | A directory produced by `build`. |
| `-p`, `--port INT` | `8000` | Port to listen on (bound to `127.0.0.1` only). |

A thin wrapper around Python's `http.server`, for local preview only. Stop with `Ctrl+C`.
