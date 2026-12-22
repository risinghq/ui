/** What teams build on Kiln, each with the research run it shows. */
export const cases = [
  {
    value: "research",
    label: "Market research",
    summary: "Pull filings, news and pricing pages into one brief.",
    run: "Market research",
    rows: [
      ["Company filings", 14],
      ["News articles", 38],
      ["Pricing pages", 9],
      ["Product reviews", 61],
    ],
  },
  {
    value: "leads",
    label: "Lead enrichment",
    summary: "Turn a domain into a company profile your CRM can use.",
    run: "Lead enrichment",
    rows: [
      ["Company sites", 120],
      ["Team pages", 44],
      ["Job posts", 73],
      ["Press mentions", 18],
    ],
  },
  {
    value: "seo",
    label: "SEO audits",
    summary: "Map a site and check every page's title, links and speed.",
    run: "SEO audit",
    rows: [
      ["Pages mapped", 412],
      ["Broken links", 7],
      ["Missing titles", 23],
      ["Slow pages", 11],
    ],
  },
  {
    value: "agents",
    label: "Deep research agents",
    summary: "Give an agent search and read access to the live web.",
    run: "Agent research",
    rows: [
      ["Searches run", 26],
      ["Pages read", 154],
      ["Sources cited", 31],
      ["Follow-ups", 5],
    ],
  },
] as const;

export type Sample = { value: string; label: string; code: string };

export const samples: Sample[] = [
  {
    value: "python",
    label: "Python",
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

/** The three ways in, shown as cards above the code. */
export const products = [
  {
    name: "Search",
    body: "Search the web and get the full content of every result.",
  },
  {
    name: "Scrape",
    body: "Turn any URL into clean Markdown, JSON or a screenshot.",
  },
  {
    name: "The Archive",
    body: "Read billions of pages Kiln has already fetched, in milliseconds.",
  },
];

/** Coverage on a public benchmark of 1,000 hard pages. */
export const coverage = [
  { name: "Kiln", value: 96 },
  { name: "Scraper A", value: 79 },
  { name: "Scraper B", value: 75 },
];

export const latency = [
  { url: "example.com/blog", crawl: 312, scrape: 188 },
  { url: "example.org/docs", crawl: 401, scrape: 214 },
  { url: "example.net/news", crawl: 356, scrape: 197 },
  { url: "example.com/shop", crawl: 489, scrape: 251 },
];

export const parts = [
  {
    title: "Media parsing",
    body: "PDFs, DOCX files and images come back as text.",
  },
  {
    title: "Smart wait",
    body: "Kiln waits for the content, not for a fixed timer.",
  },
  {
    title: "Live web data",
    body: "Every request reads the page as it is now.",
  },
  {
    title: "Enhanced mode",
    body: "Rotating proxies and browsers for the hardest sites.",
  },
  {
    title: "Actions",
    body: "Click, type, scroll and wait before Kiln reads the page.",
  },
  {
    title: "Data providers get paid",
    body: "Archive reads share revenue with the sites they came from.",
  },
];

/** Each action a scrape can run first, with its type in the API. */
export const actions = [
  { label: "Click", type: "click" },
  { label: "Type", type: "write" },
  { label: "Scroll", type: "scroll" },
  { label: "Wait", type: "wait" },
  { label: "Press key", type: "press" },
  { label: "Screenshot", type: "screenshot" },
  { label: "Run script", type: "executeJavascript" },
  { label: "Scrape", type: "scrape" },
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
  { title: "Add retry budget to crawl jobs", number: 2841, state: "Merged" },
  { title: "Parse tables in DOCX files", number: 2836, state: "Merged" },
  { title: "Stream crawl results as they land", number: 2829, state: "Open" },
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
