"""Markdown -> HTML following the rules in `html-generator-rules`.

- `[[note]]`  -> link to the post, or a "not public" link if the note isn't published
- `![[note]]` -> replaced by the (rendered) content of that note
- `![[image.png]]` -> <img>, the file is copied to the output
"""
from __future__ import annotations

import html
import re
from pathlib import Path
from typing import Dict, Set
from urllib.parse import unquote

import markdown

from .vault import Note, Vault, slugify

IMAGE_EXT = {".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".avif"}
WIKILINK = re.compile(r"(!?)\[\[([^\]\|#]+)(?:#([^\]\|]*))?(?:\|([^\]]*))?\]\]")
FENCE = re.compile(r"(^```.*?^```|^~~~.*?^~~~|`[^`\n]+`)", re.DOTALL | re.MULTILINE)
MD_LINK = re.compile(r'(!?)\[([^\]]*)\]\((<[^>]+>|[^)\s]+)(\s+"[^"]*")?\)')
EXTERNAL = re.compile(r"^([a-zA-Z][a-zA-Z0-9+.-]*:|//|#)")
MAX_EMBED_DEPTH = 5


class Renderer:
    def __init__(self, vault: Vault, public: Dict[str, Note]):
        self.vault = vault
        self.public = public  # slug -> Note
        self.assets: Dict[str, Path] = {}  # output name -> source path
        self._md = markdown.Markdown(
            extensions=["extra", "md_in_html", "sane_lists", "toc", "codehilite"],
            extension_configs={"codehilite": {"guess_lang": False, "noclasses": True}},
        )

    # -- public API ----------------------------------------------------
    def render(self, note: Note) -> str:
        text = self._expand(note.body, note, {note.slug}, 0)
        self._md.reset()
        return self._md.convert(text)

    # -- internals -----------------------------------------------------
    def _expand(self, text: str, current: Note, stack: Set[str], depth: int) -> str:
        # Don't touch code blocks/spans: split on them and only transform the rest.
        parts = FENCE.split(text)
        for i in range(0, len(parts), 2):
            parts[i] = WIKILINK.sub(lambda m: self._sub(m, current, stack, depth), parts[i])
            parts[i] = MD_LINK.sub(self._md_link, parts[i])
        return "".join(parts)

    def _sub(self, m: re.Match, current: Note, stack: Set[str], depth: int) -> str:
        embed, target, heading, alias = m.group(1), m.group(2).strip(), m.group(3), m.group(4)
        label = (alias or target).strip()

        if embed:
            suffix = Path(target).suffix.lower()
            if suffix in IMAGE_EXT:
                return self._embed_image(target, label)
            note = self.vault.find(target)
            if note is None or note.slug not in self.public:
                return f'\n\n<p class="not-public">Embedded note “{html.escape(target)}” is not public.</p>\n\n'
            if note.slug in stack or depth >= MAX_EMBED_DEPTH:
                return ""  # avoid cycles
            inner = self._expand(note.body, note, stack | {note.slug}, depth + 1)
            return f'\n\n<div class="embed" markdown="1">\n\n{inner}\n\n</div>\n\n'

        note = self.vault.find(target)
        if note is not None and note.slug in self.public:
            href = f"#/post/{note.slug}" + (f"?h={slugify(heading)}" if heading else "")
            return f'<a class="wikilink" href="{href}">{html.escape(label)}</a>'
        # Non-public: still a link, but it leads to an error page.
        return (
            f'<a class="wikilink not-public" href="#/not-public/{slugify(target)}'
            f'?title={html.escape(target, quote=True)}">{html.escape(label)}</a>'
        )

    def _md_link(self, m: re.Match) -> str:
        """Standard Markdown links to vault notes/images: [text](Note), [text](Note.md#h)."""
        bang, label, raw = m.group(1), m.group(2), m.group(3)
        original = m.group(0)
        target = raw[1:-1] if raw.startswith("<") else raw
        if EXTERNAL.match(target):
            return original
        path, _, heading = target.partition("#")
        path = unquote(path.split("?")[0]).strip()
        if not path:
            return original
        suffix = Path(path).suffix.lower()
        if bang:
            if suffix in IMAGE_EXT and Path(path).name.lower() in self.vault.files:
                return self._embed_image(path, label)
            return original
        if suffix and suffix != ".md":
            return original  # pdf, zip, ... : leave untouched
        heading = unquote(heading)
        note = self.vault.find(path)
        if note is not None and note.slug in self.public:
            href = f"#/post/{note.slug}" + (f"?h={slugify(heading)}" if heading else "")
            return f'<a class="wikilink" href="{href}">{label}</a>'
        name = Path(path).stem if suffix else Path(path).name
        return (
            f'<a class="wikilink not-public" href="#/not-public/{slugify(name)}'
            f'?title={html.escape(name, quote=True)}">{label}</a>'
        )

    def _embed_image(self, target: str, alt: str) -> str:
        src = self.vault.files.get(Path(target).name.lower())
        if src is None:
            return f'<span class="missing">missing image: {html.escape(target)}</span>'
        name = Path(target).name
        self.assets[name] = src
        return f'<img src="assets/{html.escape(name)}" alt="{html.escape(alt)}">'
