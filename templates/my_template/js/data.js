// Loads PageIndex.json once and pre-computes lookups used by the views.

export const site = {
  index: null,           // raw PageIndex.json
  pages: [],             // index.pages
  bySlug: new Map(),     // slug -> page
  backlinks: new Map(),  // slug -> [pages linking to it]
};

export async function loadSite() {
  const res = await fetch("PageIndex.json");
  if (!res.ok) throw new Error(`PageIndex.json: ${res.status} ${res.statusText}`);
  const index = await res.json();

  site.index = index;
  site.pages = index.pages.map((p) => ({ ...p, links: p.links || [] }));
  site.bySlug = new Map(site.pages.map((p) => [p.slug, p]));
  site.backlinks = new Map(site.pages.map((p) => [p.slug, []]));
  for (const page of site.pages) {
    for (const target of page.links) site.backlinks.get(target)?.push(page);
  }
  return site;
}

/** Sort helper: newest first (by `updated`, then `created`). */
export const newestFirst = (a, b) =>
  String(b.updated || b.created || "").localeCompare(String(a.updated || a.created || ""));
