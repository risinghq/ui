// The reader's choices persist across pages: the colour scheme follows the
// device until the toggle picks one, and the theme comes from the header
// select or a ?theme= link. The saved values reach <html> before paint from
// the inline script vite.config.ts writes into <head>; this module wires the
// controls and the shell.
import { startShell } from "@risinghq/ui/theme/shell";

import { startSearch } from "./search.ts";

const root = document.documentElement;

function scheme(): "light" | "dark" {
  const set = root.dataset.scheme;
  if (set === "light" || set === "dark") return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

for (const button of document.querySelectorAll("[data-scheme-toggle]")) {
  button.addEventListener("click", () => {
    const next = scheme() === "dark" ? "light" : "dark";
    root.dataset.scheme = next;
    localStorage.setItem("scheme", next);
  });
}

// The default theme, "rising", sets no attribute.
function applyTheme(name: string) {
  if (name === "rising") delete root.dataset.theme;
  else root.dataset.theme = name;
  localStorage.setItem("theme", name);
}

const select = document.querySelector<HTMLSelectElement>("[data-theme-select]");
if (select) {
  select.value = root.dataset.theme ?? "rising";
  applyTheme(select.value);
  select.addEventListener("change", () => applyTheme(select.value));
}

// The size context: "app" for dense tools, "site" for public pages.
const context = document.querySelector<HTMLSelectElement>(
  "[data-context-select]",
);
if (context) {
  context.value = root.dataset.context ?? "app";
  context.addEventListener("change", () => {
    root.dataset.context = context.value;
    localStorage.setItem("context", context.value);
  });
}

startSearch();
startShell();
