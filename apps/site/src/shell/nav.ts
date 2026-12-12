// The docs navigation: one list drives the sidebar of every page. A page is
// open when its href equals the path being built.
export const NAV = [
  {
    title: "Get started",
    pages: [
      { title: "Introduction", href: "/" },
      { title: "Installation", href: "/installation/" },
    ],
  },
  {
    title: "Design",
    pages: [
      { title: "Theme", href: "/theme/" },
      { title: "Layout", href: "/layout/" },
      { title: "Elements", href: "/elements/" },
      { title: "Components", href: "/components/" },
    ],
  },
  {
    title: "Experiments",
    pages: [
      { title: "Effects", href: "/effects/" },
      { title: "Frameworks", href: "/frameworks/" },
    ],
  },
];

export const THEMES = [
  "rising",
  "dusk",
  "ember",
  "editorial",
  "sage",
  "oat",
  "cobalt",
];
