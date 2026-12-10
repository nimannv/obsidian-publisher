"""Reading an Obsidian vault: find notes, parse front matter, filter by tags."""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, Iterable, List, Optional

import yaml

SKIP_DIRS = {".obsidian", ".git", ".trash", "node_modules"}
FRONT_MATTER = re.compile(r"\A---\s*\n(.*?)\n---\s*(?:\n|\Z)", re.DOTALL)


def slugify(text: str) -> str:
    text = re.sub(r"[^\w\s-]", "", text.strip().lower())
    return re.sub(r"[\s_]+", "-", text).strip("-") or "note"


def _stringify(value) -> Optional[str]:
    return None if value is None else str(value)


@dataclass
class Note:
    path: Path
    title: str
    slug: str
    tags: List[str]
    meta: dict
    body: str

    @property
    def description(self) -> str:
        return self.meta.get("description") or ""


def _normalize_tags(raw) -> List[str]:
    if raw is None:
        return []
    if isinstance(raw, str):
        raw = re.split(r"[,\s]+", raw)
    return [str(t).lstrip("#").strip() for t in raw if str(t).strip()]


def parse_note(path: Path) -> Note:
    text = path.read_text(encoding="utf-8")
    meta: dict = {}
    m = FRONT_MATTER.match(text)
    if m:
        try:
            loaded = yaml.safe_load(m.group(1))
            meta = loaded if isinstance(loaded, dict) else {}
        except yaml.YAMLError:
            meta = {}
        text = text[m.end():]
    meta = {k: (v.isoformat() if hasattr(v, "isoformat") else v) for k, v in meta.items()}
    return Note(
        path=path,
        title=path.stem,
        slug=slugify(path.stem),
        tags=_normalize_tags(meta.get("tags")),
        meta=meta,
        body=text,
    )


def has_any_tag(note_tags: Iterable[str], wanted: Iterable[str]) -> bool:
    """True if a note tag equals a wanted tag or is nested below it (a/b under a)."""
    wanted = [w.lstrip("#").lower() for w in wanted]
    for t in note_tags:
        t = t.lower()
        if any(t == w or t.startswith(w + "/") for w in wanted):
            return True
    return False


@dataclass
class Vault:
    root: Path
    notes: Dict[str, Note] = field(default_factory=dict)  # lowercase title -> note
    files: Dict[str, Path] = field(default_factory=dict)  # lowercase filename -> non-md file

    @classmethod
    def load(cls, root: Path, exclude: Iterable[Path] = ()) -> "Vault":
        root = root.resolve()
        excluded = [Path(e).resolve() for e in exclude]
        vault = cls(root=root)
        for p in sorted(root.rglob("*")):
            rel_parts = p.relative_to(root).parts
            if any(part in SKIP_DIRS for part in rel_parts) or not p.is_file():
                continue
            if any(e == p or e in p.parents for e in excluded):
                continue
            if p.suffix.lower() == ".md":
                note = parse_note(p)
                vault.notes.setdefault(note.title.lower(), note)
            else:
                vault.files.setdefault(p.name.lower(), p)
        return vault

    def find(self, name: str) -> Optional[Note]:
        name = name.strip()
        if name.lower().endswith(".md"):
            name = name[:-3]
        name = name.split("/")[-1]
        return self.notes.get(name.lower())

    def public_notes(self, blog_tags: List[str]) -> List[Note]:
        if not blog_tags:
            return list(self.notes.values())
        return [n for n in self.notes.values() if has_any_tag(n.tags, blog_tags)]
