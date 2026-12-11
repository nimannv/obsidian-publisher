// Back button + breadcrumb trail ("Home / All posts / Post title").
import { site } from "./data.js";
import { esc } from "./utils.js";

let depth = 0;          // how many in-site navigations happened (so "Back" never leaves the site)
let goingBack = false;

export function setupBreadcrumb(el) {
  // Registered before the router's own listener, so `depth` is up to date when it renders.
  window.addEventListener("hashchange", () => {
    depth += goingBack ? -1 : 1;
    goingBack = false;
  });
  el.addEventListener("click", (e) => {
    if (!e.target.closest("[data-back]")) return;
    goingBack = true;
    history.back();
  });
}

export function renderBreadcrumb(el, route) {
  const crumbs = crumbsFor(route);
  el.hidden = !crumbs; // no breadcrumb on the home page
  if (!crumbs) return;

  const back = depth > 0
    ? `<button type="button" class="back" data-back aria-label="Go back">← Back</button>`
    : `<a class="back" href="#/" aria-label="Go home">← Home</a>`;
  const trail = crumbs
    .map((c) => (c.href ? `<li><a href="${esc(c.href)}">${esc(c.label)}</a></li>` : `<li aria-current="page">${esc(c.label)}</li>`))
    .join("");
  el.innerHTML = `${back}<ol>${trail}</ol>`;
}

/** The trail for a route. The last item has no `href` (it's the current page). */
function crumbsFor({ parts, q }) {
  const home = { label: "Home", href: "#/" };
  const all = { label: "All posts", href: "#/tags" };

  switch (parts[0] ?? "") {
    case "":
      return null;
    case "tags": {
      const selected = q.getAll("tag");
      return selected.length ? [home, all, { label: selected.join(", ") }] : [home, { label: "All posts" }];
    }
    case "post": {
      const page = site.bySlug.get(parts[1]);
      return page ? [home, all, { label: page.title }] : [home, { label: "Not found" }];
    }
    case "not-public":
      return [home, { label: "Not public" }];
    default:
      return [home, { label: "Not found" }];
  }
}
