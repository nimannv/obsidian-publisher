// Single-page app: loads PageIndex.json, routes on location.hash, fetches post fragments.
const app = document.getElementById("app");
let index = null;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tagLinks = tags => (tags || []).map(t => `<a class="tag" href="#/tags?tag=${encodeURIComponent(t)}">${esc(t)}</a>`).join("");
const item = p => `<li><a href="#/post/${p.slug}">${esc(p.title)}</a><br><small>${esc(p.description)}</small><div>${tagLinks(p.tags)}</div></li>`;

function parseHash() {
  const [path, query = ""] = location.hash.slice(1).split("?");
  return { parts: path.split("/").filter(Boolean), q: new URLSearchParams(query) };
}

function home() {
  const featured = index.pages.filter(p => p.home);
  // Per spec: without a tag page, the home page is the first page.
  if (!featured.length) return tags(new URLSearchParams());
  app.innerHTML = `<h1>${esc(index.title)}</h1><p><a href="#/tags">Browse all posts →</a></p><ul class="post-list">${featured.map(item).join("")}</ul>`;
}

function tags(q) {
  const sel = q.getAll("tag"), text = (q.get("s") || "").toLowerCase();
  const counts = {};
  index.pages.forEach(p => p.tags.forEach(t => counts[t] = (counts[t] || 0) + 1));
  const all = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));
  // Clicking a tag toggles it in the selection; posts must have all selected tags. Search text is kept.
  const href = t => {
    const n = new URLSearchParams();
    (t ? (sel.includes(t) ? sel.filter(x => x !== t) : [...sel, t]) : []).forEach(x => n.append("tag", x));
    if (q.get("s")) n.set("s", q.get("s"));
    return "#/tags" + (n.toString() ? "?" + n : "");
  };
  const filter = `<div class="tag-filter" role="group" aria-label="Filter by tags">
    <a class="tag${sel.length ? "" : " active"}" href="${href(null)}">${sel.length ? "clear" : "all"} <span class="count">${index.pages.length}</span></a>
    ${all.map(t => `<a class="tag${sel.includes(t) ? " active" : ""}" aria-pressed="${sel.includes(t)}" href="${href(t)}">${esc(t)} <span class="count">${counts[t]}</span></a>`).join("")}</div>`;
  const list = index.pages.filter(p =>
    sel.every(t => p.tags.includes(t)) &&
    (!text || (p.title + " " + p.description + " " + p.tags.join(" ")).toLowerCase().includes(text)));
  app.innerHTML = `<h1>${sel.length ? "Tags: " + sel.map(esc).join(", ") : "All posts"}</h1>
    <input type="search" id="search" placeholder="Search…" value="${esc(q.get("s") || "")}">
    ${filter}
    <ul class="post-list">${list.map(item).join("") || "<li>No posts.</li>"}</ul>`;
  const box = document.getElementById("search");
  box.addEventListener("input", () => {
    const n = new URLSearchParams(q); n.set("s", box.value);
    history.replaceState(null, "", "#/tags?" + n); tags(n);
    const b = document.getElementById("search"); b.focus(); b.setSelectionRange(b.value.length, b.value.length);
  });
}

async function post(slug, q) {
  const page = index.pages.find(p => p.slug === slug);
  if (!page) return error("Page not found", "There is no such page.");
  const res = await fetch(page.path);
  if (!res.ok) return error("Could not load page", res.statusText);
  document.title = page.title + " – " + index.title;
  app.innerHTML = `<article><h1>${esc(page.title)}</h1><div class="meta">${tagLinks(page.tags)}</div>${await res.text()}</article>`;
  const h = q.get("h"); if (h) document.getElementById(h)?.scrollIntoView();
}

function error(title, msg) { app.innerHTML = `<div class="error"><h2>${esc(title)}</h2><p>${esc(msg)}</p><a href="#/">Back home</a></div>`; }

async function route() {
  const { parts, q } = parseHash();
  window.scrollTo(0, 0);
  if (!parts.length) return home();
  if (parts[0] === "tags") return tags(q);
  if (parts[0] === "post") return post(parts[1], q);
  if (parts[0] === "not-public") return error("This note is not public", `“${q.get("title") || parts[1]}” is not published on this website.`);
  error("Not found", "Unknown route.");
}

fetch("PageIndex.json").then(r => r.json()).then(j => {
  index = j;
  document.title = j.title;
  document.getElementById("site-title").textContent = j.title;
  window.addEventListener("hashchange", route);
  route();
}).catch(e => error("Failed to load site", String(e)));
