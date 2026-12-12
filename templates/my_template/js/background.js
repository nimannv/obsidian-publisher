// Full-page "night sky": every post is a star, every link between posts a faint line.
// The stars drift slowly and twinkle behind all pages. Purely decorative (no pointer events).
import { cssVar } from "./utils.js";

const DEFAULTS = { enabled: true, speed: 10, opacity: 0.55, labels: true, maxGlowNodes: 150 };

/**
 * @param {HTMLCanvasElement} canvas  fixed, full-screen canvas
 * @param {Array} pages               PageIndex pages (need `slug`, `links`)
 * @returns {{ setActive(slug: string|null): void }}
 */
export function startBackground(canvas, pages, options = {}) {
  const opts = { ...DEFAULTS, ...options };
  if (!opts.enabled) { canvas.remove(); return { setActive() {} }; }

  const ctx = canvas.getContext("2d");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { stars, edges } = buildSky(pages, opts.speed);
  const size = { w: 0, h: 0 };
  let colors = {};
  let active = null;
  let last = performance.now();

  // ── setup ─────────────────────────────────────────────────
  function readColors() {
    const root = document.documentElement;
    colors = { star: cssVar(root, "--graph-node"), edge: cssVar(root, "--graph-edge"), active: cssVar(root, "--graph-active"), text: cssVar(root, "--muted") };
    if (reduceMotion) draw(0);
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    size.w = window.innerWidth;
    size.h = window.innerHeight;
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduceMotion) draw(0);
  }

  // ── animation ─────────────────────────────────────────────
  function update(dt) {
    for (const s of stars) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      // bounce softly off the edges of the screen (positions are 0..1 fractions)
      if (s.x < 0 || s.x > 1) { s.vx *= -1; s.x = Math.min(1, Math.max(0, s.x)); }
      if (s.y < 0 || s.y > 1) { s.vy *= -1; s.y = Math.min(1, Math.max(0, s.y)); }
    }
  }

  function draw(time) {
    ctx.clearRect(0, 0, size.w, size.h);
    const px = (s) => [s.x * size.w, s.y * size.h];

    ctx.lineWidth = 1;
    for (const [a, b] of edges) {
      const touchesActive = active && (a.id === active || b.id === active);
      ctx.globalAlpha = opts.opacity * (touchesActive ? 1 : 0.5);
      ctx.strokeStyle = touchesActive ? colors.active : colors.edge;
      const [ax, ay] = px(a), [bx, by] = px(b);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }

    const glow = stars.length <= opts.maxGlowNodes;
    for (const s of stars) {
      const isActive = s.id === active;
      const twinkle = 0.65 + 0.35 * Math.sin(time / 1000 * s.twinkleSpeed + s.phase);
      const [x, y] = px(s);
      ctx.globalAlpha = Math.min(1, opts.opacity * 1.4 * (isActive ? 1.5 : twinkle));
      ctx.fillStyle = isActive ? colors.active : colors.star;
      ctx.shadowColor = isActive ? colors.active : colors.star;
      ctx.shadowBlur = glow ? (isActive ? 16 : 8) : 0;
      ctx.beginPath(); ctx.arc(x, y, isActive ? s.r + 1.5 : s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;

    if (opts.labels) {
      ctx.font = "12px system-ui, sans-serif";
      ctx.textAlign = "center";
      for (const s of stars) {
        const isActive = s.id === active;
        const [x, y] = px(s);
        ctx.globalAlpha = Math.min(1, opts.opacity * (isActive ? 1.8 : 1.1));
        ctx.fillStyle = isActive ? colors.active : colors.text;
        ctx.fillText(shorten(s.title), x, y + s.r + 14);
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    update(Math.min(0.1, (now - last) / 1000)); // cap dt so a background tab doesn't cause a jump
    last = now;
    draw(now);
    requestAnimationFrame(frame);
  }

  // ── start ─────────────────────────────────────────────────
  window.addEventListener("resize", resize);
  new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", readColors);
  resize();
  readColors();
  if (!reduceMotion) requestAnimationFrame(frame);

  return {
    /** Highlight the star of the post being read (or pass null). */
    setActive(slug) { active = slug; if (reduceMotion) draw(0); },
  };
}

// ── helpers ─────────────────────────────────────────────────

const shorten = (t, max = 28) => (t.length > max ? t.slice(0, max - 1) + "…" : t);

/** Random positions/velocities (as fractions of the screen) + the list of edges. */
function buildSky(pages, speed) {
  const stars = pages.map((p) => {
    const angle = Math.random() * Math.PI * 2;
    const v = (speed / 1000) * (0.4 + Math.random() * 0.6); // screen fractions per second
    return {
      id: p.slug,
      title: p.title,
      x: Math.random(), y: Math.random(),
      vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
      r: 1.5 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.8 + Math.random() * 1.6,
    };
  });
  const byId = new Map(stars.map((s) => [s.id, s]));
  const edges = [];
  const seen = new Set();
  for (const p of pages) {
    for (const target of p.links || []) {
      const key = [p.slug, target].sort().join("→");
      if (seen.has(key) || !byId.has(target)) continue;
      seen.add(key);
      edges.push([byId.get(p.slug), byId.get(target)]);
    }
  }
  return { stars, edges };
}
