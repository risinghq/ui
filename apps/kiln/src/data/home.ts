import type { IconNode } from "@risinghq/ui/icon";
import type { CodeLang } from "@risinghq/ui/solid/code";
import {
  Anchor,
  BookOpen,
  Camera,
  Clock,
  FileText,
  Feather,
  Globe,
  Hexagon,
  Keyboard,
  Layers,
  ListTree,
  MessageSquare,
  Moon,
  Mountain,
  MousePointerClick,
  Newspaper,
  Pointer,
  Radio,
  ScanLine,
  Server,
  Telescope,
  Terminal,
  TreePine,
  Waves,
  Wind,
} from "lucide";

type Named = { name: string; icon: IconNode };

export const customers: Named[] = [
  { name: "Northfold", icon: Wind },
  { name: "Quillmate", icon: Feather },
  { name: "Brightwater", icon: Waves },
  { name: "Larchline", icon: TreePine },
  { name: "Paperkite", icon: Mountain },
  { name: "Tidewell", icon: Anchor },
  { name: "Hollowbrook", icon: Moon },
  { name: "Ledgerline", icon: Hexagon },
];

/** The kinds of page the Archive holds. */
export const sources: Named[] = [
  { name: "News", icon: Newspaper },
  { name: "Docs", icon: BookOpen },
  { name: "Research papers", icon: Telescope },
  { name: "Product pages", icon: Globe },
  { name: "Forums", icon: MessageSquare },
  { name: "Changelogs", icon: ListTree },
  { name: "Filings", icon: FileText },
];

export type Sample = {
  value: string;
  label: string;
  lang: CodeLang;
  code: string;
};

export const samples: Sample[] = [
  {
    value: "python",
    label: "Python",
    lang: "python",
    code: `from kiln import Kiln

app = Kiln(api_key="kl-YOUR-KEY")

doc = app.scrape(
    "https://example.com/pricing",
    formats=["markdown", "links"],
)
print(doc.markdown)`,
  },
  {
    value: "node",
    label: "Node.js",
    lang: "ts",
    code: `import Kiln from "@kiln/sdk";

const app = new Kiln({ apiKey: "kl-YOUR-KEY" });

const doc = await app.scrape("https://example.com/pricing", {
  formats: ["markdown", "links"],
});
console.log(doc.markdown);`,
  },
  {
    value: "curl",
    label: "cURL",
    lang: "bash",
    code: `curl -X POST https://api.kiln.example/v2/scrape \\
  -H "Authorization: Bearer kl-YOUR-KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example.com/pricing",
    "formats": ["markdown", "links"]
  }'`,
  },
  {
    value: "cli",
    label: "CLI",
    lang: "bash",
    code: `npx kiln-cli scrape https://example.com/pricing \\
  --format markdown,links`,
  },
];

export const output = `{
  "success": true,
  "data": {
    "markdown": "# Pricing\\n\\nStart free, then scale...",
    "links": [
      "https://example.com/signup",
      "https://example.com/docs"
    ],
    "metadata": {
      "title": "Pricing | Example",
      "statusCode": 200
    }
  }
}`;

/** Coverage on a public benchmark of 1,000 hard pages. A row without an icon
 * is Kiln's own. */
export const coverage: { name: string; value: number; icon?: IconNode }[] = [
  { name: "Kiln", value: 96 },
  { name: "Browser farm", value: 79, icon: Server },
  { name: "Plain request", value: 61, icon: Terminal },
];

export const latency = [
  { host: "example.com", path: "/blog", crawl: 312, scrape: 188 },
  { host: "example.org", path: "/docs", crawl: 401, scrape: 214 },
  { host: "example.net", path: "/news", crawl: 356, scrape: 197 },
  { host: "example.com", path: "/shop", crawl: 489, scrape: 251 },
  { host: "example.org", path: "/jobs", crawl: 344, scrape: 203 },
];

/** A page's parts, by share of its tokens, and whether Kiln keeps them. */
export const tokens = [
  { tag: "<nav>", width: 72, kept: false },
  { tag: "<h1>", width: 34, kept: true },
  { tag: "<aside>", width: 88, kept: false },
  { tag: "<p>", width: 46, kept: true },
  { tag: "<footer>", width: 80, kept: false },
];

/** Each action a scrape can run before it reads the page. */
export const actions: { label: string; icon: IconNode }[] = [
  { label: "Click", icon: MousePointerClick },
  { label: "Scroll", icon: Layers },
  { label: "Type", icon: Keyboard },
  { label: "Wait", icon: Clock },
  { label: "Hover", icon: Pointer },
  { label: "Press key", icon: Radio },
  { label: "Screenshot", icon: Camera },
  { label: "Scrape", icon: ScanLine },
];

