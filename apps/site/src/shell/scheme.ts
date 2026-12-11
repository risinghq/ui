// The page follows the device until the toggle picks a scheme; the choice
// persists across pages.
const KEY = "scheme";
const root = document.documentElement;

function current(): "light" | "dark" {
  const set = root.dataset.scheme;
  if (set === "light" || set === "dark") return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const saved = localStorage.getItem(KEY);
if (saved === "light" || saved === "dark") root.dataset.scheme = saved;

for (const button of document.querySelectorAll("[data-scheme-toggle]")) {
  button.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    root.dataset.scheme = next;
    localStorage.setItem(KEY, next);
  });
}
