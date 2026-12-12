// Interactive notes graph: a tiny force-directed layout drawn on <canvas>.
//   - hover a note to highlight its neighbours
//   - drag notes around
//   - click a note to open it
// Pass `focus: "<slug>"` to pin that note in the centre (used for the post's local graph).
// Colours come from CSS variables (--graph-*), so they follow the theme.
import { cssVar } from "./utils.js";

const DEFAULTS = { focus: null, directed: true, height: 420, labelLimit: 40, linkDistance: 70, repulsion: 1200, gravity: 0.01 };
const DAMPING = 0.6;     // velocity kept each step
const COOLING = 0.985;   // alpha decay per frame; the simulation stops when alpha is tiny
const MIN_ALPHA = 0.01;

/**
 * Draw the graph inside `container`.
 * @param {HTMLElement} container
 * @param {Array} pages  PageIndex pages (need `slug`, `title`, `links`)
 * @param {object} options  see DEFAULTS
 * @returns {Function} cleanup – call it when leaving the page
 */
export function renderGraph(container, pages, options = {}) {
  const opts = { ...DEFAULTS, ...options };
  const { nodes, edges, neighbours } = buildGraph(pages, opts.focus);

  const canvas = document.createElement("canvas");
  container.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const size = { w: 0, h: opts.height };

  let alpha = 1, frame = 0, hovered = null, dragged = null, moved = false;

  // ── sizing ────────────────────────────────────────────────
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    size.w = container.clientWidth;
    canvas.style.height = `${size.h}px`;
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  // ── physics ───────────────────────────────────────────────
  function step() {
    for (let i = 0; i < nodes.length; i++) {           // nodes repel each other
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d2 = dx * dx + dy * dy || 0.01, d = Math.sqrt(d2);
        const f = opts.repulsion / d2;
        a.vx -= (dx / d) * f; a.vy -= (dy / d) * f;
        b.vx += (dx / d) * f; b.vy += (dy / d) * f;
      }
    }
    for (const { source: s, target: t } of edges) {     // links act like springs
      const dx = t.x - s.x, dy = t.y - s.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
      const f = (d - opts.linkDistance) * 0.05;
      s.vx += (dx / d) * f; s.vy += (dy / d) * f;
      t.vx -= (dx / d) * f; t.vy -= (dy / d) * f;
    }
    for (const n of nodes) {                             // gravity + move + keep inside
      n.vx += (size.w / 2 - n.x) * opts.gravity;
      n.vy += (size.h / 2 - n.y) * opts.gravity;
      if (n === dragged) continue;
      if (n.pinned) { n.x = size.w / 2; n.y = size.h / 2; continue; }
      n.vx *= DAMPING; n.vy *= DAMPING;
      n.x = clamp(n.x + n.vx * alpha, n.r, size.w - n.r);
      n.y = clamp(n.y + n.vy * alpha, n.r, size.h - n.r);
    }
  }

  function loop() {
    step();
    draw();
    alpha *= COOLING;
    frame = alpha > MIN_ALPHA || dragged ? requestAnimationFrame(loop) : 0;
  }

  function reheat(value = 0.5) {
    alpha = Math.max(alpha, value);
    if (!frame) frame = requestAnimationFrame(loop);
  }

  // ── drawing ───────────────────────────────────────────────
  function draw() {
    const color = {
      node: cssVar(container, "--graph-node"),
      edge: cssVar(container, "--graph-edge"),
      active: cssVar(container, "--graph-active"),
      text: cssVar(container, "--fg"),
    };
    const focus = hovered || dragged;
    const isLit = (n) => !focus || n === focus || neighbours.get(focus).has(n);

    ctx.clearRect(0, 0, size.w, size.h);

    for (const { source: s, target: t, both } of edges) {
      const lit = focus && (s === focus || t === focus);
      ctx.globalAlpha = focus && !lit ? 0.15 : 1;
      ctx.strokeStyle = ctx.fillStyle = lit ? color.active : color.edge;
      ctx.lineWidth = lit ? 1.5 : 1;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(t.x, t.y); ctx.stroke();
      if (opts.directed) {
        arrowHead(ctx, s, t);             // s links to t
        if (both) arrowHead(ctx, t, s);   // t links back to s
      }
    }

    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (const n of nodes) {
      ctx.globalAlpha = isLit(n) ? 1 : 0.2;
      ctx.fillStyle = n === focus || n.pinned ? color.active : color.node;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();

      const showLabel = nodes.length <= opts.labelLimit || (focus && isLit(n));
      if (showLabel) {
        ctx.fillStyle = color.text;
        ctx.fillText(shorten(n.title), n.x, n.y + n.r + 13);
      }
    }
    ctx.globalAlpha = 1;
  }

  // ── interaction ───────────────────────────────────────────
  const pointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const nodeAt = ({ x, y }) =>
    nodes.find((n) => (n.x - x) ** 2 + (n.y - y) ** 2 <= (n.r + 4) ** 2) || null;

  canvas.addEventListener("pointermove", (e) => {
    const p = pointer(e);
    if (dragged) {
      dragged.x = p.x; dragged.y = p.y; moved = true;
      reheat(0.3);
      return;
    }
    const hit = nodeAt(p);
    if (hit !== hovered) {
      hovered = hit;
      canvas.style.cursor = hit ? "pointer" : "default";
      draw();
    }
  });
  canvas.addEventListener("pointerdown", (e) => {
    dragged = nodeAt(pointer(e));
    moved = false;
    if (dragged) canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointerup", () => {
    if (dragged && !moved && !dragged.pinned) location.hash = `#/post/${dragged.id}`;
    dragged = null;
  });
  canvas.addEventListener("pointerleave", () => { hovered = null; draw(); });

  // ── start ─────────────────────────────────────────────────
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  const theme = new MutationObserver(draw); // redraw when light/dark changes
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  placeInitially(nodes, container.clientWidth, size.h);
  resize();
  reheat(1);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    theme.disconnect();
  };
}

