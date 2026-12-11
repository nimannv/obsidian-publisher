import json

from obsidian_publisher.builder import build_site


def make_vault(tmp_path):
    v = tmp_path / "vault"
    v.mkdir()
    (v / "A.md").write_text("---\ntags: [blog, starting-point]\ndescription: first\n---\nHi [[B]] [[Secret|x]]\n\n![[B]]\n")
    (v / "B.md").write_text("---\ntags:\n  - blog\n---\nBee content\n")
    (v / "Secret.md").write_text("---\ntags: [private]\n---\nhidden\n")
    return v


def test_build(tmp_path):
    v = make_vault(tmp_path)
    out = tmp_path / "site"
    res = build_site(v, out, ["blog"], ["starting-point"])
    assert res.posts == 2 and res.home_posts == 1
    idx = json.loads((out / "PageIndex.json").read_text())
    assert {p["slug"] for p in idx["pages"]} == {"a", "b"}
    links = {p["slug"]: p["links"] for p in idx["pages"]}
    assert links == {"a": ["b"], "b": []}  # non-public "Secret" is not a link
    a = (out / "posts" / "a.html").read_text()
    assert 'href="#/post/b"' in a
    assert "not-public" in a and "hidden" not in a
    assert "Bee content" in a  # embed expanded
    assert (out / "index.html").exists()


def test_markdown_links(tmp_path):
    v = tmp_path / "v"
    v.mkdir()
    (v / "Main.md").write_text(
        "---\ntags: [blog]\n---\n[rules](html-generator-rules) [md](My%20Note.md#Sec) "
        "[ext](https://x.com) [gone](Secret) [anchor](#top) [pdf](f.pdf)\n"
    )
    (v / "html-generator-rules.md").write_text("---\ntags: [blog]\n---\nr\n")
    (v / "My Note.md").write_text("---\ntags: [blog]\n---\nm\n")
    (v / "Secret.md").write_text("---\ntags: [x]\n---\ns\n")
    out = tmp_path / "o"
    build_site(v, out, ["blog"], [])
    h = (out / "posts" / "main.html").read_text()
    assert 'href="#/post/html-generator-rules">rules<' in h
    assert 'href="#/post/my-note?h=sec">md<' in h
    assert 'href="https://x.com"' in h and 'href="f.pdf"' in h and 'href="#top"' in h
    assert "not-public" in h and "s\n" not in h


def test_no_tag_means_all(tmp_path):
    v = make_vault(tmp_path)
    res = build_site(v, tmp_path / "o", [], [])
    assert res.posts == 3
