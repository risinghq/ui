// An RSS 2.0 document for a changelog or a blog, built at build time and
// served as application/rss+xml.

export type FeedItem = {
  title: string;
  /** The absolute URL of the post; it is also the item's guid. */
  link: string;
  /** An ISO date or date-time. A bare date is read as midnight UTC. */
  date: string;
  description?: string;
};

export type Feed = {
  title: string;
  /** The absolute URL of the page the feed mirrors. */
  link: string;
  description: string;
  /** The absolute URL the feed is served from. */
  self?: string;
  language?: string;
  items: FeedItem[];
};

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function escape(text: string) {
  return text.replaceAll(/[&<>"']/g, (char) => ENTITIES[char]!);
}

function element(name: string, text: string | undefined) {
  return text === undefined ? "" : `<${name}>${escape(text)}</${name}>`;
}

function rfc822(date: string) {
  const time = new Date(date);
  if (Number.isNaN(time.getTime())) throw new Error(`not a date: ${date}`);
  return time.toUTCString();
}

function item(entry: FeedItem) {
  return [
    "<item>",
    element("title", entry.title),
    element("link", entry.link),
    `<guid isPermaLink="true">${escape(entry.link)}</guid>`,
    element("pubDate", rfc822(entry.date)),
    element("description", entry.description),
    "</item>",
  ].join("");
}

/** The feed as an XML string, items in the order given. */
export function rss(feed: Feed): string {
  const self = feed.self
    ? `<atom:link href="${escape(feed.self)}" rel="self" type="application/rss+xml"/>`
    : "";
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    element("title", feed.title),
    element("link", feed.link),
    element("description", feed.description),
    element("language", feed.language),
    self,
    ...feed.items.map(item),
    "</channel>",
    "</rss>",
  ]
    .filter(Boolean)
    .join("\n");
}
