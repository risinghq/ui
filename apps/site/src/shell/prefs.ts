// The reader's choices persist across pages: the colour scheme follows the
// device until the toggle picks one, and the theme comes from the header
// select or a ?theme= link.
const root = document.documentElement;

function scheme(): "light" | "dark" {
  const set = root.dataset.scheme;
  if (set === "light" || set === "dark") return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const savedScheme = localStorage.getItem("scheme");
if (savedScheme === "light" || savedScheme === "dark") {
  root.dataset.scheme = savedScheme;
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
}

const select = document.querySelector<HTMLSelectElement>("[data-theme-select]");
if (select) {
  const known = (name: string | null): name is string =>
    name !== null && [...select.options].some((o) => o.value === name);
  const asked = new URLSearchParams(location.search).get("theme");
  const saved = localStorage.getItem("theme");
  const start = known(asked) ? asked : known(saved) ? saved : "rising";
  select.value = start;
  applyTheme(start);
  localStorage.setItem("theme", start);

  select.addEventListener("change", () => {
    applyTheme(select.value);
    localStorage.setItem("theme", select.value);
  });
}