export type Quote = { body: string; name: string; role: string };

export const quotes: Quote[] = [
  {
    body: "We replaced three scrapers and a queue with one Kiln call.",
    name: "Priya Raman",
    role: "Staff engineer, Northfold",
  },
  {
    body: "Our research agent went from stale answers to citing this morning's news.",
    name: "Tomás Ibarra",
    role: "Founder, Quillmate",
  },
  {
    body: "The Markdown is clean enough that we cut our prompt tokens by more than half.",
    name: "Hannah Ko",
    role: "ML lead, Brightwater",
  },
  {
    body: "Crawling our whole docs site takes a minute, not an afternoon.",
    name: "Daniel Osei",
    role: "Developer advocate, Larchline",
  },
  {
    body: "Actions let us read pages behind cookie walls without a browser farm.",
    name: "Mei Tanaka",
    role: "Data engineer, Paperkite",
  },
  {
    body: "Setup took one command in our editor. The agent did the rest.",
    name: "Lucas Brandt",
    role: "CTO, Hollowbrook",
  },
  {
    body: "The Archive answers in milliseconds for pages we read every day.",
    name: "Amara Nwosu",
    role: "Platform engineer, Tidewell",
  },
  {
    body: "Pricing in credits made it easy to budget each customer's usage.",
    name: "Sofia Marin",
    role: "Head of product, Ledgerline",
  },
];

export const pulls = [
  {
    title: "Stream crawl results as they land",
    number: 2844,
    state: "Open",
    date: "Dec 21",
    author: "mei-tanaka",
  },
  {
    title: "Add retry budget to crawl jobs",
    number: 2841,
    state: "Merged",
    date: "Dec 19",
    author: "daniel-osei",
  },
  {
    title: "Parse tables in DOCX files",
    number: 2836,
    state: "Merged",
    date: "Dec 18",
    author: "sofia-marin",
  },
  {
    title: "Keep code fences in Markdown output",
    number: 2829,
    state: "Merged",
    date: "Dec 16",
    author: "lucas-brandt",
  },
];

export const contributors = [
  "Mei Tanaka",
  "Daniel Osei",
  "Sofia Marin",
  "Lucas Brandt",
  "Amara Nwosu",
];

export type FaqGroup = {
  title: string;
  items: { question: string; answer: string }[];
};

export const faq: FaqGroup[] = [
  {
    title: "General",
    items: [
      {
        question: "What is Kiln?",
        answer:
          "Kiln is an API that searches, scrapes and crawls the web and returns clean Markdown or JSON for AI agents and apps.",
      },
      {
        question: "Who is Kiln for?",
        answer:
          "Developers building agents, research tools and data pipelines that need web content they can feed to a model.",
      },
      {
        question: "Is Kiln open source?",
        answer:
          "The core scraper is open source. The hosted API adds proxies, browsers, the Archive and support.",
      },
    ],
  },
  {
    title: "How it works",
    items: [
      {
        question: "How does Kiln handle pages that run JavaScript?",
        answer:
          "Each request runs in a real browser that waits until the content has loaded before it reads the page.",
      },
      {
        question: "What is the Archive?",
        answer:
          "A store of pages Kiln has already fetched. A lookup returns the stored copy in milliseconds and costs one credit.",
      },
      {
        question: "Can Kiln click and type before it scrapes?",
        answer:
          "Yes. Actions click, type, scroll, wait and take screenshots, in the order you give them.",
      },
    ],
  },
  {
    title: "API",
    items: [
      {
        question: "Which formats can I ask for?",
        answer:
          "Markdown, HTML, raw HTML, links, screenshots and JSON that follows a schema you send.",
      },
      {
        question: "Are there rate limits?",
        answer:
          "Each plan sets how many requests run at once. Requests beyond that wait in a queue.",
      },
    ],
  },
  {
    title: "Billing",
    items: [
      {
        question: "What does a credit buy?",
        answer:
          "One credit scrapes one page. Search, enhanced mode and JSON extraction cost more; the pricing page lists each cost.",
      },
      {
        question: "Do unused credits roll over?",
        answer:
          "Monthly credits reset each billing period. Credits you buy on top last twelve months.",
      },
      {
        question: "Can I change plans later?",
        answer:
          "Yes. An upgrade applies at once; a downgrade applies at the next billing date.",
      },
    ],
  },
];
