// ─────────────────────────────────────────────────────────────
//  Site settings — this is the only file you normally need to edit.
// ─────────────────────────────────────────────────────────────
export default {
  // About you (shown on the home page and in the footer)
  name: "Nima Nazzari",
  tagline: "Writing about things I learn, build and think about.",
  avatar: "images/me.jpg", // path inside this template; replace images/me.jpg to change it

  // Your links. `icon` is optional free text/emoji shown before the label.
  links: [
    { label: "GitHub", url: "https://github.com/nimannv", icon: "⌥" },
    { label: "Twitter / X", url: "https://x.com/nimannv", icon: "✦" },
    { label: "Email", url: "mailto:you@example.com", icon: "✉" },
  ],

  // Header navigation
  nav: [
    { label: "Home", href: "#/" },
    { label: "All posts", href: "#/tags" },
  ],

  // Home page
  home: {
    featuredTitle: "Start here", // title of the list of notes that have a home tag (hidden if none)
  },

  // Floating "stars" graph behind every page
  background: {
    enabled: true,
    speed: 10,      // how fast the stars drift
    opacity: 0.55,  // 0 (invisible) – 1 (strong)
    labels: true,   // show post titles next to the stars
  },

  // Graph in the sidebar of a post: the post and the notes it links to / is linked from
  postGraph: {
    title: "Connections",
    height: 300,
  },
};
