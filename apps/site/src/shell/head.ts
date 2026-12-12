import { CONTEXTS, THEMES } from "./nav.ts";

// The saved theme and scheme go on <html> before the first paint, from a
// blocking script in <head>; a module script runs after paint, and the page
// would draw once in the default theme and then reflow in the saved one.
export const themePrePaint = `(() => {
  const r = document.documentElement;
  const themes = ${JSON.stringify(THEMES)};
  try {
    const asked = new URLSearchParams(location.search).get("theme");
    const saved = localStorage.getItem("theme");
    const theme = themes.includes(asked) ? asked : themes.includes(saved) ? saved : "rising";
    if (theme !== "rising") r.dataset.theme = theme;
    const scheme = localStorage.getItem("scheme");
    if (scheme === "light" || scheme === "dark") r.dataset.scheme = scheme;
  } catch {}
})();`;

// The docs pages take the size context from ?context= or the header select.
// Example pages keep the context their markup sets: the site-shell example is
// a site page by definition. Examples share localStorage with the docs, so
// only example pages restore the shell state: the docs sidebar has no
// collapse button to undo it.
export const contextPrePaint = `(() => {
  const contexts = ${JSON.stringify(CONTEXTS)};
  try {
    const asked = new URLSearchParams(location.search).get("context");
    const saved = localStorage.getItem("context");
    const context = contexts.includes(asked) ? asked : contexts.includes(saved) ? saved : null;
    if (context) document.documentElement.dataset.context = context;
  } catch {}
})();`;
