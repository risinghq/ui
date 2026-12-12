// A framed example follows the docs page around it: the theme and scheme the
// reader picks there reach the frame through a storage event.
const root = document.documentElement;

addEventListener("storage", (e) => {
  if (e.key === "theme") {
    if (!e.newValue || e.newValue === "rising") delete root.dataset.theme;
    else root.dataset.theme = e.newValue;
  } else if (e.key === "scheme") {
    if (e.newValue === "light" || e.newValue === "dark")
      root.dataset.scheme = e.newValue;
    else delete root.dataset.scheme;
  }
});
