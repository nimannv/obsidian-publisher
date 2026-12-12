// Home page: profile (name + links) and the posts that have the home tag, as cards.
import config from "../../config.js";
import { site } from "../data.js";
import { profile, postCards } from "../components.js";
import { esc } from "../utils.js";

export function homeView(app) {
  const featured = site.pages.filter((p) => p.home);

  app.innerHTML = `
    <section class="hero">${profile(config)}</section>

    ${featured.length ? `
    <section class="section">
      <h2>${esc(config.home.featuredTitle)}</h2>
      ${postCards(featured)}
    </section>` : ""}

    <p><a class="more" href="#/tags">Browse all ${site.pages.length} posts →</a></p>`;
}
