const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** A path on this site, under the base it is served from. */
export const to = (path: string) => `${base}${path}`;

export type Link = { label: string; href: string };

export const href = {
  home: to("/"),
  newsletter: to("/newsletter/"),
  sponsor: to("/sponsor/"),
  podcast: to("/podcast/"),
  essays: to("/essays/"),
  best: to("/best/"),
  books: to("/books/"),
  membership: to("/membership/"),
  login: to("/login/"),
  about: to("/about/"),
};

export const headerLinks: Link[] = [
  { label: "Newsletter", href: href.newsletter },
  { label: "Sponsor", href: href.sponsor },
  { label: "Podcast", href: href.podcast },
  { label: "Essays", href: href.essays },
];
