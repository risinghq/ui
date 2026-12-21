import { rss } from "@risinghq/ui/feed";
import type { APIRoute } from "astro";

import { changelog, changelogHref } from "../../data/changelog.ts";

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const body = rss({
    title: "Tracklane Changelog",
    link: url(changelogHref()),
    description: "New features, improvements and fixes in Tracklane.",
    self: url(`${changelogHref()}rss.xml`),
    items: changelog.map((entry) => ({
      title: entry.title,
      link: url(changelogHref(entry.slug)),
      date: entry.date,
      description: entry.summary,
    })),
  });
  return new Response(body, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
