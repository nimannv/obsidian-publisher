// Reusable HTML snippets. Each function returns a string.
import { esc, formatDate } from "./utils.js";

export const tagLink = (tag) =>
  `<a class="tag" href="#/tags?tag=${encodeURIComponent(tag)}">${esc(tag)}</a>`;

export const tagList = (tags = []) =>
  tags.length ? `<span class="tags">${tags.map(tagLink).join("")}</span>` : "";

/** Plain (non-link) tags, for places that are already inside a link, like cards. */
const tagBadges = (tags = []) =>
  tags.length ? `<span class="tags">${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</span>` : "";

export function postCard(page) {
  const date = formatDate(page.updated || page.created);
  return `
    <li class="post-card">
      <a class="post-title" href="#/post/${page.slug}">${esc(page.title)}</a>
      ${page.description ? `<p class="post-desc">${esc(page.description)}</p>` : ""}
      <div class="post-meta">${date ? `<time>${date}</time>` : ""}${tagList(page.tags)}</div>
    </li>`;
}

export const postList = (pages, empty = "No posts.") =>
  `<ul class="post-list">${pages.map(postCard).join("") || `<li class="empty">${esc(empty)}</li>`}</ul>`;

/** Grid of cards (used on the home page). */
export const postCards = (pages) =>
  `<div class="card-grid">${pages
    .map((page) => {
      const date = formatDate(page.updated || page.created);
      return `
      <a class="card" href="#/post/${page.slug}">
        <h3 class="card-title">${esc(page.title)}</h3>
        ${page.description ? `<p class="card-desc">${esc(page.description)}</p>` : ""}
        <div class="card-foot">${date ? `<time>${date}</time>` : ""}${tagBadges(page.tags)}</div>
      </a>`;
    })
    .join("")}</div>`;

export const linkList = (links = []) =>
  `<ul class="links">${links
    .map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${l.icon ? `<span aria-hidden="true">${esc(l.icon)}</span> ` : ""}${esc(l.label)}</a></li>`)
    .join("")}</ul>`;

export function profile(config) {
  const initials = config.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2);
  const avatar = config.avatar
    ? `<img class="avatar" src="${esc(config.avatar)}" alt="${esc(config.name)}">`
    : `<div class="avatar avatar-initials" aria-hidden="true">${esc(initials)}</div>`;
  return `
    <div class="profile">
      ${avatar}
      <div>
        <h1 class="profile-name">${esc(config.name)}</h1>
        <p class="profile-tagline">${esc(config.tagline)}</p>
        ${linkList(config.links)}
      </div>
    </div>`;
}
