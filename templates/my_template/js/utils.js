// Small, dependency-free helpers shared by all views.

/** Escape text for safe insertion into HTML. */
export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Split `#/path/parts?query` into `{ parts, q }`. */
export function parseHash() {
  const [path, query = ""] = location.hash.slice(1).split("?");
  return { parts: path.split("/").filter(Boolean), q: new URLSearchParams(query) };
}

/** Human-friendly date, or the raw value if it can't be parsed. */
export function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  return isNaN(d) ? String(value) : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

/** Read a CSS custom property (e.g. "--accent") from an element. */
export const cssVar = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
