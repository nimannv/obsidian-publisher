// Single post: title, dates, tags, content and a sidebar graph of its connections.
import config from "../../config.js";
import { site } from "../data.js";
import { tagList } from "../components.js";
import { renderGraph } from "../graph.js";
import { esc, formatDate } from "../utils.js";
import { errorView } from "./error.js";

export async function postView(app, { parts, q }) {
  const page = site.bySlug.get(parts[1]);
  if (!page) return errorView(app, "Page not found", "There is no such page.");

  const res = await fetch(page.path);
  if (!res.ok) return errorView(app, "Could not load page", res.statusText);
  const html = await res.text();

  document.title = `${page.title} – ${site.index.title}`;

  const connections = neighbourhood(page);
  const hasConnections = connections.length > 1;

  app.innerHTML = `
    <div class="post-layout">
      <div class="post-main">
        <article class="post">
          <header class="post-header">
            <h1>${esc(page.title)}</h1>
            <div class="post-meta">${dates(page)}${tagList(page.tags)}</div>
          </header>
          <div class="post-body">${html}</div>
        </article>
      </div>
      <aside class="post-side">
        <h2>${esc(config.postGraph.title)}</h2>
        ${hasConnections
          ? `<div id="post-graph" class="graph"></div><p class="hint">Arrows point to the linked note · click a note to open it</p>`
          : `<p class="hint">This note has no links to or from other public notes yet.</p>`}
      </aside>
    </div>`;

  const heading = q.get("h");
  if (heading) document.getElementById(heading)?.scrollIntoView();

  if (hasConnections) {
    return renderGraph(document.getElementById("post-graph"), connections, {
      focus: page.slug,
      height: config.postGraph.height,
      linkDistance: 60,
      labelLimit: Infinity, // few nodes: always show labels
    });
  }
}

/**
 * The post plus everything it links to or is linked from (depth 1), as graph nodes.
 * Only edges that touch the post are kept, so neighbours aren't joined to each other.
 * Edge direction = "links to" (arrow points at the linked note).
 */
function neighbourhood(page) {
  const incoming = (site.backlinks.get(page.slug) || []).map((p) => p.slug);
  const ids = [...new Set([...page.links, ...incoming])];
  // A neighbour only gets a link to the post if it really links to it (that sets the arrow direction).
  const neighbours = ids.map((id) => ({ ...site.bySlug.get(id), links: incoming.includes(id) ? [page.slug] : [] }));
  return [{ ...page, links: page.links }, ...neighbours];
}

function dates(page) {
  const created = formatDate(page.created), updated = formatDate(page.updated);
  if (!created && !updated) return "";
  if (updated && updated !== created) return `<time>${created ? `${created} · ` : ""}updated ${updated}</time>`;
  return `<time>${created || updated}</time>`;
}
