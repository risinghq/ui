import { solutions } from "./solutions.ts";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** A path on this site, under the base it is served from. */
export const to = (path: string) => `${base}${path}`;

const entry = (kind: "use" | "industry") =>
  solutions
    .filter((s) => s.kind === kind)
    .map((s) => ({
      label: s.name,
      href: to(`/solutions/${s.slug}/`),
      description: s.short,
      ground: s.ground,
    }));

export const uses = entry("use");
export const industries = entry("industry");

export const company = [
  { label: "About", href: to("/about/"), description: "Who we are" },
  { label: "Careers", href: to("/careers/"), description: "Open roles" },
  { label: "Contact", href: to("/contact/"), description: "Talk to us" },
];

export const customersHref = to("/customers/");
export const developersHref = to("/developers/");
export const contactHref = to("/contact/");
export const colophonHref = to("/colophon/");
