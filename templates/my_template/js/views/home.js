// Home page: profile (name + links), notes graph, featured or recent posts.
import config from "../../config.js";
import { site, newestFirst } from "../data.js";
import { profile, postList } from "../components.js";
import { renderGraph } from "../graph.js";
import { esc } from "../utils.js";

export function homeView(app) {
  const { home } = config;
  const featured = site.pages.filter((p) => p.home);
  const posts = featured.length ? featured : [...site.pages].sort(newestFirst).slice(0, home.recentCount);

  app.innerHTML = `
    <section class="hero">${profile(config)}</section>

    ${home.showGraph ? `
    <section class="section">
      <h2>${esc(home.graphTitle)}</h2>
      <div id="graph" class="graph"></div>
      <p class="hint">Hover to see connections · drag to rearrange · click to open</p>
    </section>` : ""}

    <section class="section">
      <h2>${esc(featured.length ? home.featuredTitle : home.recentTitle)}</h2>
      ${postList(posts)}
      <p><a class="more" href="#/tags">Browse all ${site.pages.length} posts →</a></p>
    </section>`;

  // Returning the cleanup lets the router stop the animation when we leave.
  if (home.showGraph) return renderGraph(document.getElementById("graph"), site.pages, config.graph);
}