// ── helpers ─────────────────────────────────────────────────

function buildGraph(pages, focusId) {
  const nodes = pages.map((p) => ({ id: p.slug, title: p.title, x: 0, y: 0, vx: 0, vy: 0, r: 4, pinned: p.slug === focusId }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const neighbours = new Map(nodes.map((n) => [n, new Set()]));
  const edges = [];
  const byPair = new Map(); // "a|b" (sorted) -> edge, so A→B and B→A become one two-way edge

  for (const page of pages) {
    for (const target of page.links || []) {
      const s = byId.get(page.slug), t = byId.get(target);
      if (!t) continue; // unknown target
      const key = [page.slug, target].sort().join("|");
      const existing = byPair.get(key);
      if (existing) { if (existing.source === t) existing.both = true; continue; }
      const edge = { source: s, target: t, both: false }; // direction: source links to target
      byPair.set(key, edge);
      edges.push(edge);
      neighbours.get(s).add(t);
      neighbours.get(t).add(s);
    }
  }
  // Bigger dots for well-connected notes.
  for (const n of nodes) n.r = (n.pinned ? 7 : 4) + Math.sqrt(neighbours.get(n).size) * 2;
  return { nodes, edges, neighbours };
}

/** Draw an arrow tip on the line from `from` to `to`, just outside the `to` node. */
function arrowHead(ctx, from, to) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const tipX = to.x - Math.cos(angle) * (to.r + 2);
  const tipY = to.y - Math.sin(angle) * (to.r + 2);
  const len = 8, spread = Math.PI / 7;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(tipX - len * Math.cos(angle - spread), tipY - len * Math.sin(angle - spread));
  ctx.lineTo(tipX - len * Math.cos(angle + spread), tipY - len * Math.sin(angle + spread));
  ctx.closePath();
  ctx.fill();
}

/** Spread nodes on a sunflower spiral so the simulation starts untangled. */
function placeInitially(nodes, w, h) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const radius = Math.min(w, h) / 2.5;
  nodes.forEach((n, i) => {
    const r = radius * Math.sqrt((i + 0.5) / nodes.length);
    n.x = w / 2 + Math.cos(i * golden) * r;
    n.y = h / 2 + Math.sin(i * golden) * r;
  });
}

const shorten = (t, max = 24) => (t.length > max ? t.slice(0, max - 1) + "…" : t);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
