// Error pages (not found, not public, load failures).
import { esc } from "../utils.js";

export function errorView(app, title, message) {
  app.innerHTML = `
    <div class="error">
      <h2>${esc(title)}</h2>
      <p>${esc(message)}</p>
      <a href="#/">← Back home</a>
    </div>`;
}

export const notPublicView = (app, { parts, q }) =>
  errorView(app, "This note is not public", `“${q.get("title") || parts[1]}” is not published on this website.`);

export const notFoundView = (app) => errorView(app, "Not found", "Unknown route.");
