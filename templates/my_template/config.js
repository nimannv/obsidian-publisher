// ─────────────────────────────────────────────────────────────
//  Site settings — this is the only file you normally need to edit.
// ─────────────────────────────────────────────────────────────
export default {
  // About you (shown on the home page and in the footer)
  name: "Your Name",
  tagline: "Writing about things I learn, build and think about.",
  avatar: "", // e.g. "assets/me.jpg" (put the image in your vault and embed it once, or add it to this template)

  // Your links. `icon` is optional free text/emoji shown before the label.
  links: [
    { label: "GitHub", url: "https://github.com/your-name", icon: "⌥" },
    { label: "Twitter / X", url: "https://x.com/your-name", icon: "✦" },
    { label: "Email", url: "mailto:you@example.com", icon: "✉" },
  ],

  // Header navigation
  nav: [
    { label: "Home", href: "#/" },
    { label: "All posts", href: "#/tags" },
  ],

  // Home page
  home: {
    featuredTitle: "Start here", // used when some notes have a home tag
    recentTitle: "Recent posts", // used otherwise
    recentCount: 6,
    showGraph: true,
    graphTitle: "Notes graph",
  },

  // Floating "stars" graph behind every page
  background: {
    enabled: true,
    speed: 10,      // how fast the stars drift
    opacity: 0.55,  // 0 (invisible) – 1 (strong)
  },

  // Graph in the sidebar of a post: the post and the notes it links to / is linked from
  postGraph: {
    title: "Connections",
    height: 300,
  },

  // Notes graph (force-directed). Tweak to taste.
  graph: {
    height: 420,       // px
    labelLimit: 40,    // always show labels when there are at most this many notes
    linkDistance: 70,  // preferred edge length
    repulsion: 1200,   // how strongly nodes push each other away
    gravity: 0.01,     // pull towards the center
  },
};
