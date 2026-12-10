from __future__ import annotations

import functools
import http.server
from pathlib import Path
from typing import List, Optional

import typer

from .builder import build_site

app = typer.Typer(help="Build a static website from your Obsidian notes.", add_completion=False)


@app.command()
def build(
    vault: Path = typer.Argument(Path("."), help="Obsidian vault path", exists=True, file_okay=False),
    blog_tag: List[str] = typer.Option(
        [], "--blog-tag", "-t", help="Tag(s) marking blog notes. Empty = all notes."
    ),
    home_tag: List[str] = typer.Option(
        ["starting-point"], "--home-tag", "-H", help="Extra tag(s) selecting notes for the home page."
    ),
    template: Optional[Path] = typer.Option(
        None, "--template", "-T", help="Template directory (default: built-in template)."
    ),
    output: Path = typer.Option(Path("."), "--output", "-o", help="Output directory."),
    title: str = typer.Option("Notes", "--title", help="Website title."),
):
    """Generate the static website."""
    try:
        res = build_site(vault, output, blog_tag, home_tag, template, title)
    except FileNotFoundError as e:
        typer.secho(str(e), fg=typer.colors.RED, err=True)
        raise typer.Exit(1)
    typer.secho(
        f"Built {res.posts} posts ({res.home_posts} on home page, {res.assets} assets) -> {res.output}",
        fg=typer.colors.GREEN,
    )
    for w in res.warnings:
        typer.secho(f"warning: {w}", fg=typer.colors.YELLOW, err=True)


@app.command()
def serve(
    directory: Path = typer.Argument(Path("."), help="Built site directory", exists=True, file_okay=False),
    port: int = typer.Option(8000, "--port", "-p"),
):
    """Preview a built site locally."""
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(directory))
    typer.echo(f"Serving {directory} at http://localhost:{port}  (Ctrl+C to stop)")
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as srv:
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    app()
