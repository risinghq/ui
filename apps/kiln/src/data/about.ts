import type { Point } from "@risinghq/ui/solid/elements";

import { href } from "./site.ts";

export const origin = [
  "We started Kiln in 2023 as a weekend scraper for one chatbot. Every team we met had built the same thing: a browser, a parser, a pile of retries, and one person who got paged when a site changed its markup. Kiln replaced that pile with one call that returns the page as Markdown or JSON.",
  "The web was not made for programs to read. Text arrives after three scripts have run. Prices sit behind a cookie banner, and the table you need is on page nine of a PDF. Kiln does that part, so the code you write starts from the words.",
];

/** The last origin paragraph ends on a line in full colour. */
export const turn = {
  body: "Then agents began to do work people act on, such as pricing a market or checking a supplier. A guess from last year's training data is no use there.",
  point:
    "So Kiln grew into two things: the live web, read on demand, and the Archive, a store of pages your agent can ask first.",
};

export const mission =
  "Give every agent a fair, current copy of what the world has written down.";

export const endpoints: Point[] = [
  {
    title: "Search",
    tag: "Find fresh sources",
    text: "Ask a question and get ranked pages back, each with the passage that answers it or its full text. Your agent skips the second call.",
  },
  {
    title: "Scrape",
    tag: "Read any page",
    text: "Send a URL and get Markdown, JSON that follows your schema, links or a screenshot. Menus, ads and footers are gone before a token is spent.",
    href: href.scrape,
  },
  {
    title: "Parse",
    tag: "Read documents",
    text: "Turn PDFs, slide decks and spreadsheets into text that keeps its headings and tables.",
  },
  {
    title: "Crawl",
    tag: "Cover a whole site",
    text: "Start from one URL and collect every page below it. You set the depth and the page limit, and Kiln follows the site's robots.txt.",
  },
  {
    title: "Map",
    tag: "See what is there",
    text: "List a site's URLs in seconds, so an agent can choose three pages and leave the other nine hundred.",
  },
  {
    title: "Interact",
    tag: "Act before reading",
    text: "Click, type, scroll and wait in a real browser. Describe the steps in a sentence or write them out as code.",
  },
  {
    title: "Agent",
    tag: "Gather it for you",
    text: "Describe the data you want. Kiln searches, opens the pages and returns rows, each with its source.",
  },
  {
    title: "Watch",
    tag: "Hear about changes",
    text: "Check a page or a search on a schedule. Kiln calls your webhook when the answer is different.",
  },
];

export const archive = [
  "The Archive holds pages Kiln has already read, with the date of each copy. When it has a page, your agent gets it in milliseconds and pays one credit. When it does not, the same call goes to the live site.",
  "It covers news, documentation, research papers, product pages, forums, changelogs and public filings. Every answer names the page it came from and the day it was read.",
  "Sites choose to be in it. Each read pays the publisher a share, and a site that opts out leaves the Archive the same day.",
];

export const ways: Point[] = [
  {
    title: "API and SDKs",
    text: "A REST API with libraries for Python and Node.js, for products and data pipelines.",
  },
  {
    title: "MCP server",
    text: "Every endpoint as a tool, for any editor or assistant that speaks MCP.",
  },
  {
    title: "CLI and skills",
    text: "One command signs in and teaches a coding agent when to search and when to scrape.",
  },
  {
    title: "No-code tools",
    text: "Steps for workflow builders, so an operations team can use Kiln without a developer.",
  },
];

export const audiences: Point[] = [
  {
    title: "Teams building agents",
    text: "Developers ship research assistants, support bots and lead enrichment on the API. Most replace a scraper they were tired of fixing.",
  },
  {
    title: "People running agents",
    text: "Analysts and founders add Kiln to the assistant they already use. Many never open our docs, because the assistant reads them.",
  },
  {
    title: "Enterprise teams",
    text: "Larger companies run Kiln in production with zero data retention, single sign-on, an uptime agreement and an engineer they can call.",
  },
];

export const beliefs: Point[] = [
  {
    title: "Go to the page itself",
    text: "When a source has the answer, an agent should read the source, not a summary of it.",
  },
  {
    title: "Show where it came from",
    text: "Every result carries its URL and the time it was read. An answer you cannot check is a rumour.",
  },
  {
    title: "Pay the people who publish",
    text: "Archive reads share their revenue with the site they came from, so writing in public stays worth it.",
  },
  {
    title: "Work in the open",
    text: "The core scraper is open source. Read it, run it yourself, or send us the fix.",
  },
];

export const figures = [
  { label: "Pages read a month", value: "4.2B" },
  { label: "Developers", value: "380K" },
  { label: "Open-source stars", value: "48.2K" },
];

export const founders = [
  {
    name: "Ilse Varga",
    role: "Co-founder and CEO",
    before:
      "Ran search at a price-comparison site, and was the person who got paged.",
  },
  {
    name: "Kofi Lindahl",
    role: "Co-founder and CTO",
    before:
      "Wrote the browser pool Kiln still runs on, first for a news archive.",
  },
  {
    name: "Noor Castellan",
    role: "Co-founder and head of research",
    before:
      "Studied how models use long documents, and why they lose the middle.",
  },
];

export const backers: Point[] = [
  { title: "Third Kettle Capital", text: "Led the Series A" },
  { title: "Marl & Loess", text: "Led the seed round" },
  { title: "Slow River Fund", text: "Seed and Series A" },
  { title: "Tallow Street", text: "Series A" },
  { title: "Glasshouse Partners", text: "Series A" },
  { title: "Paperkite", text: "Customer and investor" },
  { title: "Renske Adeyemi", text: "Founder of Tidewell" },
  { title: "Milo Farkas", text: "Founder of Hollowbrook" },
  { title: "Saanvi Holt", text: "Founder of Ledgerline" },
];
