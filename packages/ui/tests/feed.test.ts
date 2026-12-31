import { expect, test } from "vitest";

import { rss } from "../src/feed.ts";

const feed = {
  title: "Changelog",
  link: "https://example.com/changelog/",
  description: "New features & fixes",
  self: "https://example.com/changelog/rss.xml",
  items: [
    {
      title: "Stacks <beta>",
      link: "https://example.com/changelog/stacks/",
      date: "2026-12-17",
      description: `Say "hi" & it's done`,
    },
    {
      title: "Inbox",
      link: "https://example.com/changelog/inbox/",
      date: "2026-12-03",
    },
  ],
};

const items = (xml: string) => xml.split("<item>").slice(1);

test("text is escaped and items keep the order given", () => {
  const xml = rss(feed);
  expect(xml).toMatch(
    /^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/,
  );
  expect(xml).toContain("<description>New features &amp; fixes</description>");
  const [first, second] = items(xml);
  expect(first).toContain("<title>Stacks &lt;beta&gt;</title>");
  expect(first).toContain(
    "<description>Say &quot;hi&quot; &amp; it&apos;s done</description>",
  );
  expect(second).toContain("<title>Inbox</title>");
  expect(second).not.toContain("<description>");
});

test("an item's date is an RFC 822 date in UTC and its link is its guid", () => {
  const [first] = items(rss(feed));
  expect(first).toContain("<pubDate>Thu, 17 Dec 2026 00:00:00 GMT</pubDate>");
  expect(first).toContain(
    `<guid isPermaLink="true">${feed.items[0]!.link}</guid>`,
  );
});

test("the self link is written only when given", () => {
  expect(rss(feed)).toContain(`<atom:link href="${feed.self}" rel="self"`);
  expect(rss({ ...feed, self: undefined })).not.toContain("atom:link");
});

test("a date that does not parse throws", () => {
  expect(() =>
    rss({ ...feed, items: [{ ...feed.items[0]!, date: "soon" }] }),
  ).toThrow("soon");
});
