// Single post: title, dates, tags, content and "Linked from" (backlinks).
import { site } from "../data.js";
import { tagList, postList } from "../components.js";
import { esc, formatDate } from "../utils.js";
import { errorView } from "./error.js";

export async function postView(app, { parts, q }) {
  const page = site.bySlug.get(parts[1]);
  if (!page) return errorView(app, "Page not found", "There is no such page.");

  const res = await fetch(page.path);
  if (!res.ok) return errorView(app, "Could not load page", res.statusText);
  const html = await res.text();

  const backlinks = site.backlinks.get(page.slug) || [];
  document.title = `${page.title} – ${site.index.title}`;

  app.innerHTML = `
    <article class="post">
      <header class="post-header">
        <h1>${esc(page.title)}</h1>
        <div class="post-meta">${dates(page)}${tagList(page.tags)}</div>
      </header>
      <div class="post-body">${html}</div>
    </article>
    ${backlinks.length ? `
    <aside class="section backlinks">
      <h2>Linked from</h2>
      ${postList(backlinks)}
    </aside>` : ""}`;

  const heading = q.get("h");
  if (heading) document.getElementById(heading)?.scrollIntoView();
}

function dates(page) {
  const created = formatDate(page.created), updated = formatDate(page.updated);
  if (!created && !updated) return "";
  if (updated && updated !== created) return `<time>${created ? `${created} · ` : ""}updated ${updated}</time>`;
  return `<time>${created || updated}</time>`;
}
