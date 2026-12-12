// The reader's choices persist across pages: the colour scheme follows the
// device until the toggle picks one, and the theme comes from the header
// select or a ?theme= link. The saved values reach <html> before paint from
// the inline script vite.config.ts writes into <head>; this module wires the
// controls.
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

// Below the sidebar breakpoint the contents open from the header's menu
// button; following a link or pressing Escape closes them.
const menu = document.querySelector<HTMLButtonElement>("[data-nav-toggle]");
if (menu) {
  const setOpen = (open: boolean) => {
    root.toggleAttribute("data-nav-open", open);
    menu.setAttribute("aria-expanded", String(open));
  };
  menu.addEventListener("click", () =>
    setOpen(!root.hasAttribute("data-nav-open")),
  );
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
  for (const link of document.querySelectorAll(".app-sidebar a")) {
    link.addEventListener("click", () => setOpen(false));
  }
}
