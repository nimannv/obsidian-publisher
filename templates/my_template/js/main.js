// Entry point: load data, render the shell (nav/footer), route on location.hash.
import config from "../config.js";
import { loadSite, site } from "./data.js";
import { parseHash, esc } from "./utils.js";
import { linkList } from "./components.js";
import { setupThemeToggle } from "./theme.js";
import { homeView } from "./views/home.js";
import { postsView } from "./views/posts.js";
import { postView } from "./views/post.js";
import { errorView, notPublicView, notFoundView } from "./views/error.js";

const app = document.getElementById("app");

// First part of the hash → view. Add new pages here.
const routes = {
  "": homeView,              // #/
  tags: postsView,           // #/tags?tag=a&tag=b&s=text
  post: postView,            // #/post/<slug>?h=<heading>
  "not-public": notPublicView,
};

let cleanup = null; // a view may return a function to run when we leave it

async function route() {
  if (cleanup) cleanup();
  cleanup = null;

  const { parts, q } = parseHash();
  const view = routes[parts[0] ?? ""] || notFoundView;
  document.title = site.index.title;
  window.scrollTo(0, 0);
  markActiveNav();

  try {
    cleanup = (await view(app, { parts, q })) || null;
  } catch (e) {
    errorView(app, "Something went wrong", String(e));
  }
}

function renderShell() {
  const title = site.index.title;
  document.getElementById("site-title").textContent = title;
  document.getElementById("site-nav").innerHTML = config.nav
    .map((item) => `<a href="${esc(item.href)}">${esc(item.label)}</a>`)
    .join("");
  document.getElementById("site-footer").innerHTML = `
    <span>© ${new Date().getFullYear()} ${esc(config.name)}</span>
    ${linkList(config.links)}`;
}

function markActiveNav() {
  const current = "#/" + (parseHash().parts[0] || "");
  for (const a of document.querySelectorAll("#site-nav a")) {
    a.classList.toggle("active", a.getAttribute("href").split("?")[0] === current);
  }
}

setupThemeToggle(document.getElementById("theme-toggle"));

loadSite()
  .then(() => {
    renderShell();
    window.addEventListener("hashchange", route);
    route();
  })
  .catch((e) => errorView(app, "Failed to load site", String(e)));
