import type { IconNode } from "@risinghq/ui/icon";
import {
  Braces,
  Camera,
  FileCheck,
  FileCode,
  FileSpreadsheet,
  FileText,
  FileType,
  Globe,
  Image,
  KeyRound,
  Link,
  ListTree,
  Lock,
  Server,
  Sparkles,
  Table2,
  Trash2,
  TreePine,
  UserCheck,
  Waves,
} from "lucide";

/** Pages the hero reads, each as its source and as what Kiln returns. */
export const pages = [
  {
    value: "blog",
    label: "Blog post",
    host: "example.com/blog/launch-week",
    html: `<div class="nav-wrap js-sticky">
  <a href="/" data-ev="logo"><svg>…</svg></a>
  <div id="consent" style="z-index:999">
    <button onclick="ok()">Accept</button>
  </div>
</div>
<div class="css-1x9k"><h1>Launch week</h1>
<p class="t-lg">Five releases in five days.
</p><script src="/track.js"></script>
<ul><li>Faster crawls</li><li>New SDK</li></ul>`,
    markdown: `# Launch week

Five releases in five days.

- Faster crawls
- New SDK`,
    before: 12110,
    after: 840,
  },
  {
    value: "pricing",
    label: "Pricing page",
    host: "example.com/pricing",
    html: `<section class="px-4 md:px-8 grid">
  <div class="card" data-plan="pro">
    <span class="sr-only">Plan</span>
    <h3>Pro</h3><b>$49</b><i>/mo</i>
  </div>
  <div class="card" data-plan="team">
    <h3>Team</h3><b>$199</b><i>/mo</i>
  </div>
</section>
<script>window.__DATA__={…}</script>`,
    markdown: `# Pricing

| Plan | Price   |
| ---- | ------- |
| Pro  | $49/mo  |
| Team | $199/mo |`,
    before: 9480,
    after: 310,
  },
  {
    value: "docs",
    label: "API docs",
    host: "example.com/docs/auth",
    html: `<main><div class="toc" role="nav">…</div>
<article class="ui-prose dark:prose-invert">
<h1 id="auth">Authentication<a href="#auth">#
</a></h1><p>Send your key in the header.</p>
<pre><code class="hljs language-sh">
<span class="hljs-title">curl</span> -H "X-Key: …"
</code></pre></article></main>`,
    markdown: `# Authentication

Send your key in the header.

\`\`\`sh
curl -H "X-Key: …"
\`\`\``,
    before: 15930,
    after: 620,
  },
];

export type Item = { title: string; body: string; icon: IconNode };

/** What one scrape can return. */
export const formats: Item[] = [
  {
    title: "Markdown",
    body: "The page's text, without menus, ads or cookie banners.",
    icon: FileText,
  },
  {
    title: "JSON",
    body: "Fields you name in a schema, filled from the page.",
    icon: Braces,
  },
  {
    title: "Screenshot",
    body: "A full-page image, taken after the page settles.",
    icon: Camera,
  },
  {
    title: "HTML",
    body: "The source as sent, or cleaned of scripts and styles.",
    icon: FileCode,
  },
  {
    title: "Links",
    body: "Every address on the page, inside the site and out.",
    icon: Link,
  },
  {
    title: "Summary",
    body: "A short answer about the page, written for a prompt.",
    icon: Sparkles,
  },
  {
    title: "Images",
    body: "Each image's address, with its alt text.",
    icon: Image,
  },
  {
    title: "Metadata",
    body: "Title, language, canonical link and status code.",
    icon: ListTree,
  },
];

/** The file types a scrape reads as text. */
export const files: { name: string; body: string; icon: IconNode }[] = [
  { name: "PDF", body: "Scans included", icon: FileText },
  { name: "DOCX", body: "Tables kept", icon: FileType },
  { name: "XLSX", body: "One table a sheet", icon: FileSpreadsheet },
  { name: "CSV", body: "As a table", icon: Table2 },
  { name: "HTML", body: "Any charset", icon: FileCode },
  { name: "Images", body: "Text read out", icon: Image },
];

export const facts = [
  { value: "1", label: "credit a page" },
  { value: "215 ms", label: "median response" },
  { value: "8", label: "output formats" },
  { value: "6", label: "file types" },
];

export const benchmarks = [
  { value: "96%", label: "of 1,000 hard pages returned in full" },
  { value: "215 ms", label: "median time for a page in the index" },
  { value: "93%", label: "fewer input tokens than raw HTML" },
  { value: "3.4 s", label: "95th percentile with a full browser" },
];

/** Building a scraper against calling Kiln. */
export const comparison = [
  {
    job: "Pages built with JavaScript",
    diy: "Run and patch a browser fleet",
    kiln: "Rendered on every request",
  },
  {
    job: "Blocked requests",
    diy: "Buy proxies, rotate, retry",
    kiln: "Enhanced mode, one option",
  },
  {
    job: "PDF and Office files",
    diy: "One parser for each type",
    kiln: "Same call, same Markdown",
  },
  {
    job: "A site changes its layout",
    diy: "Selectors break, someone fixes them",
    kiln: "No selectors to maintain",
  },
  {
    job: "Ten thousand pages",
    diy: "Queues, workers and back-off",
    kiln: "One batch call",
  },
  {
    job: "First result",
    diy: "Days",
    kiln: "Minutes",
  },
];

export const stories: {
  name: string;
  icon: IconNode;
  title: string;
  body: string;
  figures: [string, string][];
}[] = [
  {
    name: "Brightwater",
    icon: Waves,
    title: "40,000 company pages a week, read by one job",
    body: "Brightwater kept a queue, a proxy pool and three parsers to fill its CRM. One batch call replaced them, and the prompts got shorter.",
    figures: [
      ["40,000", "pages a week"],
      ["58%", "fewer prompt tokens"],
    ],
  },
  {
    name: "Larchline",
    icon: TreePine,
    title: "Supplier checks that finish before the call does",
    body: "Larchline scores a supplier while a buyer is still on the phone. The profile comes from the supplier's own site, read as the call starts.",
    figures: [
      ["9 s", "for a full profile"],
      ["11", "sources in each score"],
    ],
  },
];

export const security: Item[] = [
  {
    title: "Zero data retention",
    body: "Turn it on and page content is dropped once it is sent to you.",
    icon: Trash2,
  },
  {
    title: "Single sign-on",
    body: "SAML and OIDC, with roles that follow your directory.",
    icon: KeyRound,
  },
  {
    title: "Encrypted throughout",
    body: "TLS on the wire and AES-256 for anything stored.",
    icon: Lock,
  },
  {
    title: "Your own region",
    body: "Keep jobs and results in the EU or the US.",
    icon: Globe,
  },
  {
    title: "Audit log",
    body: "Every key, member and setting change, ready to export.",
    icon: FileCheck,
  },
  {
    title: "Dedicated capacity",
    body: "Browsers that only your jobs run on.",
    icon: Server,
  },
  {
    title: "Respects robots.txt",
    body: "On by default. Publishers can opt out of the Archive.",
    icon: UserCheck,
  },
  {
    title: "Access by key",
    body: "Limit each key to an endpoint, a site or a budget.",
    icon: Braces,
  },
];
