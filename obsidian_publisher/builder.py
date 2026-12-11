"""Build the static site: HTML fragments + PageIndex.json + SPA template."""
from __future__ import annotations

import json
import re
import shutil
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from .render import Renderer
from .vault import Vault, has_any_tag

DEFAULT_TEMPLATE = Path(__file__).parent / "default_template"
POST_LINK = re.compile(r'href="#/post/([^"?#]+)')


@dataclass
class BuildResult:
    posts: int = 0
    home_posts: int = 0
    assets: int = 0
    output: Optional[Path] = None
    warnings: List[str] = field(default_factory=list)


def build_site(
    vault_path: Path,
    output: Path,
    blog_tags: List[str],
    home_tags: List[str],
    template: Optional[Path] = None,
    title: str = "Notes",
) -> BuildResult:
    output = output.resolve()
    vault = Vault.load(vault_path, exclude=[output])
    notes = vault.public_notes(blog_tags)
    public = {n.slug: n for n in notes}
    result = BuildResult(output=output)

    # Fresh generated content (keep anything else the user has in the output dir).
    posts_dir = output / "posts"
    if posts_dir.exists():
        shutil.rmtree(posts_dir)
    posts_dir.mkdir(parents=True)

    # Template: default files first, then user's template overrides them.
    _copy_tree(DEFAULT_TEMPLATE, output)
    if template:
        if not template.is_dir():
            raise FileNotFoundError(f"Template directory not found: {template}")
        _copy_tree(template, output)

    renderer = Renderer(vault, public)
    pages = []
    for note in sorted(notes, key=lambda n: n.title.lower()):
        body = renderer.render(note)
        (posts_dir / f"{note.slug}.html").write_text(body, encoding="utf-8")
        # Outgoing links to other public notes (used by templates for graphs/backlinks).
        links = sorted({s for s in POST_LINK.findall(body) if s in public and s != note.slug})
        is_home = bool(home_tags) and has_any_tag(note.tags, home_tags)
        pages.append(
            {
                "slug": note.slug,
                "title": note.title,
                "path": f"posts/{note.slug}.html",
                "tags": note.tags,
                "description": note.description,
                "created": note.meta.get("created"),
                "updated": note.meta.get("updated"),
                "home": is_home,
                "links": links,
            }
        )
    if len({p["slug"] for p in pages}) != len(pages):
        result.warnings.append("duplicate slugs detected")

    assets_dir = output / "assets"
    for name, src in renderer.assets.items():
        assets_dir.mkdir(exist_ok=True)
        shutil.copy2(src, assets_dir / name)

    index = {
        "title": title,
        "generated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "blog_tags": blog_tags,
        "home_tags": home_tags,
        "pages": pages,
    }
    (output / "PageIndex.json").write_text(
        json.dumps(index, indent=2, ensure_ascii=False, default=str), encoding="utf-8"
    )
    (output / ".nojekyll").touch()

    result.posts = len(pages)
    result.home_posts = sum(p["home"] for p in pages)
    result.assets = len(renderer.assets)
    return result


def _copy_tree(src: Path, dst: Path) -> None:
    for p in src.rglob("*"):
        if p.is_file() and "__pycache__" not in p.parts:
            target = dst / p.relative_to(src)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, target)
