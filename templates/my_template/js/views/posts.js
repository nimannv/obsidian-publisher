// All posts: search + multi-tag filter (posts must have every selected tag).
import { site, newestFirst } from "../data.js";
import { postList } from "../components.js";
import { esc } from "../utils.js";

export function postsView(app, { q }) {
  const selected = q.getAll("tag");
  const search = q.get("s") || "";

  const matches = site.pages
    .filter((p) => selected.every((t) => p.tags.includes(t)))
    .filter((p) => matchesSearch(p, search))
    .sort(newestFirst);

  app.innerHTML = `
    <h1>${selected.length ? `Tags: ${selected.map(esc).join(", ")}` : "All posts"}</h1>
    <input type="search" id="search" placeholder="Search titles, descriptions, tags…" value="${esc(search)}">
    ${tagFilter(selected, search)}
    <p class="hint">${matches.length} of ${site.pages.length} posts</p>
    ${postList(matches, "No posts match.")}`;

  // Live search: update the URL and re-render, keeping the cursor in the box.
  const box = document.getElementById("search");
  box.addEventListener("input", () => {
    const next = new URLSearchParams(q);
    box.value ? next.set("s", box.value) : next.delete("s");
    history.replaceState(null, "", `#/tags?${next}`);
    postsView(app, { q: next });
    const b = document.getElementById("search");
    b.focus();
    b.setSelectionRange(b.value.length, b.value.length);
  });
}

function matchesSearch(page, text) {
  if (!text) return true;
  const haystack = `${page.title} ${page.description} ${page.tags.join(" ")}`.toLowerCase();
  return haystack.includes(text.toLowerCase());
}

/** Tag chips with counts; clicking toggles a tag in the selection. */
function tagFilter(selected, search) {
  const counts = {};
  for (const p of site.pages) for (const t of p.tags) counts[t] = (counts[t] || 0) + 1;
  const tags = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));

  const href = (nextTags) => {
    const n = new URLSearchParams();
    nextTags.forEach((t) => n.append("tag", t));
    if (search) n.set("s", search);
    return `#/tags${n.toString() ? `?${n}` : ""}`;
  };
  const toggle = (t) => (selected.includes(t) ? selected.filter((x) => x !== t) : [...selected, t]);

  const chip = (label, count, url, active) =>
    `<a class="tag${active ? " active" : ""}" aria-pressed="${active}" href="${url}">${label} <span class="count">${count}</span></a>`;

  return `
    <div class="tag-filter" role="group" aria-label="Filter by tags">
      ${chip(selected.length ? "clear" : "all", site.pages.length, href([]), !selected.length)}
      ${tags.map((t) => chip(esc(t), counts[t], href(toggle(t)), selected.includes(t))).join("")}
    </div>`;
}
